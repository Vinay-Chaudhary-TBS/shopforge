-- product_db.sql
SELECT 'CREATE DATABASE product_db OWNER shopforge'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'product_db')\gexec