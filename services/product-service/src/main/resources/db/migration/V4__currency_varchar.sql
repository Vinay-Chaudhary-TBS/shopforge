-- V4__currency_varchar.sql
-- V1 created products.currency as CHAR(3) (bpchar). The JPA entity maps it to a
-- String (VARCHAR), so Hibernate's ddl-auto=validate rejects bpchar.
-- Fix it here instead of editing the already-applied V1.
ALTER TABLE products ALTER COLUMN currency TYPE VARCHAR(3);