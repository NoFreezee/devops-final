const express = require('express');
const promClient = require('prom-client');
const app = express();
const PORT = process.env.PORT || 3000;

// Создаём регистр метрик
const register = new promClient.Registry();

// Собираем стандартные метрики Node.js
promClient.collectDefaultMetrics({ register });

// Создаём счётчик HTTP-запросов
const httpRequestsTotal = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'path', 'status'],
  registers: [register],
});

// Middleware для подсчёта запросов
app.use((req, res, next) => {
  res.on('finish', () => {
    httpRequestsTotal.inc({
      method: req.method,
      path: req.path,
      status: res.statusCode,
    });
  });
  next();
});

// Маршрут /
app.get('/', (req, res) => {
  res.send('DevOps Final Project');
});

// Маршрут /health
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Маршрут /metrics
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log('App listening on port ' + PORT);
  });
}

module.exports = app;