import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { leadStore } from '@/lib/storage';
import { validateLeadSubmission } from '@/lib/validation';
import { enrichLead } from '@/lib/enrichment';
import { calculateLeadScore, isQualified } from '@/lib/scoring';
import { Lead, ApiResponse } from '@/lib/types';

/**
 * POST /api/leads - Create new lead
 * Validates input, checks for duplicates, enriches data, scores, and saves
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate input
        const validation = validateLeadSubmission(body);
        if (!validation.valid) {
            return NextResponse.json<ApiResponse<never>>(
                {
                    success: false,
                    error: validation.errors.map((e) => e.message).join(', '),
                },
                { status: 400 }
            );
        }

        const { name, email, website } = validation.data;

        // Check for duplicate
        const existing = leadStore.findByEmail(email);
        if (existing) {
            return NextResponse.json<ApiResponse<never>>(
                { success: false, error: 'Email already exists' },
                { status: 409 }
            );
        }

        // Enrich the lead (non-blocking - errors are captured, not thrown)
        const { data: enrichment, error: enrichmentError } = await enrichLead(email);

        // Calculate score
        const score = calculateLeadScore(website, enrichment);
        const qualified = isQualified(score);

        // Create lead record
        const lead: Lead = {
            id: uuidv4(),
            name,
            email,
            website,
            enrichment,
            score,
            qualified,
            createdAt: new Date(),
            enrichmentError,
        };

        // Save to store
        leadStore.add(lead);

        return NextResponse.json<ApiResponse<Lead>>(
            { success: true, data: lead },
            { status: 201 }
        );
    } catch (error) {
        console.error('Lead creation error:', error);
        return NextResponse.json<ApiResponse<never>>(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * GET /api/leads - Retrieve all leads
 * Returns leads sorted by score (highest first)
 */
export async function GET() {
    try {
        const leads = leadStore.getAll();

        // Sort by score descending (highest first)
        const sortedLeads = leads.sort((a, b) => b.score - a.score);

        return NextResponse.json<ApiResponse<Lead[]>>(
            { success: true, data: sortedLeads },
            { status: 200 }
        );
    } catch (error) {
        console.error('Lead retrieval error:', error);
        return NextResponse.json<ApiResponse<never>>(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
