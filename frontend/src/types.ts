export interface Client {
  id: string;
  name: string;
  email?: string;
}

export interface Order {
  id: string;
  client_id?: string;
  status: 'pending' | 'matched' | 'pooled';
  dropoff_lon: number;
  dropoff_lat: number;
  pickup_lat: number;
  pickup_lon: number;
  cargo: {
    summary: {
      total_volume_cbm: number;
      total_weight_lbs: number;
    }
    packages: Array<{
      type: string;
      volume_cbm: number;
      weight_lbs: number;
    }>;
  };
  matched_route?: { id: string };
  price?: number;
  created_at: string;
}

export interface PointGeometry {
  type: 'Point';
  coordinates: [number, number];
}

export interface RouteDetail {
  id: string;
  name: string;
  scheduled_date: string;
  origin: PointGeometry;
  destination: PointGeometry;
  used_volume_cbm: number;
  used_weight_lbs: number;
  truck: {
    id: string;
    license_plate: string;
    capacity_volume_cbm: number;
    capacity_weight_lbs: number;
    driver_name?: string;
    type?: string;
    active: boolean;
    driver_hours_limit: number;
  };
  driver_hours_used: number;
  orders?: Order[];
  points?: RoutePoint[];
}

export interface RoutePoint {
  id: string;
  location: PointGeometry;
  seq: number;
}
