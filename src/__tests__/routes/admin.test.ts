import { PooledOrderSchema } from '@/entities/PooledOrder';
import request from 'supertest';
import { Express } from 'express';
import { PricingVersionSchema } from '@/entities/PricingVersion';
import { OrderSchema } from '@/entities/Order';
import app from '@/app';
import * as path from 'path';
import { OrderStatus } from '@/types';

describe('Admin Routes', () => {
  let lapp: Express;

  beforeAll(() => {
    lapp = app;
  });

  beforeEach(async () => {
    const ds = (await import('@/data-source')).AppDataSource;
    await ds.query('ALTER TABLE "pricing_versions" DISABLE TRIGGER ALL;');
    await ds.query('DELETE FROM "pricing_versions" CASCADE;');
    await ds.query('ALTER TABLE "pricing_versions" ENABLE TRIGGER ALL;');
    await ds.query('ALTER TABLE "orders" DISABLE TRIGGER ALL;');
    await ds.query('DELETE FROM "orders" CASCADE;');
    await ds.query('ALTER TABLE "orders" ENABLE TRIGGER ALL;');
  });

  describe('POST /admin/pricing/versions', () => {
    const testSpreadsheetPath = path.join(__dirname, '../fixtures/test-pricing.xlsx');

    it('should upload and process new pricing version', async () => {
      const response = await request(lapp)
        .post('/api/v1/admin/pricing/versions')
        .attach('file', testSpreadsheetPath)
        .field('markup_percent', '15');

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('uploaded_at');
      expect(response.body.markup_percent).toBe(15);

      const version = await (await import('@/data-source')).AppDataSource.getRepository(PricingVersionSchema)
        .findOne({ where: { id: response.body.id } });
      
      expect(version).toBeTruthy();
      expect(version?.cost_per_mile).toBeTruthy();
    });

    it('should validate spreadsheet format', async () => {
      const invalidFilePath = path.join(__dirname, '../fixtures/invalid-format.docx');
      
      const response = await request(lapp)
        .post('/api/v1/admin/pricing/versions')
        .attach('file', invalidFilePath)
        .field('markup_percent', '15');

      expect(response.status).toBe(422);
      expect(response.body.error).toContain('Invalid spreadsheet format');
    });

    it('should validate markup percentage', async () => {
      const response = await request(lapp)
        .post('/api/v1/admin/pricing/versions')
        .attach('file', testSpreadsheetPath)
        .field('markup_percent', '-5'); // Invalid negative markup

      expect(response.status).toBe(422);
      expect(response.body.error).toContain('markup_percent must be positive');
    });
  });

  describe('GET /admin/pricing/versions', () => {
    beforeEach(async () => {
      const versions = [
        {
          markup_percent: 15,
          cost_per_mile: 2.5,
          uploaded_at: new Date('2005-01-01T00:00:00Z'),
          cost_data: {
            regions: {
              'west-coast': { base_cost_per_mile: 2.5 }
            }
          }
        },
        {
          markup_percent: 20,
          cost_per_mile: 2.75,
          uploaded_at: new Date('2023-01-01T00:00:00Z'),
          cost_data: {
            regions: {
              'west-coast': { base_cost_per_mile: 2.75 }
            }
          }
        }
      ];

      await (await import('@/data-source')).AppDataSource.getRepository(PricingVersionSchema).save(versions);
    });

    it('should list all pricing versions', async () => {
      const response = await request(lapp)
        .get('/api/v1/admin/pricing/versions');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty('markup_percent');
      expect(response.body[0]).toHaveProperty('uploaded_at');
    });
  });

  describe('GET /admin/pooled-orders', () => {
    beforeEach(async () => {
      const ds = (await import('@/data-source')).AppDataSource;
      const orderRepo = ds.getRepository(OrderSchema);
      const orders = [
        orderRepo.create({
          pickup_lat: 37.7749,
          pickup_lon: -122.4194,
          dropoff_lat: 34.0522,
          dropoff_lon: -118.2437,
          cargo: {
            summary: {
              total_volume_cbm: 100,
              total_weight_lbs: 200
            }
          },
          status: 'pooled' as OrderStatus
        }),
        orderRepo.create({
          pickup_lat: 40.7128,
          pickup_lon: -74.0060,
          dropoff_lat: 42.3601,
          dropoff_lon: -71.0589,
          cargo: {
            summary: {
              total_volume_cbm: 150,
              total_weight_lbs: 300
            }
          },
          status: 'pooled' as OrderStatus
        })
      ];
      const savedOrders = await orderRepo.save(orders);

      const pooledOrderRepo = ds.getRepository(PooledOrderSchema);
      await pooledOrderRepo.save({ orders: savedOrders });
    });

    it('should list pooled orders', async () => {
      const response = await request(lapp)
        .get('/api/v1/admin/pooled-orders')
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body.orders).toHaveLength(1);
      expect(response.body.orders[0].orders).toHaveLength(2);
      expect(response.body.orders[0].orders[0].status).toBe('pooled');
    });

    it('should filter pooled orders by region', async () => {
      const response = await request(lapp)
        .get('/api/v1/admin/pooled-orders')
        .query({ 
          region: 'west-coast',
          bbox: '-124,32,-114,42' // Rough West Coast bounding box
        });

      expect(response.status).toBe(200);
      expect(response.body.orders).toHaveLength(1);
      expect(response.body.orders[0].orders).toHaveLength(2);
      expect(response.body.orders[0].orders[0].pickup_lon).toBe(-122.4194);
    });
  });
});