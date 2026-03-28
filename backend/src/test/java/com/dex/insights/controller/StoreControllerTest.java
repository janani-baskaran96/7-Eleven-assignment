package com.dex.insights.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class StoreControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void getStores_returnsOk() throws Exception {
        mockMvc.perform(get("/v1/stores"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(10));
    }

    @Test
    void getStores_filterByBrand() throws Exception {
        mockMvc.perform(get("/v1/stores").param("brand", "Speedway"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].brand").value("Speedway"));
    }

    @Test
    void getStoreDetail_returnsOk() throws Exception {
        mockMvc.perform(get("/v1/stores/10001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.store.storeId").value("10001"));
    }

    @Test
    void getStoreDetail_notFound() throws Exception {
        mockMvc.perform(get("/v1/stores/99999"))
                .andExpect(status().isNotFound());
    }
}
