package com.les.les_api.plan;

import com.les.les_api.product.Product;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "plans")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Plan {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String tier;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal priceAnnual;

    @Column(nullable = false)
    private String currency = "USD";

    @Column(nullable = false)
    private Integer seatMin;

    @Column(nullable = false)
    private Integer seatMax;

    @Column(nullable = false)
    private Boolean activeFlag = true;
}
