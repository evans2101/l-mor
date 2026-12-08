#!/bin/sh
set -eu

psql -X --set=ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv app_password LMOR_POSTGRES_PASSWORD
CREATE ROLE lmor LOGIN PASSWORD :'app_password';
REVOKE CONNECT ON DATABASE lmor FROM PUBLIC;
GRANT CONNECT ON DATABASE lmor TO lmor;
GRANT USAGE, CREATE ON SCHEMA public TO lmor;
SQL
