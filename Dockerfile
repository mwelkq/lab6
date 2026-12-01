# Образ сервера скорочення посилань
FROM node:24-alpine

WORKDIR /app

# Спочатку лише маніфести — шар із залежностями кешується,
# доки package.json / package-lock.json не змінилися
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Код застосунку
COPY src ./src

ENV NODE_ENV=production
EXPOSE 8080

# Процес запускається від непривілейованого користувача node
USER node
CMD ["node", "src/server.js"]
