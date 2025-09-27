import request from 'supertest';
import { Express } from 'express';
import { AppDataSource } from '@/data-source';
import { OrderSchema } from '@/entities/Order';
import { ClientSchema } from '@/entities/Client';
import app from '@/app';
import { Order } from '@/types';
import { createOrder } from '../testUtils';

describe('Order Routes', () => {
  let lapp: Express;

  beforeAll(() => {
    lapp = app;
  });

  let clientId: string;
  beforeEach(async () => {
    await AppDataSource.query('ALTER TABLE "orders" DISABLE TRIGGER ALL;');
    await AppDataSource.query('DELETE FROM "orders" CASCADE;');
    await AppDataSource.query('ALTER TABLE "orders" ENABLE TRIGGER ALL;');
    await AppDataSource.query('ALTER TABLE "routes" DISABLE TRIGGER ALL;');
    await AppDataSource.query('DELETE FROM "routes" CASCADE;');
    await AppDataSource.query('ALTER TABLE "routes" ENABLE TRIGGER ALL;');

    const clientRepo = AppDataSource.getRepository(ClientSchema);
    const client = clientRepo.create({ name: 'Test Client', email: 'test@example.com' });

    await clientRepo.save(client);

    clientId = client.id;
  });

  describe('POST /orders', () => {
    it('should create a new order successfully', async () => {
      const orderData = {
        client_id: clientId,
        pickup: {
          lat: 37.7749,
          lon: -122.4194
        },
        dropoff: {
          lat: 34.0522,
          lon: -118.2437
        },
        cargo: {
          volume_cbm: 100,
          weight_lbs: 200,
          packages: [
            {
              type: 'box',
              volume_cbm: 50,
              weight_lbs: 100
            },
            {
              type: 'pallet',
              volume_cbm: 50,
              weight_lbs: 100
            }
          ]
        }
      };

      const response = await request(lapp)
        .post('/api/v1/orders')
        .send(orderData);

      expect(response.status).toBe(202);
      expect(response.body).toHaveProperty('id');
      expect(response.body.status).toBe('pending');

      const order = await AppDataSource.getRepository(OrderSchema).findOne({
        where: { id: response.body.id }
      });
      expect(order).toBeTruthy();
      expect(order?.cargo.summary.total_volume_cbm).toBe(100);
      expect(order?.cargo.summary.total_weight_lbs).toBe(200);
    });

    it('should validate required fields', async () => {
      const response = await request(lapp)
        .post('/api/v1/orders')
        .send({});

      expect(response.status).toBe(422);
      expect(response.body.errors).toContainEqual(
        expect.objectContaining({
          field: 'client_id',
          message: expect.any(String)
        })
      );
    });

    it('should validate cargo constraints', async () => {
      const orderData = {
        client_id: clientId,
        pickup: {
          lat: 37.7749,
          lon: -122.4194
        },
        dropoff: {
          lat: 34.0522,
          lon: -118.2437
        },
        cargo: {
          packages: [
            {
              volume_cbm: -100, // Invalid negative volume
              weight_lbs: 200,
              type: 'box'
            }
          ],
          summary: {
            total_volume_cbm: -100,
            total_weight_lbs: 200
          }
        }
      };

      const response = await request(lapp)
        .post('/api/v1/orders')
        .send(orderData);

      expect(response.status).toBe(422);
      expect(response.body.errors).toContainEqual(
        expect.objectContaining({
          field: 'cargo.volume_cbm',
          message: expect.stringContaining('must be positive')
        })
      );
    });
  });

  describe('GET /orders/:id', () => {
    let testOrder: Order;

    beforeEach(async () => {
      const clientRepo = AppDataSource.getRepository(ClientSchema);
      const client = clientRepo.create({ name: 'Test Client' });
      await clientRepo.save(client);

      const orderRepo = AppDataSource.getRepository(OrderSchema);
      testOrder = await createOrder(orderRepo, {
        client: client,
        pickup_lat: 37.7749,
        pickup_lon: -122.4194,
        dropoff_lat: 34.0522,
        dropoff_lon: -118.2437,
        cargo: {
          packages: [
            {
              volume_cbm: 50,
              weight_lbs: 100,
              type: 'box'
            },
            {
              volume_cbm: 50,
              weight_lbs: 100,
              type: 'pallet'
            }
          ],
          summary: {
            total_volume_cbm: 100,
            total_weight_lbs: 200
          }
        },
        status: 'pending',
      });
    });

    it('should return order details', async () => {
      const response = await request(lapp)
        .get(`/api/v1/orders/${testOrder.id}`);

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        id: testOrder.id,
        status: 'pending',
        pickup_lat: 37.7749,
        pickup_lon: -122.4194,
        dropoff_lat: 34.0522,
        dropoff_lon: -118.2437,
        cargo: {
          packages: [
            {
              volume_cbm: 50,
              weight_lbs: 100,
              type: 'box'
            },
            {
              volume_cbm: 50,
              weight_lbs: 100,
              type: 'pallet'
            }
          ],
          summary: {
            total_volume_cbm: 100,
            total_weight_lbs: 200
          }
        }
      });
    });

    it('should handle non-existent orders', async () => {
      const response = await request(lapp)
        .get('/api/v1/orders/non-existent-id');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /orders', () => {
    beforeEach(async () => {
      const clientRepo = AppDataSource.getRepository(ClientSchema);
      const client = clientRepo.create({ name: 'Test Client', email: 'test@example.com' });
      await clientRepo.save(client);

      const orders = [
        {
          client: client,
          pickup_lat: 37.7749,
          pickup_lon: -122.4194,
          dropoff_lat: 34.0522,
          dropoff_lon: -118.2437,
          cargo: {
            packages: [
              {
                volume_cbm: 50,
                weight_lbs: 100,
                type: 'box'
              },
              {
                volume_cbm: 50,
                weight_lbs: 100,
                type: 'pallet'
              }
            ],
            summary: {
              total_volume_cbm: 100,
              total_weight_lbs: 200
            }
          },
          status: 'pending' as const
        },
        {
          client: client,
          pickup_lat: 40.7128,
          pickup_lon: -74.0060,
          dropoff_lat: 42.3601,
          dropoff_lon: -71.0589,
          cargo: {
            packages: [
              {
                volume_cbm: 150,
                weight_lbs: 300,
                type: 'box'
              }
            ],
            summary: {
              total_volume_cbm: 150,
              total_weight_lbs: 300
            }
          },
          status: 'matched' as const
        }
      ];
      await AppDataSource.getRepository(OrderSchema).save(orders);
    });

    it('should list all orders with pagination', async () => {
      const response = await request(lapp)
        .get('/api/v1/orders')
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body.orders).toHaveLength(2);
      expect(response.body.total).toBe(2);
      expect(response.body.page).toBe(1);
      expect(response.body.limit).toBe(10);
    });

    it('should filter orders by status', async () => {
      const response = await request(lapp)
        .get('/api/v1/orders')
        .query({ status: 'pending' });

      expect(response.status).toBe(200);
      expect(response.body.orders).toHaveLength(1);
      expect(response.body.orders[0].status).toBe('pending');
    });
  });
});