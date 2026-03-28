package com.dex.insights.model;

import java.util.List;

public class StoreDetail {

    private Store store;
    private List<Transaction> transactions;
    private List<Incident> incidents;

    public StoreDetail() {}

    public StoreDetail(Store store, List<Transaction> transactions, List<Incident> incidents) {
        this.store = store;
        this.transactions = transactions;
        this.incidents = incidents;
    }

    public Store getStore() { return store; }
    public void setStore(Store store) { this.store = store; }

    public List<Transaction> getTransactions() { return transactions; }
    public void setTransactions(List<Transaction> transactions) { this.transactions = transactions; }

    public List<Incident> getIncidents() { return incidents; }
    public void setIncidents(List<Incident> incidents) { this.incidents = incidents; }
}
