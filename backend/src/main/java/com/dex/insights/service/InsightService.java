package com.dex.insights.service;

import com.dex.insights.model.Incident;
import com.dex.insights.model.Store;
import com.dex.insights.model.Tank;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class InsightService {

    private final DataLoader dataLoader;

    public InsightService(DataLoader dataLoader) {
        this.dataLoader = dataLoader;
    }

    public Map<String, Object> getOverview() {
        Map<String, Object> overview = new LinkedHashMap<>();
        overview.put("topStoresByOfflinePumps", topStoresByOfflinePumps());
        overview.put("lowTankLevelStores", lowTankLevelStores());
        overview.put("incidentCountsBySeverity", incidentCountsBySeverity());
        overview.put("hyperCareStores", hyperCareStores());
        return overview;
    }

    List<Map<String, Object>> topStoresByOfflinePumps() {
        return dataLoader.getStores().stream()
                .filter(s -> s.getOfflinePumps() > 0)
                .sorted(Comparator.comparingInt(Store::getOfflinePumps).reversed())
                .map(s -> {
                    Map<String, Object> entry = new LinkedHashMap<>();
                    entry.put("storeId", s.getStoreId());
                    entry.put("brand", s.getBrand());
                    entry.put("city", s.getStoreAddress().getCity());
                    entry.put("state", s.getStoreAddress().getState());
                    entry.put("offlinePumps", s.getOfflinePumps());
                    entry.put("totalPumps", s.getTotalPumps());
                    entry.put("status", s.getStatus());
                    return entry;
                })
                .toList();
    }

    List<Map<String, Object>> lowTankLevelStores() {
        double threshold = 20.0;
        List<Map<String, Object>> results = new ArrayList<>();

        for (Store store : dataLoader.getStores()) {
            if (store.getTanks() == null) continue;
            for (Tank tank : store.getTanks()) {
                if (tank.getLevelPercent() < threshold) {
                    Map<String, Object> entry = new LinkedHashMap<>();
                    entry.put("storeId", store.getStoreId());
                    entry.put("brand", store.getBrand());
                    entry.put("city", store.getStoreAddress().getCity());
                    entry.put("gradeName", tank.getGradeName());
                    entry.put("levelGallons", tank.getLevelGallons());
                    entry.put("capacityGallons", tank.getCapacityGallons());
                    entry.put("levelPercent", Math.round(tank.getLevelPercent() * 10.0) / 10.0);
                    results.add(entry);
                }
            }
        }
        results.sort(Comparator.comparingDouble(m -> (double) m.get("levelPercent")));
        return results;
    }

    Map<String, Long> incidentCountsBySeverity() {
        return dataLoader.getIncidents().stream()
                .collect(Collectors.groupingBy(Incident::getSeverity, Collectors.counting()));
    }

    List<Map<String, Object>> hyperCareStores() {
        return dataLoader.getStores().stream()
                .filter(Store::isHyperCare)
                .map(s -> {
                    Map<String, Object> entry = new LinkedHashMap<>();
                    entry.put("storeId", s.getStoreId());
                    entry.put("brand", s.getBrand());
                    entry.put("city", s.getStoreAddress().getCity());
                    entry.put("status", s.getStatus());
                    entry.put("anomalyCount", s.getAnomalyCount());
                    entry.put("offlinePumps", s.getOfflinePumps());
                    int incidentCount = dataLoader.getIncidentsForStore(s.getStoreId()).size();
                    entry.put("incidentCount", incidentCount);
                    return entry;
                })
                .toList();
    }
}
