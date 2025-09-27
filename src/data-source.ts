import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { OrderSchema } from './entities/Order';
import { RouteSchema } from './entities/Route';
import { RoutePointSchema } from './entities/RoutePoint';
import { PricingVersionSchema } from './entities/PricingVersion';
import { PooledOrderSchema } from './entities/PooledOrder';
import { CargoPackageSchema } from './entities/CargoPackage';
import { ClientSchema } from './entities/Client';
import { TruckSchema } from './entities/Truck';

const isTestEnv = process.env.NODE_ENV === 'test';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: isTestEnv ? 'freight_matcher_test' : 'freight_matcher',
  synchronize: true, 
  dropSchema: isTestEnv, // Drop schema before tests to ensure clean state
  logging: isTestEnv ? false : ['error', 'warn'],
  entities: [
    CargoPackageSchema,
    RoutePointSchema,
    OrderSchema,
    PooledOrderSchema,
    RouteSchema,
    ClientSchema,
    TruckSchema,
    PricingVersionSchema,
  ],
  migrations: isTestEnv ? [
    // 'src/migrations/initSchema-001.ts',
    'src/migrations/*.ts',
    // 'src/migrations/seed/seedRoutes.ts'
    'src/migrations/seed/*.ts'
  ] : [],
});
