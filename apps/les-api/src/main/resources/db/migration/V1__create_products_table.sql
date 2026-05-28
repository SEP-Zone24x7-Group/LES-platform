CREATE TABLE products (
                          id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
                          name VARCHAR(255) NOT NULL,
                          slug VARCHAR(150) NOT NULL UNIQUE,
                          version VARCHAR(50) NOT NULL DEFAULT '1.0',
                          status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
                          renewal_strategy VARCHAR(50) NOT NULL,
                          heartbeat_interval INT NOT NULL DEFAULT 15,
                          offline_grace_window INT NOT NULL DEFAULT 1440
);