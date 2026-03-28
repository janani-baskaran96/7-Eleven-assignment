package com.dex.insights.model;

public class ChatRequest {

    private String question;
    private String storeId;

    public ChatRequest() {}

    public ChatRequest(String question, String storeId) {
        this.question = question;
        this.storeId = storeId;
    }

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public String getStoreId() { return storeId; }
    public void setStoreId(String storeId) { this.storeId = storeId; }
}
