import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import type { AppState, Preferences } from "@/lib/types";
import { seedState } from "@/lib/seed";
import { uid } from "@/lib/types";

const STORAGE_KEY = "lumina-learn-state-v1";

type StoreValue = {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  update: (patch: Partial<AppState>) => void;
  setPreferences: (patch: Partial<Preferences>) => void;
  reset: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

function load(): AppState {
  if (typeof window === "undefined") return seedState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...seedState, ...parsed, preferences: { ...seedState.preferences, ...parsed.preferences } };
    }
  } catch {
    return seedState;
  }
  return seedState;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() =>
    typeof window === "undefined" ? seedState : load()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Keep the workspace usable when storage is unavailable.
    }
  }, [state]);

  const update = useCallback((patch: Partial<AppState>) => {
    setState((s) => ({ ...s, ...patch }));
  }, []);

  const setPreferences = useCallback((patch: Partial<Preferences>) => {
    setState((s) => ({
      ...s,
      preferences: { ...s.preferences, ...patch },
    }));
  }, []);

  const reset = useCallback(() => {
    setState(seedState);
  }, []);

  const value = useMemo(
    () => ({ state, setState, update, setPreferences, reset }),
    [state, update, setPreferences, reset]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

// Convenience random id export for store consumers
export { uid };
