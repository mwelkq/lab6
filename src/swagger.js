// Swagger UI будується з файлу openapi.yaml під час запуску сервера.
// Специфікація не дублюється в коді: це єдине джерело правди.
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');

const specPath = path.join(__dirname, '..', 'openapi.yaml');
const spec = YAML.parse(fs.readFileSync(specPath, 'utf8'));

module.exports = [swaggerUi.serve, swaggerUi.setup(spec, {
  customSiteTitle: spec.info.title,
})];
