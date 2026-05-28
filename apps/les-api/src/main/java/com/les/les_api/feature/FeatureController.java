package com.les.les_api.feature;


import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/features")
@RequiredArgsConstructor
public class FeatureController {

    private final FeatureService featureService;

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<Feature>> getByProduct(@PathVariable UUID productId) {
        return ResponseEntity.ok(featureService.getByProduct(productId));
    }

    @PostMapping
    public ResponseEntity<Feature> create(@RequestBody Feature feature) {
        return ResponseEntity.status(HttpStatus.CREATED).body(featureService.create(feature));
    }
}
