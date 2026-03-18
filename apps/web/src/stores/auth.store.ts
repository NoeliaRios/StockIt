import type { AuthUser } from "@stockflow/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { login as loginRequest } from "../api/endpoints";

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      loading: false,
      error: null,
      async login(email, password) {
        set({ loading: true, error: null });
        try {
          const result = await loginRequest(email, password);
          set({ token: result.accessToken, user: result.user, loading: false });
        } catch (error) {
          set({
            loading: false,
            error: error instanceof Error ? error.message : "Login failed"
          });
          throw error;
        }
      },
      logout() {
        set({ token: null, user: null, error: null });
      }
    }),
    {
      name: "stockflow-auth"
    }
  )
);