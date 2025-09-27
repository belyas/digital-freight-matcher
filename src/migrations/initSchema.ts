import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema implements MigrationInterface {
  name = 'InitSchema';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE clients (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name text NOT NULL,
        email text NOT NULL UNIQUE
      )
    `);
  await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis`);
    await queryRunner.query(`
      CREATE TABLE trucks (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        license_plate text UNIQUE NOT NULL,
        capacity_volume_cbm double precision NOT NULL,
        capacity_weight_lbs double precision NOT NULL,
        driver_name text,
        type text,
        active boolean DEFAULT true,
        driver_hours_limit double precision DEFAULT 10
      )
    `);
    await queryRunner.query(`
      CREATE TABLE routes (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar NOT NULL,
        scheduled_date date NOT NULL,
        origin geometry(Point,4326) NOT NULL,
        destination geometry(Point,4326) NOT NULL,
        truck_id uuid REFERENCES trucks(id) NOT NULL,
        used_volume_cbm double precision DEFAULT 0,
        used_weight_lbs double precision DEFAULT 0,
        driver_hours_used double precision DEFAULT 0,
        created_at timestamptz DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE TABLE route_points (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        route_id uuid REFERENCES routes(id) ON DELETE CASCADE,
        seq integer NOT NULL,
        location geometry(Point,4326) NOT NULL
      )
    `);
    await queryRunner.query(`
      CREATE TABLE pricing_versions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        uploaded_at timestamptz DEFAULT now(),
        cost_data jsonb,
        cost_per_mile float,
        markup_percent float NOT NULL,
        uploaded_by varchar,
        -- file_s3_key removed
      )
    `);
    await queryRunner.query(`
      CREATE TABLE orders (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
        customer_reference varchar,
        pickup_lat double precision NOT NULL,
        pickup_lon double precision NOT NULL,
        dropoff_lat double precision NOT NULL,
        dropoff_lon double precision NOT NULL,
        cargo jsonb NOT NULL DEFAULT '{}'::jsonb,
        status varchar NOT NULL DEFAULT 'pending',
        matched_route_id uuid REFERENCES routes(id),
        price double precision,
        pricing_version_id uuid REFERENCES pricing_versions(id),
        created_at timestamptz DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE TABLE cargo_packages (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
        volume_cbm double precision NOT NULL,
        weight_lbs double precision NOT NULL,
        type varchar
      )
    `);
    await queryRunner.query(`
      CREATE TABLE pooled_orders (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        notes text,
        status text DEFAULT 'proposed',
        route_id uuid REFERENCES routes(id) ON DELETE CASCADE,
        created_at timestamptz DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE TABLE pooled_order_orders (
        pooled_order_id uuid REFERENCES pooled_orders(id) ON DELETE CASCADE,
        order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
        PRIMARY KEY (pooled_order_id, order_id)
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
  await queryRunner.query(`DROP TABLE IF EXISTS pooled_order_orders`);
  await queryRunner.query(`DROP TABLE IF EXISTS pooled_orders`);
  await queryRunner.query(`DROP TABLE IF EXISTS cargo_packages`);
  await queryRunner.query(`DROP TABLE IF EXISTS orders`);
  await queryRunner.query(`DROP TABLE IF EXISTS clients`);
  await queryRunner.query(`DROP TABLE IF EXISTS pricing_versions`);
  await queryRunner.query(`DROP TABLE IF EXISTS route_points`);
  await queryRunner.query(`DROP TABLE IF EXISTS routes`);
  await queryRunner.query(`DROP TABLE IF EXISTS trucks`);
  await queryRunner.query(`DROP EXTENSION IF EXISTS postgis`);
  }
}
