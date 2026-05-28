package com.les.les_api.feature;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FeatureService {

    private final FeatureRepository featureRepository;

    public List<Feature> getByProduct(UUID productId) {
        return featureRepository.findByProductId(productId);
    }

    public Feature create(Feature feature) {
        return featureRepository.save(feature);
    }
}
