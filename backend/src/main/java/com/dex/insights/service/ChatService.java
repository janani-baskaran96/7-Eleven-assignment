package com.dex.insights.service;

import com.dex.insights.model.*;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ChatService {

    private static final Set<String> STOP_WORDS = Set.of(
            "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
            "have", "has", "had", "do", "does", "did", "will", "would", "could",
            "should", "may", "might", "shall", "can", "need", "dare", "ought",
            "and", "but", "or", "nor", "not", "so", "yet", "both", "either",
            "neither", "each", "every", "all", "any", "few", "more", "most",
            "other", "some", "such", "no", "only", "own", "same", "than",
            "too", "very", "just", "because", "as", "until", "while", "of",
            "at", "by", "for", "with", "about", "against", "between", "through",
            "during", "before", "after", "above", "below", "to", "from", "up",
            "down", "in", "out", "on", "off", "over", "under", "again",
            "further", "then", "once", "here", "there", "when", "where", "why",
            "how", "what", "which", "who", "whom", "this", "that", "these",
            "those", "i", "me", "my", "myself", "we", "our", "ours", "you",
            "your", "he", "him", "his", "she", "her", "it", "its", "they",
            "them", "their", "look", "like", "get", "give", "go", "know"
    );

    private final DataLoader dataLoader;

    public ChatService(DataLoader dataLoader) {
        this.dataLoader = dataLoader;
    }

    public ChatResponse answer(ChatRequest request) {
        String question = request.getQuestion();
        if (question == null || question.isBlank()) {
            return new ChatResponse("Please provide a question.", List.of(), "");
        }

        Set<String> keywords = extractKeywords(question);
        String scopedStoreId = request.getStoreId();

        List<ScoredStore> scoredStores = retrieveStores(keywords, scopedStoreId);
        List<ScoredIncident> scoredIncidents = retrieveIncidents(keywords, scopedStoreId);

        List<Store> relevantStores = scoredStores.stream().map(s -> s.store).toList();
        List<Incident> relevantIncidents = scoredIncidents.stream().map(s -> s.incident).toList();

        Set<String> relevantStoreIds = new LinkedHashSet<>();
        relevantStores.forEach(s -> relevantStoreIds.add(s.getStoreId()));
        relevantIncidents.forEach(i -> relevantStoreIds.add(i.getStoreId()));

        if (scopedStoreId != null && !scopedStoreId.isBlank()) {
            relevantStoreIds.add(scopedStoreId);
            if (relevantStores.stream().noneMatch(s -> s.getStoreId().equals(scopedStoreId))) {
                Store scoped = dataLoader.getStoreById(scopedStoreId);
                if (scoped != null) {
                    relevantStores = new ArrayList<>(relevantStores);
                    relevantStores.addFirst(scoped);
                }
            }
        }

        List<Transaction> relevantTransactions = new ArrayList<>();
        for (String sid : relevantStoreIds) {
            relevantTransactions.addAll(dataLoader.getTransactionsForStore(sid));
        }
        for (String sid : relevantStoreIds) {
            List<Incident> storeIncidents = dataLoader.getIncidentsForStore(sid);
            for (Incident inc : storeIncidents) {
                if (relevantIncidents.stream().noneMatch(i -> i.getIncidentId().equals(inc.getIncidentId()))) {
                    relevantIncidents = new ArrayList<>(relevantIncidents);
                    relevantIncidents.add(inc);
                }
            }
        }

        List<Citation> citations = buildCitations(relevantStores, relevantTransactions, relevantIncidents);
        String contextSummary = buildContextSummary(relevantStores, relevantTransactions, relevantIncidents);
        String answer = generateAnswer(question, keywords, relevantStores, relevantTransactions, relevantIncidents);

        return new ChatResponse(answer, citations, contextSummary);
    }

    Set<String> extractKeywords(String question) {
        return Arrays.stream(question.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").split("\\s+"))
                .filter(w -> !w.isBlank() && w.length() > 1 && !STOP_WORDS.contains(w))
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }

    private List<ScoredStore> retrieveStores(Set<String> keywords, String scopedStoreId) {
        return dataLoader.getStores().stream()
                .filter(s -> scopedStoreId == null || scopedStoreId.isBlank() || s.getStoreId().equals(scopedStoreId))
                .map(s -> new ScoredStore(s, scoreStore(s, keywords)))
                .filter(ss -> ss.score > 0)
                .sorted(Comparator.comparingInt(ScoredStore::score).reversed())
                .limit(5)
                .toList();
    }

    private List<ScoredIncident> retrieveIncidents(Set<String> keywords, String scopedStoreId) {
        return dataLoader.getIncidents().stream()
                .filter(i -> scopedStoreId == null || scopedStoreId.isBlank() || i.getStoreId().equals(scopedStoreId))
                .map(i -> new ScoredIncident(i, scoreIncident(i, keywords)))
                .filter(si -> si.score > 0)
                .sorted(Comparator.comparingInt(ScoredIncident::score).reversed())
                .limit(10)
                .toList();
    }

    private int scoreStore(Store store, Set<String> keywords) {
        int score = 0;
        String blob = (store.getStoreId() + " " + store.getBrand() + " " + store.getStatus()
                + " " + store.getStoreAddress().getCity() + " " + store.getStoreAddress().getState())
                .toLowerCase();

        for (String kw : keywords) {
            if (blob.contains(kw)) score += 2;
        }

        if (keywords.contains("offline") || keywords.contains("pump") || keywords.contains("pumps")) {
            if (store.getOfflinePumps() > 0) score += 3;
        }
        if (keywords.contains("tank") || keywords.contains("level") || keywords.contains("runout") || keywords.contains("low")) {
            if (store.getTanks() != null) {
                for (Tank t : store.getTanks()) {
                    if (t.getLevelPercent() < 20) score += 3;
                    else if (t.getLevelPercent() < 50) score += 1;
                }
            }
        }
        if (keywords.contains("degraded") && "DEGRADED".equalsIgnoreCase(store.getStatus())) score += 3;
        if (keywords.contains("hypercare") && store.isHyperCare()) score += 3;
        if (keywords.contains("anomaly") || keywords.contains("anomalies")) {
            if (store.getAnomalyCount() > 0) score += 2;
        }
        return score;
    }

    private int scoreIncident(Incident incident, Set<String> keywords) {
        int score = 0;
        String blob = (incident.getDescription() + " " + incident.getCategory()
                + " " + incident.getSeverity() + " " + incident.getStatus()).toLowerCase();

        for (String kw : keywords) {
            if (blob.contains(kw)) score += 2;
        }

        if (keywords.contains("high") && "HIGH".equalsIgnoreCase(incident.getSeverity())) score += 2;
        if (keywords.contains("incident") || keywords.contains("incidents")) score += 1;
        return score;
    }

    private List<Citation> buildCitations(List<Store> stores, List<Transaction> transactions, List<Incident> incidents) {
        List<Citation> citations = new ArrayList<>();
        for (Store s : stores) {
            citations.add(new Citation(s.getStoreId(), "STORE", s.getStoreId(), s.getLastUpdatedTime()));
        }
        for (Transaction t : transactions) {
            citations.add(new Citation(t.getStoreId(), "TRANSACTION", t.getTransactionId(), t.getTransactionStartTime()));
        }
        for (Incident i : incidents) {
            citations.add(new Citation(i.getStoreId(), "INCIDENT", i.getIncidentId(), i.getTimestamp()));
        }
        return citations;
    }

    private String buildContextSummary(List<Store> stores, List<Transaction> transactions, List<Incident> incidents) {
        StringBuilder sb = new StringBuilder();
        sb.append("Retrieved ").append(stores.size()).append(" store(s), ")
          .append(transactions.size()).append(" transaction(s), ")
          .append(incidents.size()).append(" incident(s). ");

        if (!stores.isEmpty()) {
            sb.append("Stores: ");
            sb.append(stores.stream()
                    .map(s -> s.getStoreId() + " (" + s.getBrand() + ", " + s.getStoreAddress().getCity() + ")")
                    .collect(Collectors.joining(", ")));
            sb.append(". ");
        }
        return sb.toString();
    }

    private String generateAnswer(String question, Set<String> keywords, List<Store> stores,
                                  List<Transaction> transactions, List<Incident> incidents) {
        if (stores.isEmpty() && incidents.isEmpty()) {
            return "I could not find relevant data matching your question. Try asking about specific stores, offline pumps, tank levels, or incidents.";
        }

        StringBuilder answer = new StringBuilder();
        String questionLower = question.toLowerCase();

        boolean asksOffline = keywords.contains("offline") || keywords.contains("pump") || keywords.contains("pumps");
        boolean asksTank = keywords.contains("tank") || keywords.contains("level") || keywords.contains("runout") || keywords.contains("low");
        boolean asksSummary = keywords.contains("health") || keywords.contains("summary") || keywords.contains("summarize");
        boolean asksIncidents = keywords.contains("incident") || keywords.contains("incidents");

        if (asksSummary || (!asksOffline && !asksTank && !asksIncidents)) {
            generateStoreSummaries(answer, stores, transactions, incidents);
        }

        if (asksOffline) {
            generateOfflinePumpAnalysis(answer, stores, incidents);
        }

        if (asksTank) {
            generateTankAnalysis(answer, stores);
        }

        if (asksIncidents && !asksSummary && !asksOffline) {
            generateIncidentAnalysis(answer, incidents, stores);
        }

        return answer.toString().trim();
    }

    private void generateStoreSummaries(StringBuilder answer, List<Store> stores,
                                        List<Transaction> transactions, List<Incident> incidents) {
        for (Store s : stores) {
            answer.append("Store ").append(s.getStoreId())
                  .append(" (").append(s.getBrand()).append(", ")
                  .append(s.getStoreAddress().getCity()).append(", ")
                  .append(s.getStoreAddress().getState()).append("): ");
            answer.append("Status is ").append(s.getStatus()).append(". ");
            answer.append(s.getActivePumps()).append("/").append(s.getTotalPumps()).append(" pumps active");
            if (s.getOfflinePumps() > 0) {
                answer.append(" (").append(s.getOfflinePumps()).append(" offline)");
            }
            answer.append(". ");

            if (s.isHyperCare()) {
                answer.append("This store is under HyperCare with ").append(s.getAnomalyCount()).append(" anomalies. ");
            }

            if (s.getTanks() != null && !s.getTanks().isEmpty()) {
                for (Tank t : s.getTanks()) {
                    answer.append(t.getGradeName()).append(" tank at ")
                          .append(String.format("%.1f%%", t.getLevelPercent()))
                          .append(" (").append(t.getLevelGallons()).append("/")
                          .append(t.getCapacityGallons()).append(" gal). ");
                }
            }

            List<Transaction> storeTx = transactions.stream()
                    .filter(t -> t.getStoreId().equals(s.getStoreId())).toList();
            if (!storeTx.isEmpty()) {
                answer.append("Recent transactions: ").append(storeTx.size()).append(" recorded, totaling $");
                double total = storeTx.stream()
                        .mapToDouble(t -> Double.parseDouble(t.getTransactionAmnt())).sum();
                answer.append(String.format("%.2f", total)).append(". ");
            }

            List<Incident> storeInc = incidents.stream()
                    .filter(i -> i.getStoreId().equals(s.getStoreId())).toList();
            if (!storeInc.isEmpty()) {
                answer.append("Incidents: ");
                for (Incident inc : storeInc) {
                    answer.append("[").append(inc.getSeverity()).append("/")
                          .append(inc.getCategory()).append("] ")
                          .append(inc.getDescription()).append(" (")
                          .append(inc.getStatus()).append("). ");
                }
            }
            answer.append("\n\n");
        }
    }

    private void generateOfflinePumpAnalysis(StringBuilder answer, List<Store> stores, List<Incident> incidents) {
        List<Store> offlineStores = stores.stream()
                .filter(s -> s.getOfflinePumps() > 0)
                .sorted(Comparator.comparingInt(Store::getOfflinePumps).reversed())
                .toList();

        if (offlineStores.isEmpty()) {
            answer.append("None of the matched stores currently have offline pumps. ");
            return;
        }

        answer.append("Stores with offline pumps (sorted by count):\n");
        for (Store s : offlineStores) {
            answer.append("- Store ").append(s.getStoreId())
                  .append(" (").append(s.getBrand()).append(", ")
                  .append(s.getStoreAddress().getCity()).append("): ")
                  .append(s.getOfflinePumps()).append(" of ").append(s.getTotalPumps())
                  .append(" pumps offline, status ").append(s.getStatus()).append(". ");

            List<Incident> storeInc = incidents.stream()
                    .filter(i -> i.getStoreId().equals(s.getStoreId())).toList();
            if (!storeInc.isEmpty()) {
                answer.append("Associated incidents: ");
                for (Incident inc : storeInc) {
                    answer.append("[").append(inc.getSeverity()).append("/")
                          .append(inc.getCategory()).append("] ")
                          .append(inc.getDescription()).append(" ");
                }
            }
            answer.append("\n");
        }
    }

    private void generateTankAnalysis(StringBuilder answer, List<Store> stores) {
        answer.append("Tank level analysis:\n");
        boolean found = false;
        for (Store s : stores) {
            if (s.getTanks() == null) continue;
            for (Tank t : s.getTanks()) {
                if (t.getLevelPercent() < 50) {
                    found = true;
                    String risk = t.getLevelPercent() < 20 ? "HIGH RISK" : "Monitor";
                    answer.append("- Store ").append(s.getStoreId())
                          .append(" (").append(s.getBrand()).append(", ")
                          .append(s.getStoreAddress().getCity()).append("): ")
                          .append(t.getGradeName()).append(" tank at ")
                          .append(String.format("%.1f%%", t.getLevelPercent()))
                          .append(" (").append(t.getLevelGallons()).append("/")
                          .append(t.getCapacityGallons()).append(" gal) — ")
                          .append(risk).append("\n");
                }
            }
        }
        if (!found) {
            answer.append("All matched stores have tank levels above 50%.\n");
        }
    }

    private void generateIncidentAnalysis(StringBuilder answer, List<Incident> incidents, List<Store> stores) {
        if (incidents.isEmpty()) {
            answer.append("No incidents found for the matched context. ");
            return;
        }
        answer.append("Incidents found:\n");
        for (Incident inc : incidents) {
            Store s = stores.stream().filter(st -> st.getStoreId().equals(inc.getStoreId())).findFirst().orElse(null);
            String storeName = s != null ? s.getStoreId() + " (" + s.getBrand() + ", " + s.getStoreAddress().getCity() + ")" : inc.getStoreId();
            answer.append("- [").append(inc.getSeverity()).append("] Store ").append(storeName)
                  .append(": ").append(inc.getDescription())
                  .append(" (").append(inc.getCategory()).append(", ").append(inc.getStatus()).append(")\n");
        }
    }

    private record ScoredStore(Store store, int score) {}
    private record ScoredIncident(Incident incident, int score) {}
}
