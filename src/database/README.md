# Database Migrations & Seeds

This directory contains database migrations and seeds.

## Structure

```
src/database/
├── data-source.ts    # TypeORM CLI configuration
├── migrations/       # Schema migrations
│   └── 1732477200000-InitialSchema.ts
└── seeds/           # Initial data seeds
    ├── 1732477300000-AdminUser.ts
    └── run-seeds.ts
```

## Available Commands

### Migrations

```bash
# Run pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert

# Show migration status
npm run migration:show

# Generate new migration based on entity changes
npm run migration:generate -- src/database/migrations/MigrationName

# Create empty migration
npm run migration:create -- src/database/migrations/MigrationName
```

### Seeds

```bash
# Run all seeds
npm run seed:run
```

## Initial Migration

The initial migration (`1732477200000-InitialSchema.ts`) creates:

- **`users` table**: System users with authentication
  - `id`: UUID (PK)
  - `username`: Unique
  - `password`: Bcrypt hash
  - Timestamps

- **`products` table**: Products synchronized from Contentful
  - `id`: UUID (PK)
  - `contentfulId`: Unique
  - `sku`: Unique
  - Product information (name, brand, model, etc.)
  - Synchronization control (revision, Contentful timestamps)
  - Soft delete (`deleted`, `deletedAt`)
  - Timestamps

- **`sync_logs` table**: Synchronization logs
  - `id`: UUID (PK)
  - Synchronization status
  - Statistics (fetched, upserted, skipped)
  - Error handling
  - Timestamps

- **Indexes**:
  - `IDX_products_deleted`: Filter non-deleted products
  - `IDX_products_category`: Category searches
  - `IDX_products_brand`: Brand searches
  - `IDX_sync_logs_success`: Query successful syncs
  - `IDX_sync_logs_completedAt`: Order by completion date

## Admin User Seed

The `1732477300000-AdminUser.ts` seed creates an admin user:

- **Username**: `admin`
- **Password**: `password123`

This user can be used to login and obtain a JWT token:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "password123"}'
```

## Execution Order

1. First run migrations: `npm run migration:run`
2. Then run seeds: `npm run seed:run`

## Docker

When using Docker, migrations should be executed before starting the application. You can modify the `Dockerfile` or startup script to run them automatically.

## Important Notes

- Migrations execute in order based on their timestamp
- Seeds are idempotent (can be executed multiple times without duplicating data)
- In production, `synchronize: false` in TypeORM to avoid automatic schema changes
- Always review generated migrations before executing them in production
