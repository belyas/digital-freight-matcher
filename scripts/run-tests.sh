#!/bin/bash
set -e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

# Load test environment variables
export $(cat src/__tests__/config/.env.test | grep -v '^#' | xargs)

echo -e "${GREEN}Setting up test environment...${NC}"

# Wait for PostgreSQL
until pg_isready -h $DB_HOST -p $DB_PORT -U $DB_USER
do
  echo "Waiting for PostgreSQL..."
  sleep 1
done

# Create test database
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME"

# Enable PostGIS
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "CREATE EXTENSION IF NOT EXISTS postgis"

# Run migrations
npm run typeorm migration:run

echo -e "${GREEN}Running tests...${NC}"

# Run different types of tests
echo -e "\n${GREEN}Running unit tests...${NC}"
npm run test:unit

echo -e "\n${GREEN}Running integration tests...${NC}"
npm run test:integration

echo -e "\n${GREEN}Running E2E tests...${NC}"
npm run test:e2e

# Generate coverage report
echo -e "\n${GREEN}Generating coverage report...${NC}"
npm run test:coverage

# Check coverage thresholds
if [ $? -eq 0 ]; then
  echo -e "\n${GREEN}All tests passed!${NC}"
else
  echo -e "\n${RED}Tests failed!${NC}"
  exit 1
fi