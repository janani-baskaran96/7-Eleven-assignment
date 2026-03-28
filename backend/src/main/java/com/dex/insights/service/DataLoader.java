package com.dex.insights.service;

import com.dex.insights.model.Incident;
import com.dex.insights.model.Store;
import com.dex.insights.model.Transaction;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class DataLoader {

    private static final Logger log = LoggerFactory.getLogger(DataLoader.class);

    private final ObjectMapper objectMapper;

    private List<Store> stores = Collections.emptyList();
    private List<Transaction> transactions = Collections.emptyList();
    private List<Incident> incidents = Collections.emptyList();

    private Map<String, Store> storeById = Collections.emptyMap();
    private Map<String, List<Transaction>> transactionsByStoreId = Collections.emptyMap();
    private Map<String, List<Incident>> incidentsByStoreId = Collections.emptyMap();

    public DataLoader(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    public void load() throws IOException {
        stores = readJson("data/stores.json", new TypeReference<>() {});
        transactions = readJson("data/transactions.json", new TypeReference<>() {});
        incidents = readJson("data/incidents.json", new TypeReference<>() {});

        storeById = stores.stream()
                .collect(Collectors.toMap(Store::getStoreId, s -> s));
        transactionsByStoreId = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getStoreId));
        incidentsByStoreId = incidents.stream()
                .collect(Collectors.groupingBy(Incident::getStoreId));

        log.info("Loaded {} stores, {} transactions, {} incidents",
                stores.size(), transactions.size(), incidents.size());
    }

    private <T> List<T> readJson(String path, TypeReference<List<T>> typeRef) throws IOException {
        try (InputStream is = new ClassPathResource(path).getInputStream()) {
            return objectMapper.readValue(is, typeRef);
        }
    }

    public List<Store> getStores() { return stores; }
    public List<Transaction> getTransactions() { return transactions; }
    public List<Incident> getIncidents() { return incidents; }

    public Store getStoreById(String id) { return storeById.get(id); }
    public List<Transaction> getTransactionsForStore(String storeId) {
        return transactionsByStoreId.getOrDefault(storeId, Collections.emptyList());
    }
    public List<Incident> getIncidentsForStore(String storeId) {
        return incidentsByStoreId.getOrDefault(storeId, Collections.emptyList());
    }
}
