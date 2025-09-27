#!/bin/bash
set -e

# Enable PostGIS extension
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    CREATE EXTENSION IF NOT EXISTS postgis;
    CREATE EXTENSION IF NOT EXISTS postgis_topology;
    CREATE EXTENSION IF NOT EXISTS fuzzystrmatch;
    CREATE EXTENSION IF NOT EXISTS postgis_tiger_geocoder;
EOSQL

# Create spatial indices (will be executed after TypeORM creates the tables)
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    -- Wait for tables to be created
    DO \$\$
    BEGIN
        WHILE NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'routes') LOOP
            RAISE NOTICE 'Waiting for routes table to be created...';
            PERFORM pg_sleep(1);
        END LOOP;
    END
    \$\$;

    -- Create spatial indices
    CREATE INDEX IF NOT EXISTS idx_routes_origin ON routes USING GIST (origin);
    CREATE INDEX IF NOT EXISTS idx_routes_destination ON routes USING GIST (destination);
    CREATE INDEX IF NOT EXISTS idx_route_points_location ON route_points USING GIST (location);
EOSQL