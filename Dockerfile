# Образ сервера скорочення посилань
FROM node:24-alpine

WORKDIR /app

# Спочатку лише маніфести — шар із залежностями кешується,
# доки package.json / package-lock.json не змінилися
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Код застосунку та специфікація API (з неї будується Swagger UI)
COPY src ./src
COPY openapi.yaml ./

ENV NODE_ENV=production
EXPOSE 8080

# Процес запускається від непривілейованого користувача node
USER node
CMD ["node", "src/server.js"]
