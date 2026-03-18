import type { Organization } from "@stockflow/types";
import { create } from "zustand";
import { getCurrentOrganization } from "../api/endpoints";

interface OrganizationState {
  organization: Organization | null;
  loading: boolean;
  error: string | null;
  loadOrganization: (token: string) => Promise<void>;
}

export const useOrganizationStore = create<OrganizationState>((set) => ({
  organization: null,
  loading: false,
  error: null,
  async loadOrganization(token) {
    set({ loading: true, error: null });
    try {
      const organization = await getCurrentOrganization(token);
      set({ organization, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : "Could not load organization"
      });
    }
  }
}));