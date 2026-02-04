import { LeadSubmission, ValidationError } from './types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates lead submission data
 * Returns either validated data or validation errors
 */
export function validateLeadSubmission(
    data: unknown
):
    | { valid: true; data: LeadSubmission }
    | { valid: false; errors: ValidationError[] } {
    const errors: ValidationError[] = [];

    if (!data || typeof data !== 'object') {
        return {
            valid: false,
            errors: [{ field: 'body', message: 'Invalid request body' }],
        };
    }

    const { name, email, website } = data as Partial<LeadSubmission>;

    // Name validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
        errors.push({ field: 'name', message: 'Name is required' });
    }

    // Email validation
    if (!email || typeof email !== 'string') {
        errors.push({ field: 'email', message: 'Email is required' });
    } else if (!EMAIL_REGEX.test(email)) {
        errors.push({ field: 'email', message: 'Invalid email format' });
    }

    // Website validation (optional)
    if (website !== undefined && typeof website !== 'string') {
        errors.push({ field: 'website', message: 'Website must be a string' });
    }

    if (errors.length > 0) {
        return { valid: false, errors };
    }

    return {
        valid: true,
        data: {
            name: name!.trim(),
            email: email!.trim().toLowerCase(),
            website: website?.trim() || undefined,
        },
    };
}
