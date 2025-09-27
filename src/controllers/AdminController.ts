import { Request, Response } from 'express';
import { PricingRepository } from '@/repositories/PricingRepository';
import { PooledOrderRepository } from '@/repositories/PooledOrderRepository';
import { OrderSchema } from '@/entities/Order';
import { AppDataSource } from '@/data-source';
import { MatchingService } from '@/services/MatchingService';
import xlsx from 'xlsx';

export class AdminController {
  static async listClients(_req: Request, res: Response) {
    try {
      const repo = AppDataSource.getRepository('Client');
      const clients = await repo.find({
        select: ['id', 'name', 'email'],
        order: { name: 'DESC' }
      });
      return res.json(clients);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
  static async createClient(req: Request, res: Response) {
    try {
      const { name, email } = req.body;
      if (!name) {
        return res.status(400).json({ error: 'Name is required' });
      }

      const repo = AppDataSource.getRepository('Client');
      const client = repo.create({ name, email });
      await repo.save(client);
      return res.status(201).json(client);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
  static async uploadPricingVersion(req: Request, res: Response) {
    try {
      if (!req.file || req.file.mimetype !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
        return res.status(422).json({ error: 'Invalid spreadsheet format' });
      }

      type ExcelRow = [string, string];
      type CostData = Record<string, { base_cost_per_mile: number }>;
      let costData: CostData = {};
      let costPerMile;

      try {
        const workbook = xlsx.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const json = xlsx.utils.sheet_to_json(sheet, { header: 1 });

        for (let i = 1; i < json.length; i++) {
          const row = json[i] as ExcelRow;
          if (row.length >= 2) {
            const region = row[0];
            const cost = Number(row[1]);

            if (region && !isNaN(cost)) {
              costData[region] = { base_cost_per_mile: cost };

              if (!costPerMile) costPerMile = cost; // Use first as default
            }
          }
        }
      } catch (e) {
        return res.status(422).json({ error: 'Invalid spreadsheet format' });
      }

      const markup = Number(req.body.markup_percent);
      if (isNaN(markup) || markup <= 0) {
        return res.status(422).json({ error: 'markup_percent must be positive' });
      }

      const pv = await PricingRepository.save({
        markup_percent: markup,
        cost_per_mile: costPerMile || 0,
        uploaded_at: new Date(),
        cost_data: { regions: costData },
        uploaded_by: 'admin-mvp',
      });
      return res.status(201).json(pv);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async listPricingVersions(req: Request, res: Response) {
    try {
      const versions = await PricingRepository.listAll();
      return res.json(versions);
    } catch (err: any) {
      return res.status(500).json({ code: 500, message: err.message });
    }
  }

  static async listPooled(req: Request, res: Response) {
  const list = await PooledOrderRepository.list();
  return res.json({ orders: list });
  }

  static async aggregatePooled(req: Request, res: Response) {
    try {
      const ids: string[] = req.body.pooled_order_ids || [];
      if (!ids.length) {
        return res.status(400).json({ error: 'No order IDs provided' });
      }

      const orders = await AppDataSource.getRepository(OrderSchema).findByIds(ids);
      if (orders.length !== ids.length) {
        return res.status(400).json({ error: 'Some orders not found' });
      }

      const route = await MatchingService.proposePooledRoute(orders);
      return res.json({ route });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}
