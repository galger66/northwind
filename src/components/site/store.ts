import { create } from "zustand";

export type ModalKind = "signin" | "signup" | "demo" | null;
export type Billing = "monthly" | "annual";

export type SessionUser = { email: string; name?: string };

interface SiteState {
  modal: ModalKind;
  plan: string;
  billing: Billing;
  user: SessionUser | null;
  open: (modal: Exclude<ModalKind, null>, plan?: string) => void;
  close: () => void;
  setBilling: (billing: Billing) => void;
  setPlan: (plan: string) => void;
  setUser: (user: SessionUser | null) => void;
  hydrate: () => void;
}

const KEY = "northwind-session";

export const useSite = create<SiteState>((set, get) => ({
  modal: null,
  plan: "Team",
  billing: "monthly",
  user: null,
  open: (modal, plan) => set({ modal, plan: plan ?? get().plan }),
  close: () => set({ modal: null }),
  setBilling: (billing) => set({ billing }),
  setPlan: (plan) => set({ plan }),
  setUser: (user) => {
    set({ user });
    try {
      if (user) localStorage.setItem(KEY, JSON.stringify(user));
      else localStorage.removeItem(KEY);
    } catch {
      /* private mode */
    }
  },
  hydrate: () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SessionUser;
      if (parsed && typeof parsed.email === "string") set({ user: parsed });
    } catch {
      /* ignore */
    }
  },
}));
