# Démo 2 : version simple
FROM node:24
WORKDIR /app
COPY app/ .
RUN npm ci
EXPOSE 3000
CMD ["node", "server.js"]
