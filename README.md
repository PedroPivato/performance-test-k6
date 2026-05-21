# Testes de Performance - k6

## Como rodar

1. Sobe o InfluxDB e Grafana:
   docker-compose up -d

2. Roda os testes:
   k6 run --out influxdb=http://localhost:8086/k6 tests/produtos.js
   k6 run --out influxdb=http://localhost:8086/k6 tests/clientes.js

3. Acessa o Grafana:
   http://localhost:3000
   login: admin
   senha: admin
