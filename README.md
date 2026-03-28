# Dex Insights Mini

A full-stack application that ingests synthetic Dex-like operational data and provides store monitoring, operational insights, and a grounded Q&A / RAG-style chat endpoint with citations.

## Prerequisites

| Tool        | Version   |
|-------------|-----------|
| Java (JDK)  | 21        |
| Maven       | 3.9+      |
| Node.js     | 18+ LTS   |
| npm          | 9+       |
| Angular CLI | 18+ (`npm install -g @angular/cli`) |

## Repository Layout

```
/backend   – Java 21 / Spring Boot 3.x REST API (Maven)
/ui        – Angular 18+ single-page application
/data      – Provided JSON dataset (stores, transactions, incidents)
```

## Running the Backend

```bash
cd backend
mvn clean spring-boot:run
# Or use the Maven wrapper (no global Maven install needed):
# mvnw.cmd clean spring-boot:run   (Windows)
```

The API starts at **http://localhost:8080** and exposes:

- `GET  /v1/stores` — list stores (optional query params: `brand`, `status`, `sortBy=offlinePumps`)
- `GET  /v1/stores/{storeId}` — store detail with transactions and incidents
- `GET  /v1/insights/overview` — operational insights dashboard data
- `POST /v1/chat` — grounded Q&A with citations

## Running the UI

```bash
cd ui
npm install
npm start
```

The UI starts at **http://localhost:4200** and proxies `/v1/*` requests to the backend.

## Running Tests

### Backend

```bash
cd backend
mvn clean test
```

### UI

```bash
cd ui
npm test
```

## API Examples

### Chat endpoint

```bash
curl -X POST http://localhost:8080/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "Which stores have the highest offline pumps and what incidents are associated with them?"}'
```

```bash
curl -X POST http://localhost:8080/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "Summarize store 10001 health and recent activity", "storeId": "10001"}'
```

## Design Decisions & Tradeoffs

### In-memory data store
The JSON datasets are small (10 stores, 15 transactions, 8 incidents), so loading them into memory at startup via a `DataLoader` component is the simplest approach. No database is required to run the application. For larger datasets, a database (e.g., PostgreSQL) or search index (e.g., Elasticsearch) would be necessary.

### Keyword-based RAG without LLM
The chat endpoint implements a three-step RAG pipeline:
1. **Retrieval** — tokenize the question, remove stop words, score stores/incidents by keyword matches with domain-aware boosting (e.g., "offline" boosts stores with offline pumps, "tank"/"runout" boosts low-level tanks).
2. **Context Assembly** — collect the top matching stores, their transactions, and incidents into a structured context.
3. **Answer Generation** — template-based generation that recognizes question patterns (offline pumps, tank levels, health summaries) and produces grounded answers directly from retrieved data.

This runs entirely locally with no paid API credentials. An LLM integration could be added behind a configuration flag for higher-quality natural language answers.

### Angular Material UI
Chosen for rapid development of a clean, accessible UI with pre-built components (cards, tables, expansion panels, form fields). The standalone component architecture (Angular 18+) keeps the codebase modular.

### Trade-offs made
- No pagination (dataset is small enough; would add for production).
- No Docker configuration (straightforward to add; omitted to stay within timebox).
- Template-based answers are structured but less conversational than LLM-powered responses.
- Tests cover core service logic and controller integration; more edge-case coverage would be added for production.

## AWS Productionization Notes

### Compute & Deployment
- **Backend**: Containerize with Docker, deploy on **ECS Fargate** or **EKS** behind an **Application Load Balancer**. Use **ECR** for container registry.
- **Frontend**: Build the Angular app (`ng build --configuration production`), host static assets on **S3** behind **CloudFront** CDN.

### Data Layer
- Replace in-memory data with **Amazon RDS** (PostgreSQL) or **DynamoDB** for structured store/transaction/incident data.
- Use **Amazon OpenSearch Service** for full-text search and the RAG retrieval step.

### AI / LLM Integration
- Use **Amazon Bedrock** (Claude, Titan) for the answer generation step, with the retrieval + context assembly still handled by the backend.
- Store embeddings in OpenSearch or **Amazon Kendra** for vector-based retrieval.

### Infrastructure
- **API Gateway** in front of the backend for rate limiting, auth, and API versioning.
- **AWS WAF** on CloudFront and ALB for security.
- **CloudWatch** for logging, metrics, and alarms.
- **Secrets Manager** for API keys and database credentials.
- CI/CD via **CodePipeline** or GitHub Actions deploying to ECS.

## Tools Used

- **Cursor AI (Claude)** — assisted with code scaffolding, component generation, and README writing.
- All code was reviewed and understood by the candidate.
