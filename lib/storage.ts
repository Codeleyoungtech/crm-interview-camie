import { Lead } from './types';

/**
 * In-memory lead storage
 * Trade-off: Simple and fast for demo purposes, but data is lost on server restart
 * Can be upgraded to SQLite/Prisma if time permits
 */
class LeadStore {
    private leads: Lead[] = [];

    add(lead: Lead): void {
        this.leads.push(lead);
    }

    findByEmail(email: string): Lead | undefined {
        return this.leads.find(
            (lead) => lead.email.toLowerCase() === email.toLowerCase()
        );
    }

    getAll(): Lead[] {
        return [...this.leads]; // Return copy to prevent mutation
    }

    count(): number {
        return this.leads.length;
    }
}

export const leadStore = new LeadStore();
