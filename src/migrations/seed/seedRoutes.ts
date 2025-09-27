import { MigrationInterface, QueryRunner } from "typeorm";

export class SeedRoutes implements MigrationInterface {
  name = 'SeedRoutes';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO trucks (license_plate, capacity_volume_cbm, capacity_weight_lbs,
        driver_name, type, active, driver_hours_limit)
      VALUES ('ABC123', 1000, 2000, 'Alice', 'van', true, 10);
    `);
    await queryRunner.query(`
      INSERT INTO trucks (license_plate, capacity_volume_cbm, capacity_weight_lbs,
        driver_name, type, active, driver_hours_limit)
      VALUES ('XNKD93023', 1500, 3000, 'Bob', 'semi', true, 10);
    `);

    const truck1IdResult = await queryRunner.query(`SELECT id FROM trucks WHERE license_plate = 'ABC123'`);
    const truck2IdResult = await queryRunner.query(`SELECT id FROM trucks WHERE license_plate = 'XNKD93023'`);
    const truck1Id = truck1IdResult[0]?.id;
    const truck2Id = truck2IdResult[0]?.id;

    await queryRunner.query(`
      INSERT INTO routes
        (name, scheduled_date, origin, destination,
        used_volume_cbm, used_weight_lbs, driver_hours_used, truck_id)
      VALUES
        (
          'Route Doha -> Al Khor',
          CURRENT_DATE,
          ST_SetSRID(ST_MakePoint(51.53104, 25.285447), 4326),
          ST_SetSRID(ST_MakePoint(51.500000, 25.683333), 4326),
          0,0,0, '${truck1Id}'
        ),
        (
          'Route Doha -> Dukhan',
          CURRENT_DATE,
          ST_SetSRID(ST_MakePoint(51.53104, 25.285447), 4326),
          ST_SetSRID(ST_MakePoint(50.783333, 25.433333), 4326),
          0,0,0, '${truck2Id}'
        )
    `);

    await queryRunner.query(`
      INSERT INTO route_points (route_id, seq, location)
      SELECT id, 1, ST_SetSRID(ST_MakePoint(51.53104,25.285447),4326)
      FROM routes WHERE name='Route Doha -> Al Khor';
    `);

    await queryRunner.query(`
      INSERT INTO route_points (route_id, seq, location)
      SELECT id, 2, ST_SetSRID(ST_MakePoint(51.500000,25.683333),4326)
      FROM routes WHERE name='Route Doha -> Al Khor';
    `);

    await queryRunner.query(`
      INSERT INTO route_points (route_id, seq, location)
      SELECT id, 1, ST_SetSRID(ST_MakePoint(51.53104,25.285447),4326)
      FROM routes WHERE name='Route Doha -> Dukhan';
    `);

    await queryRunner.query(`
      INSERT INTO route_points (route_id, seq, location)
      SELECT id, 2, ST_SetSRID(ST_MakePoint(50.783333,25.433333),4326)
      FROM routes WHERE name='Route Doha -> Dukhan';
    `);

    await queryRunner.query(`
      INSERT INTO pricing_versions (uploaded_at, cost_per_mile, markup_percent, uploaded_by)
      VALUES (
        NOW(),
        1.5,
        0,
        'system'
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM route_points`);
    await queryRunner.query(`DELETE FROM routes WHERE name IN ('Route Doha -> Al Khor','Route Doha -> Dukhan')`);
    await queryRunner.query(
      `DELETE FROM pricing_versions WHERE uploaded_by = 'system'`
    );
  }
}
