package com.dex.insights.model;

public class Citation {

    private String storeId;
    private String recordType;
    private String recordId;
    private String timestamp;

    public Citation() {}

    public Citation(String storeId, String recordType, String recordId, String timestamp) {
        this.storeId = storeId;
        this.recordType = recordType;
        this.recordId = recordId;
        this.timestamp = timestamp;
    }

    public String getStoreId() { return storeId; }
    public void setStoreId(String storeId) { this.storeId = storeId; }

    public String getRecordType() { return recordType; }
    public void setRecordType(String recordType) { this.recordType = recordType; }

    public String getRecordId() { return recordId; }
    public void setRecordId(String recordId) { this.recordId = recordId; }

    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
}
