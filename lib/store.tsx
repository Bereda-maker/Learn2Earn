"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { State } from "./state";
import { uid } from "./state";
import { buildSeedState } from "./seed";
import type { User } from "./types";

const KEY = "learn2earn_state_v1";
const persist = (s: State) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full or blocked: keep working in memory */ } };

type Ctx = {
  state: State;
  ready: boolean;
  user: User | null;
  /** Apply a pure state transformation and persist it. */
  update: (fn: (s: State) => State) => void;
  /** Apply a transformation that also returns a result (for example the new attempt). */
  act: <T>(fn: (s: State) => { state: State; result: T }) => T;
  login: (userId: string) => void;
  logout: () => void;
  resetDemo: () => void;
  audit: (actor: string, action: string) => void;
};
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State | null>(null);
  const ref = useRef<State | null>(null);

  const commit = useCallback((next: State) => { ref.current = next; setState(next); persist(next); }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as State;
        if (parsed?.v === 1 && Array.isArray(parsed.users)) { ref.current = parsed; setState(parsed); return; }
      }
    } catch { /* corrupted storage: fall through and reseed */ }
    commit(buildSeedState());
  }, [commit]);

  const update = useCallback((fn: (s: State) => State) => { if (ref.current) commit(fn(ref.current)); }, [commit]);
  const act = useCallback(<T,>(fn: (s: State) => { state: State; result: T }): T => {
    const out = fn(ref.current!);
    commit(out.state);
    return out.result;
  }, [commit]);
  const audit = useCallback((actor: string, action: string) => update((s) => ({ ...s, audit: [{ id: uid("au"), at: new Date().toISOString(), actor, action }, ...s.audit].slice(0, 200) })), [update]);
  const login = useCallback((userId: string) => {
    update((s) => ({ ...s, session: { userId }, audit: [{ id: uid("au"), at: new Date().toISOString(), actor: s.users.find((u) => u.id === userId)?.name ?? userId, action: "Signed in" }, ...s.audit].slice(0, 200) }));
  }, [update]);
  const logout = useCallback(() => update((s) => ({ ...s, session: null })), [update]);
  const resetDemo = useCallback(() => commit(buildSeedState()), [commit]);

  const value = useMemo<Ctx | null>(() => {
    if (!state) return null;
    return { state, ready: true, user: state.users.find((u) => u.id === state.session?.userId) ?? null, update, act, login, logout, resetDemo, audit };
  }, [state, update, act, login, logout, resetDemo, audit]);

  if (!value) return <div className="grid min-h-dvh place-items-center text-sm text-muted" role="status">Loading Learn2Earn…</div>;
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}
