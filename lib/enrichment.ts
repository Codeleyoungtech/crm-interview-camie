import { EnrichmentData } from './types';

const ABSTRACTAPI_KEY = process.env.ABSTRACTAPI_KEY;
const ABSTRACTAPI_URL = 'https://companyenrichment.abstractapi.com/v2/';
const TIMEOUT_MS = 5000;

export async function enrichLead(email: string): Promise<{
    data: EnrichmentData | null;
    error?: string;
}> {
    const domain = email.split('@')[1];

    if (!domain) {
        return { data: null, error: 'Invalid email format' };
    }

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

        if (!result || !result.company_name) {
            return {
                data: null,
                error: 'No company data found for this domain'
            };
        }

        const enrichmentData: EnrichmentData = {
            companyName: result.company_name,
            companySize: result.employee_range || result.employee_count?.toString(),
            industry: result.industry,
            country: result.country_iso_code || result.country,
        };

        if (!enrichmentData.companyName) {
            console.warn('API returned empty data, falling back to mock');
            return { data: getMockEnrichment(email) };
        }

        return { data: enrichmentData };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('Enrichment failed, falling back to mock:', errorMessage);

        return {
            data: getMockEnrichment(email),
            error: `API failed (${errorMessage}), using mock data`
        };
    }
}


function getMockEnrichment(email: string): EnrichmentData {
    const domain = email.split('@')[1];

    const mockData: Record<string, EnrichmentData> = {
        'google.com': { companyName: 'Google', companySize: '10000+', industry: 'Technology', country: 'US' },
        'microsoft.com': { companyName: 'Microsoft', companySize: '10000+', industry: 'Technology', country: 'US' },
        'startup.io': { companyName: 'Startup Inc', companySize: '11-50', industry: 'SaaS', country: 'UK' },
        'techcorp.com': { companyName: 'TechCorp', companySize: '51-200', industry: 'Software', country: 'CA' },
        'airbnb.com': { companyName: 'Airbnb', companySize: '5K-10K', industry: 'Travel Services', country: 'US' },
        'shopify.com': { companyName: 'Shopify', companySize: '10000+', industry: 'E-commerce', country: 'CA' },
    };

    if (mockData[domain]) {
        return mockData[domain];
    }

    const companyName = domain.split('.')[0]
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

    return {
        companyName: companyName,
        companySize: '11-50',
        industry: 'Technology',
        country: 'US',
    };
}
