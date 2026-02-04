import { EnrichmentData } from './types';

// Scoring rules (can be adjusted)
const SCORING_RULES = {
    HAS_WEBSITE: 10,
    COMPANY_SIZE_SMALL: 20,    // 11-50

    COMPANY_SIZE_MEDIUM: 15,   // 51-200
    COMPANY_SIZE_LARGE: 10,    // 201-1000
    COMPANY_SIZE_XLARGE: 5,    // 1000+
    TARGET_COUNTRY: 10,        // US, UK, CA
    MISSING_ENRICHMENT: -5,
    QUALIFICATION_THRESHOLD: 25, // Score needed to be "qualified"
};

// Target countries - include various formats
const TARGET_COUNTRIES = [
    'US', 'UK', 'CA', 'USA', 'GBR', 'CAN',
    'UNITED STATES', 'UNITED KINGDOM', 'CANADA'
];

/**
 * Parse employee count from various formats
 * AbstractAPI returns: "5K-10K", "501-1K", "11-50", "10000+", etc.
 * @param size - Employee range string
 * @returns Estimated employee count or null
 */
function parseEmployeeCount(size: string | undefined): number | null {
    if (!size) return null;

    const normalized = size.toLowerCase().replace(/,/g, '');

    // Handle "10000+" or "5000+" format
    if (normalized.includes('+')) {
        const num = parseInt(normalized.replace(/[^0-9]/g, ''));
        return isNaN(num) ? null : num;
    }

    // Handle "5K-10K" or "1K-5K" format
    if (normalized.includes('k')) {
        const parts = normalized.split('-');
        if (parts[0]) {
            const num = parseFloat(parts[0].replace('k', '')) * 1000;
            return isNaN(num) ? null : num;
        }
    }

    // Handle "11-50" or "51-200" format
    const parts = normalized.split('-');
    if (parts[0]) {
        const num = parseInt(parts[0].replace(/[^0-9]/g, ''));
        return isNaN(num) ? null : num;
    }

    return null;
}

/**
 * Calculate lead score based on available data
 * @param website - Optional website URL
 * @param enrichment - Enrichment data from third-party API
 * @returns Calculated score (minimum 0)
 */
export function calculateLeadScore(
    website: string | undefined,
    enrichment: EnrichmentData | null
): number {
    let score = 0;

    // Has website
    if (website && website.length > 0) {
        score += SCORING_RULES.HAS_WEBSITE;
    }

    // Enrichment-based scoring
    if (enrichment) {
        // Company size scoring - use parsed employee count
        const employeeCount = parseEmployeeCount(enrichment.companySize);

        if (employeeCount !== null) {
            if (employeeCount >= 11 && employeeCount <= 50) {
                score += SCORING_RULES.COMPANY_SIZE_SMALL;
            } else if (employeeCount >= 51 && employeeCount <= 200) {
                score += SCORING_RULES.COMPANY_SIZE_MEDIUM;
            } else if (employeeCount >= 201 && employeeCount <= 1000) {
                score += SCORING_RULES.COMPANY_SIZE_LARGE;
            } else if (employeeCount > 1000) {
                score += SCORING_RULES.COMPANY_SIZE_XLARGE;
            }
        }

        // Country scoring - check if country contains target
        const country = enrichment.country?.toUpperCase();
        if (country) {
            const isTargetCountry = TARGET_COUNTRIES.some(target =>
                country.includes(target) || target.includes(country)
            );
            if (isTargetCountry) {
                score += SCORING_RULES.TARGET_COUNTRY;
            }
        }

        // Penalty for missing data
        const missingFields = [
            !enrichment.companyName,
            !enrichment.companySize,
            !enrichment.industry,
            !enrichment.country,
        ].filter(Boolean).length;

        score += missingFields * SCORING_RULES.MISSING_ENRICHMENT;
    } else {
        // No enrichment data at all
        score += 4 * SCORING_RULES.MISSING_ENRICHMENT; // -20 total
    }

    return Math.max(0, score); // Never return negative scores
}

/**
 * Determine if a lead is qualified based on score
 * @param score - Calculated lead score
 * @returns true if qualified, false otherwise
 */
export function isQualified(score: number): boolean {
    return score >= SCORING_RULES.QUALIFICATION_THRESHOLD;
}

