import { AppDataSource } from '@/data-source';

beforeAll(async () => {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
});

afterAll(async () => {
  // TypeORM's destroy() should clean up all connections.
  // Note: if Jest still reports open handles, this may be a TypeORM/pg-pool limitation.
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  } catch (error) {
    console.error('Error closing database connection:', error);
    throw error;
  }
});

beforeEach(async () => {
  const tableNames = [
    'pooled_order_orders',
    'cargo_packages',     
    'route_points',       
    'orders',             
    'pooled_orders',      
    'routes',             
    'pricing_versions'    
  ];

  for (const table of tableNames) {
    await AppDataSource.query(`ALTER TABLE "${table}" DISABLE TRIGGER ALL;`);
    await AppDataSource.query(`DELETE FROM "${table}";`);
    await AppDataSource.query(`ALTER TABLE "${table}" ENABLE TRIGGER ALL;`);
  }
});