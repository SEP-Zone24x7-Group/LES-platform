package com.les.les_api.plan;


import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/plans")
@RequiredArgsConstructor
public class PlanController {

    private final PlanService planService;

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<Plan>> getByProduct(@PathVariable UUID productId) {
        return ResponseEntity.ok(planService.getByProduct(productId));
    }

    @GetMapping("/product/{productId}/active")
    public ResponseEntity<List<Plan>> getActiveByProduct(@PathVariable UUID productId) {
        return ResponseEntity.ok(planService.getActiveByProduct(productId));
    }

    @PostMapping
    public ResponseEntity<Plan> create(@RequestBody Plan plan) {
        return ResponseEntity.status(HttpStatus.CREATED).body(planService.create(plan));
    }

}
