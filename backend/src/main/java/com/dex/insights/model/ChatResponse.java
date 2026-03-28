package com.dex.insights.model;

import java.util.List;

public class ChatResponse {

    private String answer;
    private List<Citation> citations;
    private String retrievedContextSummary;

    public ChatResponse() {}

    public ChatResponse(String answer, List<Citation> citations, String retrievedContextSummary) {
        this.answer = answer;
        this.citations = citations;
        this.retrievedContextSummary = retrievedContextSummary;
    }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }

    public List<Citation> getCitations() { return citations; }
    public void setCitations(List<Citation> citations) { this.citations = citations; }

    public String getRetrievedContextSummary() { return retrievedContextSummary; }
    public void setRetrievedContextSummary(String retrievedContextSummary) { this.retrievedContextSummary = retrievedContextSummary; }
}
