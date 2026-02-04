// Base lead submission data
export interface LeadSubmission {
    name: string;
    email: string;
    website?: string;
}

// Enrichment data from AnyMail Finder
export interface EnrichmentData {
    companyName?: string;
    companySize?: string;
    industry?: string;
    country?: string;
}

// Complete lead record with enrichment and scoring
export interface Lead extends LeadSubmission {
    id: string;
    enrichment: EnrichmentData | null;
    score: number;
    qualified: boolean;
    createdAt: Date;
    enrichmentError?: string; // Track if enrichment failed
}

// API response types
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

// Validation error structure
export interface ValidationError {
    field: string;
    message: string;
}
