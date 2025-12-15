#!/bin/sh
set -e

echo "Starting backend application..."

# Generate Prisma Client
echo "Generating Prisma Client..."
npx prisma generate

# Run database migrations
echo "Running database migrations..."
npx prisma migrate deploy

# Start the application
echo "Starting server..."
exec node dist/index.js

