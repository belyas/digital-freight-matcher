# Test Setup

## Prerequisites

Before running tests, ensure you have:

1. PostgreSQL installed and running
2. Node.js and npm installed

## Database Setup

The test suite requires a PostgreSQL database. By default, it will use:

- Host: localhost
- Port: 5432
- User: postgres
- Password: postgres
- Database: freight_matcher_test

You can customize these settings using environment variables:
```bash
DB_HOST=custom-host
DB_PORT=5432
DB_USER=custom-user
DB_PASSWORD=custom-password
```

## Running Tests

To run all tests:
```bash
npm test
```

To run specific test suites:
```bash
# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# Watch mode for development
npm run test:watch
```

## Common Issues

1. If PostgreSQL is not running:
   ```bash
   # Start with brew
   brew services start postgresql
   
   # Or start manually
   pg_ctl -D /usr/local/var/postgres start
   ```

2. If you see database connection errors:
   - Check if PostgreSQL is running
   - Verify your credentials
   - Make sure you have permission to create databases