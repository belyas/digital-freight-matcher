const { Client } = require('pg');

async function checkPostgres() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: 'postgres'
  });

  try {
    await client.connect();
    return true;
  } catch (error) {
    console.error('\n🚫 PostgreSQL is not running or not accessible!\n');
    console.error('Please make sure PostgreSQL is running and accessible with these credentials:');
    console.error('- Host:', process.env.DB_HOST || 'localhost');
    console.error('- Port:', process.env.DB_PORT || 5432);
    console.error('- User:', process.env.DB_USER || 'postgres');
    console.error('\nTo start PostgreSQL:');
    console.error('1. brew services start postgresql');
    console.error('   or');
    console.error('2. pg_ctl -D /usr/local/var/postgres start\n');
    return false;
  } finally {
    await client.end().catch(() => {});
  }
}

async function setupTestDatabase() {
  if (!await checkPostgres()) {
    process.exit(1);
  }

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: 'postgres'
  });

  try {
    await client.connect();
    
    const res = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = 'freight_matcher_test'"
    );

    if (res.rows.length === 0) {
      await client.query('CREATE DATABASE freight_matcher_test');
      console.log('✅ Test database created successfully');
    } else {
      console.log('✅ Test database exists');
    }
  } catch (error) {
    console.error('Error creating test database:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

setupTestDatabase();