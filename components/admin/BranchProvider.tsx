"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Branch } from "@/lib/data";

const STORAGE_KEY = "laundryku:branch";

const FALLBACK_BRANCH: Branch = {
  id: "",
  name: "Memuat cabang…",
  code: "··",
  address: "",
  manager: "",
  phone: "",
  status: "Aktif",
};

type BranchContextValue = {
  branch: Branch;
  branches: Branch[];
  branchesById: Record<string, Branch>;
  setBranchId: (id: string) => void;
  refreshBranches: () => Promise<void>;
  ready: boolean;
};

const BranchContext = createContext<BranchContextValue | null>(null);

export function BranchProvider({ children }: { children: ReactNode }) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [ready, setReady] = useState(false);

  const refreshBranches = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/branches", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { branches?: Branch[] };
      const list = data.branches ?? [];
      setBranches(list);

      let savedId = "";
      try {
        savedId = window.localStorage.getItem(STORAGE_KEY) ?? "";
      } catch {
        savedId = "";
      }

      if (savedId && list.some((b) => b.id === savedId)) {
        setSelectedId(savedId);
      } else if (list.length > 0) {
        setSelectedId((prev) => (prev && list.some((b) => b.id === prev) ? prev : list[0].id));
      }
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refreshBranches();
  }, [refreshBranches]);

  const setBranchId = useCallback((id: string) => {
    setSelectedId(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Abaikan jika localStorage diblokir.
    }
  }, []);

  const value = useMemo<BranchContextValue>(() => {
    const active = branches.find((b) => b.id === selectedId) ?? branches[0] ?? FALLBACK_BRANCH;
    return {
      branch: active,
      branches,
      branchesById: Object.fromEntries(branches.map((b) => [b.id, b])),
      setBranchId,
      refreshBranches,
      ready,
    };
  }, [branches, ready, refreshBranches, selectedId, setBranchId]);

  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
}

export function useBranch() {
  const ctx = useContext(BranchContext);
  if (!ctx) {
    throw new Error("useBranch harus dipakai di dalam <BranchProvider>");
  }
  return ctx;
}
