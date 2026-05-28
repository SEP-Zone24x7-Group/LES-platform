package com.les.les_api.plan;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PlanService {

    private final PlanRepository planRepository;

    public List<Plan> getByProduct(UUID productId) {
        return planRepository.findByProductId(productId);
    }

    public List<Plan> getActiveByProduct(UUID productId) {
        return planRepository.findByProductIdAndActiveFlagTrue(productId);
    }

    public Plan create(Plan plan) {
        return planRepository.save(plan);
    }
}
