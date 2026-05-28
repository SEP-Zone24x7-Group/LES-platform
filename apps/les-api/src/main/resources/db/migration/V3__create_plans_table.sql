CREATE TABLE plans (
                       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                       product_id UUID NOT NULL REFERENCES products(id),
                       name VARCHAR(255) NOT NULL,
                       tier VARCHAR(100) NOT NULL,
                       price_annual DECIMAL(12,2) NOT NULL,
                       currency VARCHAR(14) NOT NULL DEFAULT 'USD',
                       seat_min INT NOT NULL,
                       seat_max INT NOT NULL,
                       active_flag BOOLEAN NOT NULL DEFAULT TRUE,

                       CONSTRAINT chk_price_non_negative CHECK (price_annual >= 0),
                       CONSTRAINT chk_seat_min_non_negative CHECK (seat_min >= 0),
                       CONSTRAINT chk_seat_max_gte_min CHECK (seat_max >= seat_min),
                       UNIQUE (product_id, name)
);