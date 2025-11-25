<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

# ApplyDigital Products API

REST API for product management with Contentful CMS synchronization, built with NestJS, TypeScript, PostgreSQL, and Docker.

## Features

✅ **Automatic Contentful Synchronization**: Hourly cron job syncs products from Contentful API\
✅ **Incremental Sync**: Only fetches products updated since last successful sync\
✅ **Public REST API**: Paginated product listing with advanced filters\
✅ **Soft Delete**: Products can be deleted without losing data\
✅ **Private Reports Module**: JWT-protected analytics endpoints\
✅ **Swagger Documentation**: Interactive API docs at `/api/docs`\
✅ **Docker Support**: Full containerization with docker-compose\
✅ **Type Safety**: Built with TypeScript and TypeORM\
✅ **Automated Testing**: CI/CD with GitHub Actions\

## Tech Stack

- **Framework**: NestJS 11.x
- **Language**: TypeScript (ES2023)
- **Database**: PostgreSQL 16
- **ORM**: TypeORM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: class-validator & class-transformer
- **API Documentation**: Swagger/OpenAPI
- **Containerization**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Testing**: Jest

## Prerequisites

- Node.js 20.x (LTS)
- Docker & Docker Compose (recommended)
- PostgreSQL 16+ (if running locally without Docker)

## Quick Start with Docker

1. **Clone the repository**

```bash
git clone <repository-url>
cd ApplyDigital
```

2. **Create environment file**

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start all services**

```bash
docker-compose up --build
```

The API will be available at:

- **API**: http://localhost:3000
- **Swagger Docs**: http://localhost:3000/api/docs

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create `.env` file:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=applydigital_db

# JWT
JWT_SECRET=your-secret-key-change-this-in-production

# Contentful
CONTENTFUL_SPACE_ID=
CONTENTFUL_ACCESS_TOKEN=
CONTENTFUL_ENVIRONMENT=
CONTENTFUL_CONTENT_TYPE=
```

### 3. Setup Database

```bash
# Using Docker
docker run --name postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16-alpine

# Or install PostgreSQL locally and create database
createdb applydigital_db
```

### 4. Run Development Server

```bash
npm run start:dev
```

## API Endpoints

### Public Endpoints

#### Products

- **GET `/products`** - List products with pagination and filters
  - Query params:
    - `page` (default: 1)
    - `limit` (default: 5)
    - `name` - Partial search (case-insensitive)
    - `category` - Filter by category
    - `brand` - Filter by brand
    - `minPrice` - Minimum price
    - `maxPrice` - Maximum price

- **GET `/products/:id`** - Get product by ID

- **DELETE `/products/:id`** - Soft delete product

#### Authentication

- **POST `/auth/login`** - Login to get JWT token
  ```json
  {
    "username": "admin",
    "password": "password123"
  }
  ```

#### Sync

- **POST `/sync/manual`** - Trigger manual Contentful synchronization

### Private Endpoints (Require JWT)

Add header: `Authorization: Bearer <your-jwt-token>`

#### Reports

- **GET `/reports/deleted-products`** - Get percentage of deleted products

- **GET `/reports/non-deleted-products`** - Get percentage of non-deleted products
  - Query params:
    - `withPrice` - Filter by products with/without price (boolean)
    - `startDate` - Start date filter (ISO 8601)
    - `endDate` - End date filter (ISO 8601)

- **GET `/reports/top-categories`** - Get top categories by product count
  - Query params:
    - `limit` - Number of categories (default: 5)

## Database Schema

### Products Table

- `id` (UUID) - Primary key
- `contentfulId` (string) - Contentful entry ID (unique)
- `sku` (number) - Product SKU (unique)
- `name`, `brand`, `model`, `category`, `color` (string)
- `price` (decimal), `currency` (string), `stock` (integer)
- `deleted` (boolean), `deletedAt` (timestamp) - Soft delete
- `contentfulRevision`, `contentfulCreatedAt`, `contentfulUpdatedAt`
- `createdAt`, `updatedAt`

### Users Table

- `id` (UUID) - Primary key
- `username` (string) - Unique username
- `password` (string) - Bcrypt hashed
- `createdAt`, `updatedAt`

### Sync Logs Table

- `id` (UUID) - Primary key
- `success` (boolean)
- `totalFetched`, `totalUpserted`, `totalSkipped` (integer)
- `lastProductUpdatedAt` (timestamp)
- `errorMessage` (text)
- `startedAt`, `completedAt`, `createdAt`

## Development Commands

```bash
# Development
npm run start:dev          # Run in watch mode
npm run start:debug        # Run with debugger

# Build
npm run build              # Compile TypeScript

# Testing
npm run test               # Run unit tests
npm run test:watch         # Run tests in watch mode
npm run test:cov           # Run tests with coverage
npm run test:e2e           # Run end-to-end tests

# Code Quality
npm run lint               # Run ESLint with auto-fix
npm run format             # Format code with Prettier
```

## Docker Commands

```bash
# Start services
docker-compose up

# Start with build
docker-compose up --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f backend
docker-compose logs -f postgres

# Reset everything (including volumes)
docker-compose down -v
```

## Testing

Run all tests:

```bash
npm run test
```

Run tests with coverage:

```bash
npm run test:cov
```

**Coverage Goal**: Minimum 30% statement coverage

## CI/CD

GitHub Actions workflow runs on push/PR to main/develop:

1. Linting with ESLint
2. Unit tests
3. Build verification

## Contentful Integration

### Synchronization Strategy

1. **Automatic Sync**: Runs every hour via cron job
2. **Manual Sync**: Trigger via `POST /sync/manual`
3. **Incremental**: Only fetches products updated since last sync
4. **Batch Processing**: Processes 1000 items per request
5. **Error Handling**: Logs failures without stopping the process

### Sync Behavior

- First sync: Fetches all products
- Subsequent syncs: Uses `sys.updatedAt[gt]` filter
- Skips soft-deleted products (doesn't restore them)
- Upserts based on `contentfulId`
- Logs sync history in `sync_logs` table

## Assumptions & Design Decisions

1. **Soft Delete**: Products are never hard-deleted to maintain data integrity
2. **PostgreSQL**: Chosen for reliability and TypeORM compatibility
3. **Pagination**: Default 5 items per page as specified
4. **JWT Expiry**: 24-hour token validity
5. **No Migrations**: Using TypeORM auto-sync in development (set `synchronize: false` in production)
6. **No CORS**: Frontend integration not implemented (add if needed)
7. **Single User**: No registration endpoint (users created programmatically)

## Security Considerations

- JWT tokens for authentication
- Bcrypt password hashing (10 salt rounds)
- Validation pipes on all inputs
- Environment variables for secrets
- No sensitive data in logs

## Known Limitations

- No user registration endpoint
- No rate limiting
- No request caching

## AI Tools Disclosure

This project was developed with assistance from Claude AI (Anthropic) for:

- Unit Test code debug
- Documentation writing
