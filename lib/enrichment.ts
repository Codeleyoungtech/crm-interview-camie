import { EnrichmentData } from './types';

// AbstractAPI Company Enrichment - FREE tier with 100 requests/month
// https://docs.abstractapi.com/api/company-enrichment
const ABSTRACTAPI_KEY = process.env.ABSTRACTAPI_KEY;
const ABSTRACTAPI_URL = 'https://companyenrichment.abstractapi.com/v2/';
const TIMEOUT_MS = 5000; // 5 second timeout

/**
 * Enrich lead data using AbstractAPI Company Enrichment
 * Falls back to mock data if API key is not available
 * Never throws errors - returns null data on failure
 */
export async function enrichLead(email: string): Promise<{
    data: EnrichmentData | null;
    error?: string;
}> {
    // Extract domain from email
    const domain = email.split('@')[1];

    if (!domain) {
        return { data: null, error: 'Invalid email format' };
    }

    // If no API key, use mock data in development
    if (!ABSTRACTAPI_KEY) {
        console.warn('No ABSTRACTAPI_KEY found, using mock enrichment');
        return { data: getMockEnrichment(email) };
    }

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

        const url = `${ABSTRACTAPI_URL}?api_key=${ABSTRACTAPI_KEY}&domain=${encodeURIComponent(domain)}`;

        const response = await fetch(url, {
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`API returned ${response.status}`);
        }

        const result = await response.json();

        // Handle case where no data is found for domain
        if (!result || !result.company_name) {
            return {
                data: null,
                error: 'No company data found for this domain'
            };
        }

        // Map AbstractAPI response to our EnrichmentData structure
        // AbstractAPI returns: company_name, employee_range, industry, country, etc.
        const enrichmentData: EnrichmentData = {
            companyName: result.company_name,
            companySize: result.employee_range || result.employee_count?.toString(),
            industry: result.industry,
            country: result.country_iso_code || result.country,
        };

        return { data: enrichmentData };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('Enrichment failed:', errorMessage);

        // Return null data but don't throw - lead should still be saved
        return { data: null, error: errorMessage };
    }
}

/**
 * Mock enrichment for development/testing
 * Simulates realistic company data based on email domain
 */
function getMockEnrichment(email: string): EnrichmentData {
    const domain = email.split('@')[1];
    const mockData: Record<string, EnrichmentData> = {
        'google.com': {
            companyName: 'Google',
            companySize: '10000+',
            industry: 'Technology',
            country: 'US',
        },
        'microsoft.com': {
            companyName: 'Microsoft',
            companySize: '10000+',
            industry: 'Technology',
            country: 'US',
        },
        'startup.io': {
            companyName: 'Startup Inc',
            companySize: '11-50',
            industry: 'SaaS',
            country: 'UK',
        },
        'techcorp.com': {
            companyName: 'TechCorp',
            companySize: '51-200',
            industry: 'Software',
            country: 'CA',
        },
        'airbnb.com': {
            companyName: 'Airbnb',
            companySize: '5K-10K',
            industry: 'Travel Services',
            country: 'US',
        },
    };

    return (
        mockData[domain] || {
            companyName: 'Unknown Company',
            companySize: '1-10',
            industry: 'Other',
            country: 'Unknown',
        }
    );
}
