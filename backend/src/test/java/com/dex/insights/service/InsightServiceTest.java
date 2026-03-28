package com.dex.insights.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class InsightServiceTest {

    @Autowired
    private InsightService insightService;

    @Test
    void overviewContainsAllInsightKeys() {
        Map<String, Object> overview = insightService.getOverview();
        assertTrue(overview.containsKey("topStoresByOfflinePumps"));
        assertTrue(overview.containsKey("lowTankLevelStores"));
        assertTrue(overview.containsKey("incidentCountsBySeverity"));
        assertTrue(overview.containsKey("hyperCareStores"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void topStoresByOfflinePumps_hasEntries() {
        Map<String, Object> overview = insightService.getOverview();
        List<Map<String, Object>> top = (List<Map<String, Object>>) overview.get("topStoresByOfflinePumps");
        assertFalse(top.isEmpty());
        int prev = Integer.MAX_VALUE;
        for (Map<String, Object> entry : top) {
            int offline = (int) entry.get("offlinePumps");
            assertTrue(offline <= prev);
            prev = offline;
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void lowTankLevelStores_allBelowThreshold() {
        Map<String, Object> overview = insightService.getOverview();
        List<Map<String, Object>> low = (List<Map<String, Object>>) overview.get("lowTankLevelStores");
        for (Map<String, Object> entry : low) {
            double pct = (double) entry.get("levelPercent");
            assertTrue(pct < 20.0);
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void incidentCountsBySeverity_sumsCorrectly() {
        Map<String, Object> overview = insightService.getOverview();
        Map<String, Long> counts = (Map<String, Long>) overview.get("incidentCountsBySeverity");
        long total = counts.values().stream().mapToLong(v -> v).sum();
        assertEquals(8, total);
    }
}
