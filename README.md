# 📊 Visualización de mortalidad en España según el INE (1980-2024)

Una herramienta interactiva para explorar y comparar las causas de muerte en España, con datos extraídos en tiempo real del Instituto Nacional de Estadística (INE).

[TOC]

## 🎯 Objetivo del Proyecto

Proporcionar una interfaz visual y accesible para analizar la evolución histórica de la mortalidad en España. Permite comparar diferentes causas de fallecimiento a lo largo de más de cuatro décadas, desglosadas por sexo, facilitando la identificación de tendencias de salud pública.

## 📥 Origen de los Datos

- **Fuente:** [Instituto Nacional de Estadística (INE)](https://www.ine.es/).
- **Dataset:** Tabla 7947.
- **Rango Temporal:** 1980 - 2024.

## 🐳 Uso con Docker (Recomendado para usuarios)

Si solo quieres ejecutar la aplicación sin configurar un entorno de desarrollo, utiliza Docker.

### Requisitos

- Docker y Docker Compose instalados.

### Pasos

1.  **Iniciar la aplicación:**

    ```bash
    docker compose up --build -d
    ```

2.  **Acceder:**
    Abre tu navegador en **<http://localhost:3000>**.

3.  **Detener:**

    ```bash
    docker compose down
    ```

## 💻 Uso para Desarrolladores (Manual)

Si quieres realizar cambios en el código y verlos en tiempo real, te recomendamos la ejecución manual.

### Requisitos

- Node.js (v18 o superior)
- npm

### Pasos

1.  **Iniciar el Backend:**

    ```bash
    cd backend
    npm install
    npm start
    ```

    _Servidor de datos en el puerto 3001._

2.  **Iniciar el Frontend:**
    En otra terminal:

    ```bash
    cd frontend
    npm install
    npm run dev
    ```

    _Vite levantará el entorno de desarrollo en <http://localhost:3000> con Hot Reload._

## ✨ Características Principales

- **Comparativa Multi-Serie:** Selecciona hasta 10 causas para comparar sus tendencias.
- **Escalado Dinámico:** Ejes autoajustables con margen del 10%.
- **Filtros por Sexo:** Datos de Hombres, Mujeres o Ambos sexos.
- **Detalle Estadístico:** Tabla completa con buscador y selector de año independiente.
- **Diseño Profesional:** Interfaz en "Slate Blue" moderno y accesible.

## ANEXO: 🛠️ Stack Tecnológico

- **Frontend:** React 19, TypeScript, Vite, Chart.js.
- **Backend:** Node.js, Express.
- **Despliegue:** Docker, Nginx.

