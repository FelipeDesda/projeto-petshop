FROM node:25-alpine
WORKDIR /app
RUN npm install --no-save --no-package-lock vite
COPY vite.config.js ./
COPY resources ./resources
CMD ["npx", "vite", "build", "--watch"]
