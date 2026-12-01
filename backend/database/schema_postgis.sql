-- CIVICNEXUS PostgreSQL + PostGIS Reference Schema
-- Matches SQLAlchemy models in backend/models/orm.py and adds native PostGIS geography columns & GIST indexes.

CREATE EXTENSION IF NOT EXISTS postgis;

ALTER TABLE IF EXISTS panchayats
  ADD COLUMN IF NOT EXISTS geom GEOGRAPHY(Point, 4326);

ALTER TABLE IF EXISTS wards
  ADD COLUMN IF NOT EXISTS boundary_geom GEOGRAPHY(Polygon, 4326);

ALTER TABLE IF EXISTS issue_locations
  ADD COLUMN IF NOT EXISTS geom GEOGRAPHY(Point, 4326);

CREATE INDEX IF NOT EXISTS idx_issue_locations_geom
  ON issue_locations USING GIST (geom);

CREATE INDEX IF NOT EXISTS idx_panchayats_geom
  ON panchayats USING GIST (geom);

