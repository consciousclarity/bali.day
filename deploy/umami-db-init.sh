#!/bin/sh
# Creates the Umami role and database on shared-postgres (idempotent).
# Needs PGHOST, PGUSER, PGPASSWORD (superuser) and UMAMI_DB_PASSWORD in the environment.
set -e
export PGDATABASE=postgres
psql -tAc "SELECT 1 FROM pg_roles WHERE rolname = 'umami_app'" | grep -q 1 || psql -c "CREATE ROLE umami_app LOGIN"
psql -c "ALTER ROLE umami_app WITH LOGIN PASSWORD '${UMAMI_DB_PASSWORD}'"
psql -tAc "SELECT 1 FROM pg_database WHERE datname = 'umami'" | grep -q 1 || psql -c "CREATE DATABASE umami OWNER umami_app"
echo "db-init: role and database ready"
