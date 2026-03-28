package com.dex.insights.service;

import com.dex.insights.model.ChatRequest;
import com.dex.insights.model.ChatResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ChatServiceTest {

    @Autowired
    private ChatService chatService;

    @Test
    void offlinePumpsQuestion_returnsCitations() {
        ChatRequest request = new ChatRequest(
                "Which stores have the highest offline pumps and what incidents are associated with them?", null);
        ChatResponse response = chatService.answer(request);

        assertNotNull(response.getAnswer());
        assertFalse(response.getAnswer().isBlank());
        assertFalse(response.getCitations().isEmpty());
        assertNotNull(response.getRetrievedContextSummary());
    }

    @Test
    void storeScopedQuestion_scopesToStore() {
        ChatRequest request = new ChatRequest("Summarize store 10001 health and recent activity", "10001");
        ChatResponse response = chatService.answer(request);

        assertNotNull(response.getAnswer());
        assertTrue(response.getAnswer().contains("10001"));
        assertTrue(response.getCitations().stream().allMatch(c -> c.getStoreId().equals("10001")));
    }

    @Test
    void lowTankQuestion_returnsTankData() {
        ChatRequest request = new ChatRequest("Any stores with low tank levels that look like runout risk?", null);
        ChatResponse response = chatService.answer(request);

        assertNotNull(response.getAnswer());
        assertFalse(response.getCitations().isEmpty());
    }

    @Test
    void emptyQuestion_returnsHelpfulMessage() {
        ChatRequest request = new ChatRequest("", null);
        ChatResponse response = chatService.answer(request);

        assertEquals("Please provide a question.", response.getAnswer());
    }

    @Test
    void keywordExtraction_removesStopWords() {
        var keywords = chatService.extractKeywords("Which stores have the highest offline pumps?");
        assertFalse(keywords.contains("which"));
        assertFalse(keywords.contains("the"));
        assertTrue(keywords.contains("stores"));
        assertTrue(keywords.contains("offline"));
        assertTrue(keywords.contains("pumps"));
    }
}
