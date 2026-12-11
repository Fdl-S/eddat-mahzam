"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createDefaultDemoState,
  DEMO_STORAGE_KEY,
  MVP_DEMO_TOOLS,
  type Category,
  type DemoState,
  type ToolListing,
} from "@/lib/demo-data";

type DemoContextValue = {
  data: DemoState;
  hydrated: boolean;
  update: (recipe: (current: DemoState) => DemoState) => void;
  reset: () => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

function validState(value: unknown): value is DemoState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<DemoState>;
  return Boolean(candidate.settings && Array.isArray(candidate.categories) && Array.isArray(candidate.tools) && Array.isArray(candidate.bookings) && Array.isArray(candidate.deliveryRequests));
}

function restoreDemoCatalog(data: DemoState): DemoState {
  if (data.catalogVersion === 2) return data;

  const existingIds = new Set(data.tools.map(({ id }) => id));
  const newListings = MVP_DEMO_TOOLS.filter(({ id }) => !existingIds.has(id));
  return { ...data, catalogVersion: 2, tools: [...data.tools, ...newListings] };
}

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DemoState>(() => createDefaultDemoState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (validState(parsed)) setData(restoreDemoCatalog(parsed));
        }
      } catch {
        // Corrupt or blocked local storage falls back to the visible demo fixtures.
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // The application remains usable for the current session if persistence is unavailable.
    }
  }, [data, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    document.title = `${data.settings.nameAr} | ${data.settings.nameEn}`;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = data.settings.description;
  }, [data.settings.nameAr, data.settings.nameEn, data.settings.description, hydrated]);

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== DEMO_STORAGE_KEY || !event.newValue) return;
      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (validState(parsed)) setData(restoreDemoCatalog(parsed));
      } catch {
        // Ignore malformed updates from another tab.
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const update = useCallback((recipe: (current: DemoState) => DemoState) => {
    setData((current) => recipe(current));
  }, []);

  const reset = useCallback(() => setData(createDefaultDemoState()), []);
  const value = useMemo(() => ({ data, hydrated, update, reset }), [data, hydrated, update, reset]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemoStore() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return context;
}

export function upsertTool(tools: ToolListing[], tool: ToolListing): ToolListing[] {
  return tools.some((item) => item.id === tool.id)
    ? tools.map((item) => item.id === tool.id ? tool : item)
    : [tool, ...tools];
}

export function upsertCategory(categories: Category[], category: Category): Category[] {
  return categories.some((item) => item.id === category.id)
    ? categories.map((item) => item.id === category.id ? category : item)
    : [...categories, category];
}
