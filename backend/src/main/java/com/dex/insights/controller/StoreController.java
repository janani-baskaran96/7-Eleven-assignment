package com.dex.insights.controller;

import com.dex.insights.model.Store;
import com.dex.insights.model.StoreDetail;
import com.dex.insights.service.StoreService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/stores")
public class StoreController {

    private final StoreService storeService;

    public StoreController(StoreService storeService) {
        this.storeService = storeService;
    }

    @GetMapping
    public List<Store> getStores(
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String sortBy) {
        return storeService.findStores(brand, status, sortBy);
    }

    @GetMapping("/{storeId}")
    public ResponseEntity<StoreDetail> getStoreDetail(@PathVariable String storeId) {
        return storeService.findStoreDetail(storeId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
