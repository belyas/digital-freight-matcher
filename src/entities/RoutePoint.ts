import type { RoutePoint } from '@/types';
import { EntitySchema } from 'typeorm';

export const RoutePointSchema = new EntitySchema<RoutePoint>({
  name: 'RoutePoint',
  tableName: 'route_points',
  
  columns: {
    id: {
      type: 'uuid',
      primary: true,
      generated: 'uuid',
    },
    seq: {
      type: 'integer',
    },
    location: {
      type: 'geometry',
      spatialFeatureType: 'Point',
      srid: 4326,
    },
  },
  
  relations: {
    route: {
      type: 'many-to-one',
      target: 'Route',
      inverseSide: 'points',
      onDelete: 'CASCADE',
      joinColumn: {
        name: 'route_id',
      },
    },
  },
});