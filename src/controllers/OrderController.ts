
import { Request, Response } from 'express';
import { OrderRepository } from '@/repositories/OrderRepository';
import { MatchingService } from '@/services/MatchingService';
import { MatchResult } from '@/types/matching';

export class OrderController {
  static async create(req: Request, res: Response) {
    console.info('[OrderController] Received order:', JSON.stringify(req.body));
    try {
      const data = req.body;

      if (!data.client_id || typeof data.client_id !== 'string') {
        return res.status(422).json({ errors: [{ field: 'client_id', message: 'client_id is required and must be a string' }] });
      }
      const errors = [];

      if (!data.pickup || typeof data.pickup.lat !== 'number' || typeof data.pickup.lon !== 'number') {
        errors.push({ field: 'pickup', message: 'pickup coordinates required and must be numbers' });
      }

      if (!data.dropoff || typeof data.dropoff.lat !== 'number' || typeof data.dropoff.lon !== 'number') {
        errors.push({ field: 'dropoff', message: 'dropoff coordinates required and must be numbers' });
      }

      if (!data.cargo || !Array.isArray(data.cargo.packages)) {
        errors.push({ field: 'cargo.packages', message: 'cargo.packages required and must be a non-empty array' });
      }
      if (data.cargo && Array.isArray(data.cargo.packages)) {
        if (data.cargo.packages.length === 0) {
          errors.push({ field: 'cargo.packages', message: 'cargo.packages required and must be a non-empty array' });
        }
        for (const pkg of data.cargo.packages) {
          if (typeof pkg.volume_cbm !== 'number' || pkg.volume_cbm <= 0) {
            errors.push({ field: 'cargo.volume_cbm', message: 'package volume_cbm must be positive' });
          }
          if (typeof pkg.weight_lbs !== 'number' || pkg.weight_lbs <= 0) {
            errors.push({ field: 'cargo.weight_lbs', message: 'package weight_lbs must be positive' });
          }
        }
      }
      if (errors.length) {
        return res.status(422).json({ errors });
      }

      let cargoSummary = data.cargo;
      if (cargoSummary && Array.isArray(cargoSummary.packages)) {
        const total_volume_cbm = cargoSummary.packages.reduce((sum: number, pkg: { volume_cbm: number }) => sum + (typeof pkg.volume_cbm === 'number' ? pkg.volume_cbm : 0), 0);
        const total_weight_lbs = cargoSummary.packages.reduce((sum: number, pkg: { weight_lbs: number }) => sum + (typeof pkg.weight_lbs === 'number' ? pkg.weight_lbs : 0), 0);
        cargoSummary = {
          packages: cargoSummary.packages,
          summary: {
            total_volume_cbm,
            total_weight_lbs
          }
        };
      }

      const order = await OrderRepository.createAndSave({
        client: { id: data.client_id } as any,
        customer_reference: data.customer_reference,
        pickup_lat: data.pickup.lat,
        pickup_lon: data.pickup.lon,
        dropoff_lat: data.dropoff.lat,
        dropoff_lon: data.dropoff.lon,
        cargo: cargoSummary,
        status: 'pending',
      });

      const match: MatchResult = await MatchingService.matchOrderToRoutes(order);
      if (match.matched) {
        await OrderRepository.update(order.id, {
          status: 'matched',
          matched_route: { id: match.routeId } as any,
          price: match.price,
          pricing_version: match.pricingVersionId ? { id: match.pricingVersionId } as any : null
        });
        const updated = await OrderRepository.findById(order.id);
        return res.status(200).json(updated);
      }

      return res.status(202).json({
        id: order.id,
        status: 'pending',
        pickup: { lat: order.pickup_lat, lon: order.pickup_lon },
        dropoff: { lat: order.dropoff_lat, lon: order.dropoff_lon },
        cargo: order.cargo
      });
    } catch (err: any) {
      return res.status(500).json({ code: 500, message: err.message });
    }
  }

  static async get(req: Request, res: Response) {
    const id = req.params.orderId;

    if (!/^[0-9a-fA-F-]{36}$/.test(id)) {
      return res.status(404).json({ error: 'Not found' });
    }
    const order = await OrderRepository.findById(id);
    if (!order) return res.status(404).json({ error: 'Not found' });
    return res.json({
      id: order.id,
      status: order.status,
      pickup_lat: order.pickup_lat,
      pickup_lon: order.pickup_lon,
      dropoff_lat: order.dropoff_lat,
      dropoff_lon: order.dropoff_lon,
      cargo: order.cargo,
      price: order.price,
      created_at: order.created_at,
      matched_route: order.matched_route,
      client: order.client,
      customer_reference: order.customer_reference
    });
  }

  static async list(req: Request, res: Response) {
    let orders = await OrderRepository.listAll();
    const status = req.query.status;
    if (status) {
      orders = orders.filter(order => order.status === status);
    }
    return res.json({ orders, total: orders.length, page: 1, limit: 10 });
  }
}
