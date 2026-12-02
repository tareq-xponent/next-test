# PostgreSQL Database Setup

## Prerequisites

- PostgreSQL 13 or newer (uses built-in `gen_random_uuid()`)
- `psql` CLI installed and available on your `PATH`

## 1. Create the Database

Create a local database (for example, `next_app`):

```bash
createdb next_app
```

Or inside `psql`:

```sql
CREATE DATABASE next_app;
```

## 2. Configure Environment Variables

Copy `.env.example` to `.env.local` in the project root and replace the placeholder credentials with your local PostgreSQL details:

```powershell
Copy-Item .env.example .env.local
```

Example `.env.local`:

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/next_app
```

`.env*` is already ignored in `.gitignore`, so `.env.local` will not be committed to Git.

## 3. Run the Migration

Run `001_create_campaigns.sql` against your database:

### Windows PowerShell

```powershell
psql "postgresql://postgres:your_password@localhost:5432/next_app" -f db/migrations/001_create_campaigns.sql
```

### macOS / Linux (bash/zsh)

```bash
psql "$DATABASE_URL" -f db/migrations/001_create_campaigns.sql
```

## 4. Verify the Table

Connect with `psql` and inspect the schema:

```sql
\d campaigns
```
