# Database Scripts

This directory contains scripts for managing your database migrations and seeding.

## Available Commands

### 1. **Migrate** - Create/Update Database Tables
```bash
npm run migrate
```
- Creates or updates database tables based on your Sequelize models
- Uses `{ alter: true }` to modify existing tables without data loss
- Safe to run multiple times

### 2. **Seed** - Populate Database with Sample Data
```bash
npm run seed
```
- Clears existing data and populates the database with sample data
- Creates 3 sample users with hashed passwords
- **Warning**: This will delete all existing data!

**Sample credentials created:**
- Email: `john@example.com` | Password: `password123`
- Email: `jane@example.com` | Password: `password456`
- Email: `bob@example.com` | Password: `password789`

### 3. **DB Setup** - Migrate + Seed in One Command
```bash
npm run db:setup
```
- Runs migration first, then seeds the database
- Perfect for initial setup or resetting to a known state

### 4. **DB Reset** - Drop and Recreate All Tables
```bash
npm run db:reset
```
- Drops all tables and recreates them from scratch
- **Warning**: This will permanently delete all data!
- Use this when you need a completely fresh start

## Workflow Examples

### First Time Setup
```bash
npm run db:setup
```

### After Model Changes
```bash
npm run migrate
```

### Reset Everything and Start Fresh
```bash
npm run db:reset
npm run seed
```

### Just Add Sample Data (without clearing)
Edit `scripts/seed.js` and comment out the `destroy` lines, then:
```bash
npm run seed
```

## Files

- `migrate.js` - Creates/updates database schema
- `seed.js` - Populates database with sample data
- `reset.js` - Drops and recreates all tables

## Notes

- All scripts use environment variables from `.env`
- Make sure your database connection is properly configured
- Scripts will exit with code 0 on success, 1 on failure
