export interface LeadSubmission {
    name: string;
    email: string;
    website?: string;
}

export interface EnrichmentData {
    companyName?: string;
    companySize?: string;
    industry?: string;
    country?: string;
}

export interface Lead extends LeadSubmission {
    id: string;
    enrichment: EnrichmentData | null;
    score: number;
    qualified: boolean;
    createdAt: Date;
    enrichmentError?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

export interface ValidationError {
    field: string;
    message: string;
}
