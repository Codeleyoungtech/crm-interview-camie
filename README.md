# Lead Intake & Qualification System

A full-stack Lead Intake & Qualification System built with Next.js, TypeScript, and TailwindCSS. This application captures leads, enriches them with company data, scores them based on qualification rules, and displays them in an interactive dashboard.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/crm-interview-camie.git
cd crm-interview-camie

# Install dependencies
pnpm install

# (Optional) Set up AbstractAPI key for company enrichment
# Sign up FREE at: https://app.abstractapi.com/users/signup?target=/api/company-enrichment/pricing/select
# Add your API key to .env.local - the app works without it using mock data

# Start the development server
pnpm run dev
```

The application will be available at `http://localhost:3000`

### Available Routes

- `/` - Lead submission form
- `/dashboard` - Lead management dashboard
- `/api/leads` - REST API endpoints (POST/GET)

## 🏗️ Architecture

### Project Structure

```
crm-interview-camie/
├── app/
│   ├── api/leads/route.ts    # API endpoints
│   ├── dashboard/page.tsx    # Dashboard page
│   ├── page.tsx              # Lead form page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
├── lib/
│   ├── types.ts              # TypeScript interfaces
│   ├── storage.ts            # In-memory data store
│   ├── validation.ts         # Input validation
│   ├── enrichment.ts         # AbstractAPI Company Enrichment
│   └── scoring.ts            # Lead scoring algorithm
└── .env.local                # Environment variables
```

### Key Design Decisions

#### 1. In-Memory Storage vs Database

**Decision**: In-memory storage using a singleton pattern.

**Rationale**: Given the 4-6 hour timeframe, I prioritized implementing the full feature set (validation, enrichment, scoring, dashboard) over database complexity. The in-memory store:
- Provides identical API for future database migration
- Allows rapid development and testing
- Demonstrates proper data structure design

**Trade-off**: Data is lost on server restart. For production, this would be replaced with PostgreSQL/SQLite + Prisma.

#### 2. Graceful Enrichment Failure

**Decision**: The enrichment service never throws exceptions - it returns `null` data on failure.

**Rationale**: A lead should always be saved, even if external enrichment fails. The business logic is:
1. Accept the lead
2. Attempt enrichment (best-effort)
3. Score based on available data
4. Store everything including any error messages

This ensures no lead is ever lost due to third-party API issues.

#### 3. Mock Enrichment Fallback

**Decision**: When no API key is present, use realistic mock data based on email domain.

**Rationale**: This allows:
- Full testing without API key setup
- Demonstration of the complete flow
- Clear separation between API integration and business logic

#### 4. Type Safety Throughout

**Decision**: Strong TypeScript interfaces shared between frontend and backend.

**Rationale**: The `Lead`, `EnrichmentData`, and `ApiResponse<T>` interfaces are used across:
- API route handlers
- Frontend components
- Validation functions
- Storage layer

This eliminates runtime type errors and serves as living documentation.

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
   - **Total: 40** ✅ Qualified

2. **Lead with only email, no enrichment**:
   - Missing 4 fields: -20
   - **Total: 0** ❌ Unqualified

3. **Lead with website, partial enrichment (no country)**:
   - Website: +10
   - Missing 1 field: -5
   - **Total: 5** ❌ Unqualified

## 🔌 AbstractAPI Company Enrichment Integration

### How It Works

1. When a lead is submitted, we extract the **domain** from the email (e.g., `user@airbnb.com` → `airbnb.com`)
2. Call AbstractAPI Company Enrichment with the domain
3. Map the response to our `EnrichmentData` structure:
   ```typescript
   {
     companyName?: string;  // company_name
     companySize?: string;  // employee_range
     industry?: string;     // industry
     country?: string;      // country_iso_code
   }
   ```
4. If the API fails (timeout, rate limit, error), we:
   - Log the error
   - Store the error message on the lead record
   - Continue with scoring using `null` enrichment

### Configuration

1. Sign up for a FREE API key (100 requests/month): https://app.abstractapi.com/users/signup?target=/api/company-enrichment/pricing/select

2. Add your API key to `.env.local`:

```bash
ABSTRACTAPI_KEY=your_api_key_here
```

Without an API key, the system uses intelligent mock data based on email domains.

### API Response Mapping

```typescript
// AbstractAPI Company Enrichment response
{
  "company_name": "Airbnb",
  "employee_range": "5K-10K",
  "industry": "Travel Services",
  "country": "United States",
  "country_iso_code": "US",
  // ... many more fields available
}
```

## ✅ Features Implemented

### Backend
- [x] `POST /api/leads` - Create lead with validation
- [x] `GET /api/leads` - Retrieve all leads (sorted by score)
- [x] Email format validation
- [x] Duplicate email rejection (409 Conflict)
- [x] Async enrichment with timeout (5 seconds)
- [x] Graceful enrichment failure handling
- [x] Configurable scoring algorithm

### Frontend
- [x] Lead submission form with validation
- [x] Loading state during submission
- [x] Error messages (validation, duplicates, network)
- [x] Success feedback with form reset
- [x] Dashboard with all leads displayed
- [x] Lead table with enrichment data
- [x] Score display with qualification badge
- [x] Filter toggle (All / Qualified Only)
- [x] Sorting by score (highest first)

## 🔮 Future Improvements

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

## 🧪 Testing

### Manual API Testing

```bash
# Create a valid lead
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","website":"https://example.com"}'

# Create lead without website
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Smith","email":"jane@test.com"}'

# Test duplicate rejection
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"John Again","email":"john@example.com"}'
# Returns: 409 Conflict

# Test invalid email
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"invalid-email"}'
# Returns: 400 Bad Request

# Get all leads
curl http://localhost:3000/api/leads
```

## 📝 API Reference

### POST /api/leads

Create a new lead.

**Request Body:**
```json
{
  "name": "string (required)",
  "email": "string (required, valid email)",
  "website": "string (optional, valid URL)"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "website": "https://example.com",
    "enrichment": {
      "companyName": "Example Corp",
      "companySize": "11-50",
      "industry": "Technology",
      "country": "US"
    },
    "score": 40,
    "qualified": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input (missing fields, bad email format)
- `409 Conflict` - Email already exists
- `500 Internal Server Error` - Server error

### GET /api/leads

Retrieve all leads, sorted by score (highest first).

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    { /* Lead object */ },
    { /* Lead object */ }
  ]
}
```

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: TailwindCSS
- **UUID Generation**: uuid package
- **Package Manager**: pnpm

## 📄 License

MIT
