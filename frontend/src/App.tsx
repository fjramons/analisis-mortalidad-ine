import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartData,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Search, Loader2, X, Plus } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface IneData {
  years: number[];
  sexes: string[];
  series: {
    cause: string;
    sex: string;
    data: Record<string, number>;
  }[];
}

const COLORS = [
  '#ff6384', '#36a2eb', '#cc65fe', '#ffce56', '#4bc0c0', 
  '#ff9f40', '#9966ff', '#4caf50', '#e91e63', '#00bcd4'
];

function App() {
  const [data, setData] = useState<IneData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [selectedSex, setSelectedSex] = useState('Ambos sexos');
  const [selectedYear, setSelectedYear] = useState<number>(0);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Multi-series selection
  const [selectedCauses, setSelectedCauses] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('/api/data');
        const ineData = response.data;
        setData(ineData);
        
        if (ineData.years.length > 0) {
          const latestYear = ineData.years[0];
          setSelectedYear(latestYear);
          
          // Initial selection: Top 5 causes for latest year (Both sexes)
          const initialTop5 = [...ineData.series]
            .filter(s => s.sex === 'Ambos sexos' && s.cause !== 'Todas las causas')
            .sort((a, b) => (b.data[latestYear] || 0) - (a.data[latestYear] || 0))
            .slice(0, 5)
            .map(s => s.cause);
          
          setSelectedCauses(initialTop5);
        }
      } catch (err) {
        setError('Error al cargar los datos del INE. Asegúrate de que el servidor backend esté funcionando.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // All causes for the search dropdown (unique)
  const allCauses = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.series.map(s => s.cause))).sort();
  }, [data]);

  // Filtered series by sex
  const filteredSeriesBySex = useMemo(() => {
    if (!data) return [];
    return data.series.filter(s => s.sex === selectedSex);
  }, [data, selectedSex]);

  // Table data for selected year and sex
  const tableData = useMemo(() => {
    return filteredSeriesBySex
      .filter(s => s.cause.toLowerCase().includes(searchTerm.toLowerCase()))
      .map(s => ({
        cause: s.cause,
        value: s.data[selectedYear] || 0
      }))
      .filter(item => item.cause !== 'Todas las causas')
      .sort((a, b) => b.value - a.value);
  }, [filteredSeriesBySex, selectedYear, searchTerm]);

  // Toggle cause selection
  const toggleCause = (cause: string) => {
    setSelectedCauses(prev => 
      prev.includes(cause) 
        ? prev.filter(c => c !== cause) 
        : [...prev, cause].slice(0, 10) // Limit to 10 for performance/visibility
    );
  };

  // Chart data: Based on selectedCauses
  const chartData: ChartData<'line'> = useMemo(() => {
    if (!data || filteredSeriesBySex.length === 0 || selectedCauses.length === 0) {
      return { labels: [], datasets: [] };
    }

    const seriesToShow = filteredSeriesBySex.filter(s => selectedCauses.includes(s.cause));
    const sortedYears = [...data.years].sort((a, b) => a - b);

    return {
      labels: sortedYears.map(String),
      datasets: seriesToShow.map((s, i) => ({
        label: s.cause,
        data: sortedYears.map(y => s.data[y] || 0),
        borderColor: COLORS[i % COLORS.length],
        backgroundColor: COLORS[i % COLORS.length] + '55',
        tension: 0.3,
        pointRadius: 2
      }))
    };
  }, [data, filteredSeriesBySex, selectedCauses]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <Loader2 size={48} className="spin" />
        <p>Cargando datos del INE...</p>
      </div>
    );
  }

  if (error) {
    return <div style={{ color: 'red', padding: '2rem' }}>{error}</div>;
  }

  return (
    <div className="dashboard">
      <header className="header">
        <h1>Mortalidad en España (INE)</h1>
        <p>Evolución de las causas de muerte desde 1980. Selecciona múltiples causas para comparar.</p>
      </header>

      <div className="controls">
        <div className="control-group">
          <label>Sexo:</label>
          <select value={selectedSex} onChange={(e) => setSelectedSex(e.target.value)}>
            {data?.sexes.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="control-group">
          <label>Añadir Serie a Gráfica:</label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Plus size={18} style={{ position: 'absolute', left: '8px', color: '#666' }} />
            <select 
              style={{ paddingLeft: '32px', width: '300px' }}
              onChange={(e) => {
                if (e.target.value) toggleCause(e.target.value);
                e.target.value = "";
              }}
              value=""
            >
              <option value="">Selecciona una causa...</option>
              {allCauses
                .filter(c => !selectedCauses.includes(c) && c !== 'Todas las causas')
                .map(c => <option key={c} value={c}>{c}</option>)
              }
            </select>
          </div>
        </div>
      </div>

      <div className="active-series">
        {selectedCauses.length === 0 && <span style={{ opacity: 0.5 }}>No hay series seleccionadas. Selecciona una causa arriba para empezar.</span>}
        {selectedCauses.map((cause, i) => (
          <div key={cause} className="series-badge" style={{ backgroundColor: COLORS[i % COLORS.length] }}>
            {cause}
            <button onClick={() => toggleCause(cause)} title="Quitar serie">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      <section className="chart-section">
        <h2>Comparativa de Evolución ({selectedSex})</h2>
        <div className="chart-wrapper">
          <Line 
            data={chartData} 
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { position: 'bottom' as const, labels: { boxWidth: 12, padding: 15 } },
                tooltip: { mode: 'index', intersect: false }
              },
              scales: {
                y: { 
                  beginAtZero: false, 
                  grace: '10%', // DYNAMIC MARGIN (Padding at the top/bottom)
                  title: { display: true, text: 'Nº Defunciones' },
                  ticks: {
                    callback: (value) => value.toLocaleString('es-ES')
                  }
                }
              }
            }} 
          />
        </div>
      </section>

      <section className="table-container">
        <div className="table-header-controls">
          <h2>Detalle de Todas las Causas</h2>
          <div className="control-group">
            <label>Año de la Tabla:</label>
            <select value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))}>
              {data?.years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="control-group">
            <label>Buscador:</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={18} style={{ position: 'absolute', left: '8px', color: '#666' }} />
              <input
                type="text"
                placeholder="Filtrar causas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '32px' }}
              />
            </div>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th style={{ width: '40px' }}></th>
              <th>Causa de Muerte</th>
              <th>Defunciones ({selectedSex})</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, i) => (
              <tr key={i}>
                <td>
                  <button 
                    onClick={() => toggleCause(row.cause)}
                    style={{ 
                      background: selectedCauses.includes(row.cause) ? '#4caf50' : 'transparent',
                      border: '1px solid #4caf50',
                      color: selectedCauses.includes(row.cause) ? 'white' : '#4caf50',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      padding: '2px 6px',
                      fontSize: '0.7rem'
                    }}
                  >
                    {selectedCauses.includes(row.cause) ? '✓' : '+'}
                  </button>
                </td>
                <td>{row.cause}</td>
                <td>{row.value.toLocaleString('es-ES')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <footer style={{ marginTop: '3rem', padding: '1rem 0', borderTop: '1px solid #444', fontSize: '0.8rem', opacity: 0.7 }}>
        <p>Fuente: INE (Instituto Nacional de Estadística) - Tabla 7947. Los datos anteriores a 1980 no se incluyen por diferencias en la clasificación CIE internacional.</p>
      </footer>
    </div>
  );
}

export default App;
