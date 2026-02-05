import { EnrichmentData } from './types';

const SCORING_RULES = {
    HAS_WEBSITE: 10,
    COMPANY_SIZE_SMALL: 20,

    COMPANY_SIZE_MEDIUM: 15,
    COMPANY_SIZE_LARGE: 10,
    COMPANY_SIZE_XLARGE: 5,
    TARGET_COUNTRY: 10,
    MISSING_ENRICHMENT: -5,
    QUALIFICATION_THRESHOLD: 25,
};

const TARGET_COUNTRIES = [
    'US', 'UK', 'CA', 'USA', 'GBR', 'CAN',
    'UNITED STATES', 'UNITED KINGDOM', 'CANADA'
];

function parseEmployeeCount(size: string | undefined): number | null {
    if (!size) return null;

    const normalized = size.toLowerCase().replace(/,/g, '');

    if (normalized.includes('+')) {
        const num = parseInt(normalized.replace(/[^0-9]/g, ''));
        return isNaN(num) ? null : num;
    }

    if (normalized.includes('k')) {
        const parts = normalized.split('-');
        if (parts[0]) {
            const num = parseFloat(parts[0].replace('k', '')) * 1000;
            return isNaN(num) ? null : num;
        }
    }

    const parts = normalized.split('-');
    if (parts[0]) {
        const num = parseInt(parts[0].replace(/[^0-9]/g, ''));
        return isNaN(num) ? null : num;
    }

    return null;
}
export function calculateLeadScore(
    website: string | undefined,
    enrichment: EnrichmentData | null
): number {
    let score = 0;

    if (website && website.length > 0) {
        score += SCORING_RULES.HAS_WEBSITE;
    }

    if (enrichment) {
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

        const country = enrichment.country?.toUpperCase();
        if (country) {
            const isTargetCountry = TARGET_COUNTRIES.some(target =>
                country.includes(target) || target.includes(country)
            );
            if (isTargetCountry) {
                score += SCORING_RULES.TARGET_COUNTRY;
            }
        }

        const missingFields = [
            !enrichment.companyName,
            !enrichment.companySize,
            !enrichment.industry,
            !enrichment.country,
        ].filter(Boolean).length;

        score += missingFields * SCORING_RULES.MISSING_ENRICHMENT;
    } else {
        score += 4 * SCORING_RULES.MISSING_ENRICHMENT;
    }

    return Math.max(0, score);
}

/**
 * Determine if a lead is qualified based on score
 * @param score - Calculated lead score
 * @returns true if qualified, false otherwise
 */
export function isQualified(score: number): boolean {
    return score >= SCORING_RULES.QUALIFICATION_THRESHOLD;
}

