CREATE TABLE features (
                          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                          product_id UUID NOT NULL REFERENCES products(id),
                          key VARCHAR(150) NOT NULL,
                          label VARCHAR(255) NOT NULL,
                          type VARCHAR(50) NOT NULL CHECK (type IN ('BOOLEAN', 'INTEGER', 'STRING')),
                          default_value TEXT,
                          UNIQUE (product_id, key)
);