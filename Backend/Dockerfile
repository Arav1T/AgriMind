FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN mkdir -p logs uploads
EXPOSE 7000
CMD ["node", "index.js"]
