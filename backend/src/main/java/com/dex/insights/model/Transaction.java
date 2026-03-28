package com.dex.insights.model;

public class Transaction {

    private String transactionId;
    private String storeId;
    private String gradeName;
    private String transactionAmnt;
    private String volume;
    private int dispenserId;
    private String transactionStartTime;
    private String transactionEndTime;

    public Transaction() {}

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public String getStoreId() { return storeId; }
    public void setStoreId(String storeId) { this.storeId = storeId; }

    public String getGradeName() { return gradeName; }
    public void setGradeName(String gradeName) { this.gradeName = gradeName; }

    public String getTransactionAmnt() { return transactionAmnt; }
    public void setTransactionAmnt(String transactionAmnt) { this.transactionAmnt = transactionAmnt; }

    public String getVolume() { return volume; }
    public void setVolume(String volume) { this.volume = volume; }

    public int getDispenserId() { return dispenserId; }
    public void setDispenserId(int dispenserId) { this.dispenserId = dispenserId; }

    public String getTransactionStartTime() { return transactionStartTime; }
    public void setTransactionStartTime(String transactionStartTime) { this.transactionStartTime = transactionStartTime; }

    public String getTransactionEndTime() { return transactionEndTime; }
    public void setTransactionEndTime(String transactionEndTime) { this.transactionEndTime = transactionEndTime; }
}
