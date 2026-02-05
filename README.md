# Lead Intake & Qualification System

I built a full-stack Lead Intake & Qualification System with Next.js, TypeScript, and TailwindCSS. This application captures leads, enriches them with company data, scores them based on qualification rules, and displays them in an interactive dashboard.

# Key Design Decisions

#### 1. In-Memory Storage vs Database

**Decision**: I deciced to use in-memory storage using a singleton pattern. Because of the time frame and didnt want to waste to much time when i was already late.

- I used abstactApi for the enrichment service and it has a identical API for future database migration
- I used a singleton pattern to store the leads in memory
- Demonstrates proper data structure design

**Trade-off**: Data is lost on server restart. For production, this would be replaced with PostgreSQL/SQLite + Prisma.

#### 2. Graceful Enrichment Failure

**Decision**: I made sure to add fault tolerance to the whole enrichment process.

**Rationale**: A lead should always be saved, even if external enrichment fails. The business logic is:
1. Accept the lead
2. Attempt enrichment (best-effort)
3. Score based on available data
4. Store everything including any error messages

This ensures no lead is ever lost due to third-party API issues and still graded based on the available data.

#### 3. Mock Enrichment Fallback

**Decision**: When no API key is present, use realistic mock data based on email domain.


#### 4. Type Safety Throughout

**Decision**: Strong TypeScript interfaces shared between frontend and backend.

## 🧠 Lead Scoring Logic

The scoring algorithm assigns points based on lead attributes:

| Criterion | Points | Rationale |
|-----------|--------|-----------|
| Has website | +10 | Shows established business presence |
| Company size 11-50 | +20 | Ideal SMB target segment |
| Company size 51-200 | +15 | Growing mid-market company |
| Company size 201-1000 | +10 | Larger enterprise |
| Country is US/UK/CA | +10 | Target geographic markets |
| Missing enrichment field | -5 (per field) | Data quality penalty |

**Qualification Threshold**: Score ≥ 25 = "Qualified"

### Example Calculations

1. **Lead with website + 11-50 employee company in UK**:
   - Website: +10
   - Company size: +20  
   - Country: +10
   - **Total: 40** Qualified

2. **Lead with only email, no enrichment**:
   - Missing 4 fields: -20
   - **Total: 0** Unqualified

3. **Lead with website, partial enrichment (no country)**:
   - Website: +10
   - Missing 1 field: -5
   - **Total: 5** Unqualified

## 🔌 AbstractAPI Company Enrichment Integration

### How It Works

1. When a lead is submitted, I extract the **domain** from the email (e.g., `user@airbnb.com` → `airbnb.com`)
2. Call AbstractAPI Company Enrichment with the domain
3. Map the response to requires `EnrichmentData` structure:
   ```typescript
   {
     companyName?: string;  // 
     companySize?: string;
     industry?: string;          country?: string;      // country_iso_code
   }```
Without an API key, the system uses intelligent mock data based on email domains.

### THings i can get done later if i was accepted.
With more time, I would add:

1. **Persistent Storage**: SQLite + Prisma for data persistence
2. **Rate Limiting**: Prevent API abuse with request throttling
3. **Authentication**: Protect dashboard with basic auth or JWT
4. **Retry Logic**: Automatic retry for failed enrichment (with exponential backoff)
5. **Pagination**: Handle large lead lists efficiently
6. **Search & Advanced Filters**: Find leads by name, company, score range
7. **Lead Actions**: Edit, delete, mark as contacted
8. **Export**: Download leads as CSV
9. **Real-time Updates**: WebSocket for live dashboard updates
10. **Unit Tests**: Jest tests for scoring logic and validation
