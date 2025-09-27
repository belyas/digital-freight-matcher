export type OrderStatus = 'pending' | 'matched' | 'pooled' | 'rejected';

export interface CargoSummary {
  packages: Array<{
    volume_cbm: number;
    weight_lbs: number;
    type?: string;
  }>;
  summary: {
    total_volume_cbm: number;
    total_weight_lbs: number;
  };
}

export interface Order {
  id: string;
  customer_reference: string | null;
  pickup_lat: number;
  pickup_lon: number;
  dropoff_lat: number;
  dropoff_lon: number;
  client: Client | null;
  cargo: CargoSummary;
  status: OrderStatus;
  matched_route: Route | null;
  price: number | null;
  pricing_version: PricingVersion | null;
  packages: CargoPackage[];
  created_at: Date;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  orders?: Order[];
}

export interface CargoPackage {
  id: string;
  order: Order;
  volume_cbm: number;
  weight_lbs: number;
  type?: string | null;
}

export interface PooledOrder {
  id: string;
  orders: Order[];
  route: Route;
  notes?: string | null;
  status: string;
  created_at: Date;
}

export interface PricingVersion {
  id: string;
  uploaded_at: Date;
  cost_per_mile: number;
  markup_percent: number;
  cost_data?: any;
  uploaded_by?: string | null;
}

export interface PointGeometry {
  type: 'Point';
  coordinates: [number, number];
}

export interface Route {
  id: string;
  name: string;
  scheduled_date: string;
  origin: PointGeometry | object;
  destination: PointGeometry | object;
  used_volume_cbm: number;
  used_weight_lbs: number;
  truck: Truck;
  driver_hours_used: number;
  orders?: Order[];
  points?: RoutePoint[];
  created_at: Date;
}

export interface RoutePoint {
  id: string;
  route: Route;
  seq: number;
  location: PointGeometry | object;
}

export interface Truck {
  id: string;
  license_plate: string;
  capacity_volume_cbm: number;
  capacity_weight_lbs: number;
  driver_name?: string | null;
  type?: string | null;
  active: boolean;
  driver_hours_limit: number;
  routes?: Route[];
}