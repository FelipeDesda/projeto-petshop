FROM node:25-alpine
WORKDIR /app/resources
# Dependencias do front (React, TypeScript, Vite) isoladas em resources/package.json
COPY resources/package.json ./package.json
RUN npm install --no-package-lock
COPY resources ./
# Saida: /app/dist (public-volume do compose)
ENV VITE_OUT_DIR=/app/dist
CMD ["npx", "vite", "build", "--watch"]
