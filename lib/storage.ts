import { Lead } from './types';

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
