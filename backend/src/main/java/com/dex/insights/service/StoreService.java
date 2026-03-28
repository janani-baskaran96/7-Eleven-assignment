package com.dex.insights.service;

import com.dex.insights.model.Store;
import com.dex.insights.model.StoreDetail;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

@Service
public class StoreService {

    private final DataLoader dataLoader;

    public StoreService(DataLoader dataLoader) {
        this.dataLoader = dataLoader;
    }

    public List<Store> findStores(String brand, String status, String sortBy) {
        Stream<Store> stream = dataLoader.getStores().stream();

        if (brand != null && !brand.isBlank()) {
            stream = stream.filter(s -> s.getBrand().equalsIgnoreCase(brand));
        }
        if (status != null && !status.isBlank()) {
            stream = stream.filter(s -> s.getStatus().equalsIgnoreCase(status));
        }
        if ("offlinePumps".equalsIgnoreCase(sortBy)) {
            stream = stream.sorted(Comparator.comparingInt(Store::getOfflinePumps).reversed());
        }

        return stream.toList();
    }

    public Optional<StoreDetail> findStoreDetail(String storeId) {
        Store store = dataLoader.getStoreById(storeId);
        if (store == null) {
            return Optional.empty();
        }
        return Optional.of(new StoreDetail(
                store,
                dataLoader.getTransactionsForStore(storeId),
                dataLoader.getIncidentsForStore(storeId)
        ));
    }
}
