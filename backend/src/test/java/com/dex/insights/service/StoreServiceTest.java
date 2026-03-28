package com.dex.insights.service;

import com.dex.insights.model.Store;
import com.dex.insights.model.StoreDetail;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class StoreServiceTest {

    @Autowired
    private StoreService storeService;

    @Test
    void findAllStores() {
        List<Store> stores = storeService.findStores(null, null, null);
        assertEquals(10, stores.size());
    }

    @Test
    void filterByBrand() {
        List<Store> stores = storeService.findStores("7-Eleven", null, null);
        assertTrue(stores.size() > 0);
        stores.forEach(s -> assertEquals("7-Eleven", s.getBrand()));
    }

    @Test
    void filterByStatus() {
        List<Store> stores = storeService.findStores(null, "DEGRADED", null);
        assertTrue(stores.size() > 0);
        stores.forEach(s -> assertEquals("DEGRADED", s.getStatus()));
    }

    @Test
    void sortByOfflinePumps() {
        List<Store> stores = storeService.findStores(null, null, "offlinePumps");
        for (int i = 1; i < stores.size(); i++) {
            assertTrue(stores.get(i - 1).getOfflinePumps() >= stores.get(i).getOfflinePumps());
        }
    }

    @Test
    void findStoreDetail_existing() {
        Optional<StoreDetail> detail = storeService.findStoreDetail("10001");
        assertTrue(detail.isPresent());
        assertEquals("10001", detail.get().getStore().getStoreId());
        assertNotNull(detail.get().getTransactions());
        assertNotNull(detail.get().getIncidents());
    }

    @Test
    void findStoreDetail_notFound() {
        Optional<StoreDetail> detail = storeService.findStoreDetail("99999");
        assertTrue(detail.isEmpty());
    }
}
