# Teste Prático Back-end BeTalent

[BeTalent Tech](https://betalent.tech/) é uma software house que conecta _talentos incríveis_ a negócios, para criar e desenvolver produtos e serviços digitais eficientes.

Este é nosso **Teste Prático** para seleção de talentos back-end. É necessário estar participando de um de nossos processos seletivos para submeter este teste para avaliação.

---

## Implementação (Nível 3 – AdonisJS)

Esta solução implementa o **Nível 3** do desafio usando **AdonisJS** (kit API), MySQL, Lucid ORM, VineJS, autenticação por tokens, roles (ADMIN, MANAGER, FINANCE, USER), TDD e Docker Compose.

### Requisitos

- **Node.js** 20+
- **npm** ou pnpm
- **Docker** e **Docker Compose** (para rodar MySQL + app + mocks)
- **MySQL 8** (se rodar sem Docker)

### Instalação

1. Clone o repositório e entre na pasta do backend:

   ```bash
   cd backend
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Copie o arquivo de ambiente e configure:

   ```bash
   cp .env.example .env
   ```

   Edite `.env` e preencha pelo menos:
   - `APP_KEY` (gere com `node ace generate:key`)
   - `MYSQL_*` se usar MySQL local

4. Rode as migrations e seeders (com MySQL disponível):
   ```bash
   node ace migration:run
   node ace db:seed
   ```

### Como rodar

**Desenvolvimento (MySQL local ou em Docker):**

```bash
cd backend
npm run dev
```

A API sobe em `http://localhost:3333`.

**Com tudo no Docker (MySQL + app + mocks dos gateways):**

```bash
# Na raiz do repositório
docker compose up --build
```

Após os containers subirem, rode as migrations e seeders (uma vez):

```bash
docker compose run --rm app node ace migration:run --force
docker compose run --rm app node ace db:seed
```

- API: `http://localhost:3333`
- Gateway 1 (mock): `http://localhost:3001`
- Gateway 2 (mock): `http://localhost:3002`

**Rodar os mocks dos gateways separadamente (para desenvolvimento local):**

```bash
docker run -p 3001:3001 -p 3002:3002 matheusprotzen/gateways-mock
```

### Rotas da API

Todas as respostas são JSON.

| Método | Rota                              | Auth   | Roles                         | Descrição                                               |
| ------ | --------------------------------- | ------ | ----------------------------- | ------------------------------------------------------- |
| POST   | `/api/v1/auth/signup`             | Não    | -                             | Cadastro (opcional)                                     |
| POST   | `/api/v1/auth/login`              | Não    | -                             | Login (email, password) → token                         |
| POST   | `/api/v1/purchases`               | Não    | -                             | Compra (client, card, items) – ver body abaixo          |
| POST   | `/api/v1/logout`                  | Bearer | -                             | Logout                                                  |
| GET    | `/api/v1/profile`                 | Bearer | -                             | Perfil do usuário logado                                |
| PATCH  | `/api/v1/gateways/:id/activate`   | Bearer | ADMIN, USER                   | Ativa gateway                                           |
| PATCH  | `/api/v1/gateways/:id/deactivate` | Bearer | ADMIN, USER                   | Desativa gateway                                        |
| PATCH  | `/api/v1/gateways/:id/priority`   | Bearer | ADMIN, USER                   | Altera prioridade (body: `{ "priority": 1 }`)           |
| GET    | `/api/v1/users`                   | Bearer | ADMIN, MANAGER                | Lista usuários                                          |
| GET    | `/api/v1/users/:id`               | Bearer | ADMIN, MANAGER                | Detalhe do usuário                                      |
| POST   | `/api/v1/users`                   | Bearer | ADMIN, MANAGER                | Cria usuário (email, password, role, fullName opcional) |
| PATCH  | `/api/v1/users/:id`               | Bearer | ADMIN, MANAGER                | Atualiza usuário                                        |
| DELETE | `/api/v1/users/:id`               | Bearer | ADMIN, MANAGER                | Remove usuário                                          |
| GET    | `/api/v1/products`                | Bearer | ADMIN, MANAGER, FINANCE       | Lista produtos                                          |
| GET    | `/api/v1/products/:id`            | Bearer | ADMIN, MANAGER, FINANCE       | Detalhe do produto                                      |
| POST   | `/api/v1/products`                | Bearer | ADMIN, MANAGER, FINANCE       | Cria produto (name, amount em centavos)                 |
| PATCH  | `/api/v1/products/:id`            | Bearer | ADMIN, MANAGER, FINANCE       | Atualiza produto                                        |
| DELETE | `/api/v1/products/:id`            | Bearer | ADMIN, MANAGER, FINANCE       | Remove produto                                          |
| GET    | `/api/v1/clients`                 | Bearer | ADMIN, MANAGER, FINANCE, USER | Lista clientes                                          |
| GET    | `/api/v1/clients/:id`             | Bearer | ADMIN, MANAGER, FINANCE, USER | Detalhe do cliente e compras                            |
| GET    | `/api/v1/transactions`            | Bearer | ADMIN, MANAGER, FINANCE, USER | Lista transações                                        |
| GET    | `/api/v1/transactions/:id`        | Bearer | ADMIN, MANAGER, FINANCE, USER | Detalhe da transação                                    |
| POST   | `/api/v1/transactions/:id/refund` | Bearer | ADMIN, FINANCE                | Reembolso da transação                                  |

**Body de `POST /api/v1/purchases`:**

```json
{
  "client": { "name": "Nome", "email": "email@exemplo.com" },
  "card": { "number": "5569000000006063", "cvv": "010" },
  "items": [{ "productId": 1, "quantity": 2 }]
}
```

O valor total é calculado no back (soma de `product.amount * quantity` por item). Os gateways são tentados por ordem de prioridade até um sucesso.

### Variáveis de ambiente

| Variável                                                               | Descrição                                   |
| ---------------------------------------------------------------------- | ------------------------------------------- |
| `NODE_ENV`                                                             | development, production ou test             |
| `PORT`                                                                 | Porta HTTP (padrão 3333)                    |
| `HOST`                                                                 | Host do servidor                            |
| `APP_KEY`                                                              | Chave da aplicação (obrigatório)            |
| `APP_URL`                                                              | URL base da API                             |
| `DB_CONNECTION`                                                        | `mysql` ou `sqlite` (testes)                |
| `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DB` | Conexão MySQL                               |
| `GATEWAY_1_URL`, `GATEWAY_2_URL`                                       | URLs dos mocks (ex.: http://localhost:3001) |
| `GATEWAY_1_EMAIL`, `GATEWAY_1_TOKEN`                                   | Credenciais Gateway 1                       |
| `GATEWAY_2_AUTH_TOKEN`, `GATEWAY_2_AUTH_SECRET`                        | Credenciais Gateway 2                       |

### Testes

```bash
cd backend
DB_CONNECTION=sqlite node ace test
```

- **Unitários:** cálculo de compra (`sumPurchaseAmount`), adapter Gateway 1 com fetch mockado.
- **Funcionais:** login, profile com token, rotas por role (USER vs ADMIN).

### Estrutura do projeto (backend)

- `app/controllers/` – Controllers das rotas
- `app/models/` – Models Lucid (User, Gateway, Client, Product, Transaction, TransactionProduct)
- `app/middleware/` – Auth e role
- `app/services/` – Lógica de pagamento (gateways, cálculo, orquestração)
- `app/validators/` – Schemas VineJS
- `database/migrations/` – Migrations
- `database/seeders/` – Gateways iniciais e usuário admin (admin@betalent.tech / admin123)
- `tests/unit/` e `tests/functional/` – Testes
