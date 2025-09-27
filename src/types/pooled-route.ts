import { Route, PooledOrder } from '@/types';

export interface PooledRouteResult {
  route?: Route;
  pooledOrder?: PooledOrder;
  totalRevenue?: number;
  totalCost?: number;
  margin?: number;
  error?: string;
}