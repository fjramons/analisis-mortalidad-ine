# Usar una imagen ligera de Node
FROM node:18-slim

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm install --production

# Copiar el resto del código
COPY . .

# Exponer el puerto
EXPOSE 3001

# Comando para ejecutar
CMD ["npm", "start"]
