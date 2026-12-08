 "use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Complaint, Status } from "@/types/complaint";

type NewComplaint = Omit<Complaint, "id" | "status" | "createdAt">;
type ContextValue = {
  complaints: Complaint[];
  ready: boolean;
  addComplaint: (item: NewComplaint) => void;
  updateStatus: (id: string, status: Status) => void;
  deleteComplaint: (id: string) => void;
};

const ComplaintsContext = createContext<ContextValue | undefined>(undefined);
const STORAGE_KEY = "campusfix-complaints-v1";

export function ComplaintsProvider({ children }: { children: React.ReactNode }) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setComplaints(JSON.parse(saved) as Complaint[]);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  }, [complaints, ready]);

  const value = useMemo<ContextValue>(() => ({
    complaints,
    ready,
    addComplaint: (item) => setComplaints((old) => [{
      ...item, id: crypto.randomUUID(), status: "Pending",
      createdAt: new Date().toISOString()
    }, ...old]),
    updateStatus: (id, status) => setComplaints((old) =>
      old.map((item) => item.id === id ? { ...item, status } : item)),
    deleteComplaint: (id) => setComplaints((old) => old.filter((item) => item.id !== id))
  }), [complaints, ready]);

  return <ComplaintsContext.Provider value={value}>{children}</ComplaintsContext.Provider>;
}

export function useComplaints() {
  const context = useContext(ComplaintsContext);
  if (!context) throw new Error("useComplaints must be used inside ComplaintsProvider");
  return context;
}