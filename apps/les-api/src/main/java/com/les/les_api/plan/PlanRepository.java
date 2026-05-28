package com.les.les_api.plan;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PlanRepository extends JpaRepository<Plan, UUID> {
    List<Plan> findByProductId(UUID productId);
    List<Plan> findByProductIdAndActiveFlagTrue(UUID productId);
}
