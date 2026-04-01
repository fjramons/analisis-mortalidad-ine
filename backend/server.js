import express from 'express';
import axios from 'axios';
import cors from 'cors';
import NodeCache from 'node-cache';

const app = express();
const port = process.env.PORT || 3001;
const cache = new NodeCache({ stdTTL: 86400 }); // 24 hours

app.use(cors());

const INE_API_URL = 'https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/7947?tip=AM';

app.get('/api/data', async (req, res) => {
    try {
        const cachedData = cache.get('ine_data');
        if (cachedData) {
            console.log('Serving from cache');
            return res.json(cachedData);
        }

        console.log('Fetching data from INE API...');
        const response = await axios.get(INE_API_URL);
        const rawSeries = response.data;

        const yearsSet = new Set();
        const sexesSet = new Set();
        const processedSeries = [];

        rawSeries.forEach(s => {
            const nombre = s.Nombre;
            // El formato es: "Causa. Sexo. Edad. Ámbito. Unidad."
            // Sin embargo, la causa puede contener puntos (ej: "001-102 I-XXII.Todas las causas")
            // Los campos constantes al final suelen ser "Total Nacional" y "Personas" o similares.
            
            const parts = nombre.split('.').map(p => p.trim()).filter(p => p.length > 0);
            
            // Intentar identificar Sexo y Edad por palabras clave
            let sex = '';
            let age = '';
            let sexIndex = -1;

            for (let i = 0; i < parts.length; i++) {
                const p = parts[i];
                if (p === 'Ambos sexos' || p === 'Hombres' || p === 'Mujeres') {
                    sex = p;
                    sexIndex = i;
                }
                if (p.includes('edades') || p.includes('años')) {
                    age = p;
                }
            }

            if (!sex || age !== 'Todas las edades') return;

            sexesSet.add(sex);
            
            // La causa es todo lo que está ANTES del sexo
            const cause = parts.slice(0, sexIndex).join('. ');

            const dataPoints = {};
            s.Data.forEach(d => {
                yearsSet.add(d.Anyo);
                dataPoints[d.Anyo] = d.Valor;
            });

            processedSeries.push({
                cause,
                sex,
                data: dataPoints
            });
        });

        const sortedYears = Array.from(yearsSet).sort((a, b) => b - a);
        const result = {
            years: sortedYears,
            sexes: Array.from(sexesSet).sort(),
            series: processedSeries
        };

        console.log(`Processed ${result.series.length} series. Years: ${result.years.length}`);

        cache.set('ine_data', result);
        res.json(result);
    } catch (error) {
        console.error('Error fetching data:', error.message);
        res.status(500).json({ error: 'Error fetching data from INE' });
    }
});

app.listen(port, () => {
    console.log(`Backend server running on port ${port}`);
});
