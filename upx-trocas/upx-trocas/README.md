# UPX — Plataforma de Trocas Solidárias (Spring Boot + H2)

Projeto MVP com backend em Java (Spring Boot) e frontend estático servido pelo próprio backend.

## Executar localmente

Pré-requisitos: Java 17+, Maven

1. Build e run:
   ```bash
   mvn spring-boot:run
   ```
2. Acesse no navegador: http://localhost:8080/

## Endpoints principais (API)
- `GET /api/trocas` - lista trocas
- `GET /api/trocas?categoria=Educação` - filtra por categoria
- `POST /api/trocas` - cria nova troca (body JSON)
- `GET /api/trocas/{id}` - obtém detalhe
- `POST /api/trocas/{id}/match` - tenta criar match; responde com link do WhatsApp se autor tiver número

## Observações
- Banco em memória H2 com console disponível em `/h2-console` (JDBC URL: `jdbc:h2:mem:upxdb`)
- O frontend está em `src/main/resources/static/index.html` e faz chamadas para a API.
