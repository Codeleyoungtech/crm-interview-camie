'use client';

import { useEffect, useState } from 'react';
import { Lead, ApiResponse } from '@/lib/types';

export default function DashboardPage() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<'all' | 'qualified'>('all');

    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            const response = await fetch('/api/leads');
            const result: ApiResponse<Lead[]> = await response.json();

            if (!result.success || !result.data) {
                setError(result.error || 'Failed to fetch leads');
                return;
            }

            setLeads(result.data);
        } catch (err) {
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };

    const filteredLeads =
        filter === 'qualified' ? leads.filter((lead) => lead.qualified) : leads;

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-xl text-gray-600">Loading leads...</div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900">Lead Dashboard</h1>
                        <p className="text-gray-600 mt-2">{leads.length} total leads</p>
                    </div>
                    <a
                        href="/"
                        className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        + Add Lead
                    </a>
                </div>

                <div className="mb-6 flex gap-2">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-4 py-2 rounded-lg font-medium ${filter === 'all'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        All Leads
                    </button>
                    <button
                        onClick={() => setFilter('qualified')}
                        className={`px-4 py-2 rounded-lg font-medium ${filter === 'qualified'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        Qualified Only
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {filteredLeads.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-12 text-center">
                        <p className="text-gray-500 text-lg">No leads found</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Lead Info
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Company
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Score
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredLeads.map((lead) => (
                                    <tr key={lead.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900">{lead.name}</div>
                                            <div className="text-sm text-gray-500">{lead.email}</div>
                                            {lead.website && (
                                                <div className="text-sm text-indigo-600">{lead.website}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {lead.enrichment ? (
                                                <div className="text-sm">
                                                    <div className="font-medium text-gray-900">
                                                        {lead.enrichment.companyName || 'N/A'}
                                                    </div>
                                                    <div className="text-gray-500">
                                                        {lead.enrichment.companySize || 'Unknown size'}
                                                    </div>
                                                    <div className="text-gray-500">
                                                        {lead.enrichment.industry || 'Unknown industry'} ·{' '}
                                                        {lead.enrichment.country || 'Unknown'}
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="text-sm text-gray-400">
                                                    {lead.enrichmentError ? lead.enrichmentError : 'No data'}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-2xl font-bold text-gray-900">{lead.score}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${lead.qualified
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-800'
                                                    }`}
                                            >
                                                {lead.qualified ? 'Qualified' : 'Unqualified'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </main>
    );
}
