
import request from 'supertest';
import { Express } from 'express';
import { AppDataSource } from '@/data-source';
import { RouteSchema } from '@/entities/Route';
import app from '@/app';
import { TruckSchema } from '@/entities/Truck';
import { createTruck, createRoute } from '../testUtils';
import { Route } from '@/types';

describe('Route Routes', () => {
  let lapp: Express;
  let testRoute: Route;

  beforeAll(() => {
    lapp = app;
  });

  beforeEach(async () => {
    await AppDataSource.query('ALTER TABLE "routes" DISABLE TRIGGER ALL;');
    await AppDataSource.query('DELETE FROM "routes" CASCADE;');
    await AppDataSource.query('ALTER TABLE "routes" ENABLE TRIGGER ALL;');
    await AppDataSource.query('ALTER TABLE "trucks" DISABLE TRIGGER ALL;');
    await AppDataSource.query('DELETE FROM "trucks" CASCADE;');
    await AppDataSource.query('ALTER TABLE "trucks" ENABLE TRIGGER ALL;');
  });

  describe('GET /routes', () => {
    beforeEach(async () => {
      const truckRepo = AppDataSource.getRepository(TruckSchema);
      const routeRepo = AppDataSource.getRepository(RouteSchema);
      const truck1 = await createTruck(truckRepo, { driver_name: 'Test Driver 1' });
      const truck2 = await createTruck(truckRepo, { driver_name: 'Test Driver 2' });
      await createRoute(routeRepo, truck1, { name: 'SF to LA', used_volume_cbm: 0, used_weight_lbs: 0 });
      await createRoute(routeRepo, truck2, { name: 'NYC to Boston', used_volume_cbm: 900, used_weight_lbs: 1900 });

      const truckTest = await createTruck(truckRepo, { driver_name: 'Test Driver' });
      testRoute = await createRoute(routeRepo, truckTest, { name: 'Test Route' });
    });

    it('should list all routes with pagination', async () => {
      const response = await request(app)
        .get('/api/v1/routes')
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(200);
      // There are 3 routes created in setup
      expect(response.body.routes).toHaveLength(3);
      expect(response.body.total).toBe(3);
      expect(response.body.routes[0]).toHaveProperty('name', 'SF to LA');
    });

    it('should filter routes by date', async () => {
      const today = new Date().toISOString().split('T')[0];
      const response = await request(lapp)
        .get('/api/v1/routes')
        .query({ date: today });

      expect(response.status).toBe(200);
    });

    it('should return route details', async () => {
      const response = await request(app)
        .get(`/api/v1/routes/${testRoute.id}`);

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        id: testRoute.id,
        name: 'Test Route',
      });
      expect(response.body.truck).toMatchObject({
        capacity_volume_cbm: 1000,
        capacity_weight_lbs: 2000
      });
    });

    it('should include assigned orders', async () => {
      const response = await request(app)
        .get(`/api/v1/routes/${testRoute.id}`)
        .query({ include: 'orders' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('orders');
      expect(Array.isArray(response.body.orders)).toBe(true);
    });
  });

  describe('GET /routes/daily-plan', () => {
    beforeEach(async () => {
      const truckRepo = AppDataSource.getRepository(TruckSchema);
      const routeRepo = AppDataSource.getRepository(RouteSchema);
      const truck = await createTruck(truckRepo, { driver_name: 'Daily Driver' });
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      await createRoute(routeRepo, truck, { name: 'Today Route 1', scheduled_date: today, used_volume_cbm: 500, used_weight_lbs: 1000, origin: { type: 'Point', coordinates: [-122.4194, 37.7749] }, destination: { type: 'Point', coordinates: [-118.2437, 34.0522] } });
      await createRoute(routeRepo, truck, { name: 'Tomorrow Route 1', scheduled_date: tomorrow, used_volume_cbm: 0, used_weight_lbs: 0, origin: { type: 'Point', coordinates: [-74.0060, 40.7128] }, destination: { type: 'Point', coordinates: [-71.0589, 42.3601] } });
    });

    it('should filter routes by date', async () => {
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const responseToday = await request(app)
        .get('/api/v1/routes/daily-plan')
        .query({ date: today });

      expect(responseToday.status).toBe(200);
      expect(responseToday.body.routes).toHaveLength(1);
      expect(responseToday.body.routes[0].name).toBe('Today Route 1');
      expect(responseToday.body.date).toBe(today);

      const responseTomorrow = await request(app)
        .get('/api/v1/routes/daily-plan')
        .query({ date: tomorrow });

      expect(responseTomorrow.status).toBe(200);
      expect(responseTomorrow.body.routes).toHaveLength(1);
      expect(responseTomorrow.body.routes[0].name).toBe('Tomorrow Route 1');
      expect(responseTomorrow.body.date).toBe(tomorrow);
    });

    it('should include route statistics', async () => {
      const today = new Date().toISOString().split('T')[0];

      const response = await request(app)
        .get('/api/v1/routes/daily-plan')
        .query({ date: today });

      expect(response.status).toBe(200);
      expect(response.body.routes[0]).toHaveProperty('utilization');
      expect(response.body.routes[0].utilization).toHaveProperty('volume_percent');
      expect(response.body.routes[0].utilization).toHaveProperty('weight_percent');
    });
  });
});