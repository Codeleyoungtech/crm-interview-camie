import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { leadStore } from '@/lib/storage';
import { validateLeadSubmission } from '@/lib/validation';
import { enrichLead } from '@/lib/enrichment';
import { calculateLeadScore, isQualified } from '@/lib/scoring';
import { Lead, ApiResponse } from '@/lib/types';


export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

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

        const existing = leadStore.findByEmail(email);
        if (existing) {
            return NextResponse.json<ApiResponse<never>>(
                { success: false, error: 'Email already exists' },
                { status: 409 }
            );
        }

        const { data: enrichment, error: enrichmentError } = await enrichLead(email);

        const score = calculateLeadScore(website, enrichment);
        const qualified = isQualified(score);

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

export async function GET() {
    try {
        const leads = leadStore.getAll();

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
