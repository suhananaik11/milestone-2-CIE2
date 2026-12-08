 "use client";

import { FormEvent, useMemo, useState } from "react";
import StatCard from "@/components/StatCard";
import ComplaintCard from "@/components/ComplaintCard";
import { useComplaints } from "@/context/ComplaintsContext";
import type { Category, Priority, Status } from "@/types/complaint";

type AIResult = { title: string; category: Category; priority: Priority; suggestion: string };
const categories: Category[] = ["Electricity", "Plumbing", "Internet", "Cleaning", "Furniture", "Other"];

export default function Home() {
  const { complaints, ready, addComplaint, updateStatus, deleteComplaint } = useComplaints();
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [ai, setAi] = useState<AIResult | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<"All" | Status>("All");
  const [error, setError] = useState("");

  const counts = useMemo(() => ({
    total: complaints.length,
    pending: complaints.filter(c => c.status === "Pending").length,
    progress: complaints.filter(c => c.status === "In Progress").length,
    resolved: complaints.filter(c => c.status === "Resolved").length
  }), [complaints]);

  const visible = complaints.filter(c => filter === "All" || c.status === filter);

  async function analyzeReport() {
    setError("");
    if (description.trim().length < 10) { setError("Describe the issue in at least 10 characters first."); return; }
    setLoadingAI(true);
    setAi(null);
    try {
      const res = await fetch("/api/ai-triage", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, location })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI analysis failed.");
      setAi(data as AIResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally { setLoadingAI(false); }
  }

  function submitReport(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!description.trim() || !location.trim()) { setError("Please complete both the description and location."); return; }
    setSaving(true);
    const fallback: AIResult = { title: description.trim().split(/[.!?]/)[0].slice(0, 60) || "Campus maintenance issue", category: "Other", priority: "Medium", suggestion: "Please review this report and assign it to the maintenance team." };
    const result = ai || fallback;
    addComplaint({ title: result.title, description: description.trim(), location: location.trim(),
      category: result.category, priority: result.priority, suggestion: result.suggestion });
    setDescription(""); setLocation(""); setAi(null); setSaving(false);
    setFilter("All");
  }

  return <main className="min-h-screen">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-600 text-xl text-white">⌂</div>
          <div><p className="text-xl font-extrabold tracking-tight">CampusFix <span className="text-indigo-600">AI</span></p><p className="text-xs text-slate-500">Campus maintenance, made simpler</p></div></div>
        <span className="rounded-full bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700">Student portal</span>
      </div>
    </header>

    <div className="mx-auto max-w-6xl px-5 py-9">
      <section className="mb-8 rounded-3xl bg-gradient-to-r from-indigo-700 to-violet-600 p-7 text-white md:p-10">
        <p className="text-sm font-semibold text-indigo-100">REPORT · TRACK · IMPROVE</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight md:text-4xl">A better campus starts with fixing the little things.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100 md:text-base">Report maintenance issues in one place. AI helps categorize the problem, estimate its urgency and suggest the next step.</p>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        <StatCard label="Total reports" value={counts.total} color="text-slate-900" />
        <StatCard label="Pending" value={counts.pending} color="text-amber-600" />
        <StatCard label="In progress" value={counts.progress} color="text-blue-600" />
        <StatCard label="Resolved" value={counts.resolved} color="text-emerald-600" />
      </section>

      <div className="mt-9 grid gap-7 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div><h2 className="text-xl font-bold">Report an issue</h2><p className="mt-1 text-sm text-slate-500">Tell us what needs attention on campus.</p></div>
          <form onSubmit={submitReport} className="mt-5 space-y-4">
            <label className="block text-sm font-semibold text-slate-700">Issue description
              <textarea value={description} onChange={e => { setDescription(e.target.value); setAi(null); }} rows={5} maxLength={1500}
                placeholder="Example: The lights in the second-floor corridor are not working..." className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" required />
            </label>
            <label className="block text-sm font-semibold text-slate-700">Location
              <input value={location} onChange={e => setLocation(e.target.value)} maxLength={120} placeholder="Example: Block B, 2nd floor" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" required />
            </label>
            <button type="button" disabled={loadingAI} onClick={analyzeReport} className="w-full rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60">
              {loadingAI ? "Analyzing with Gemini..." : "✦ Analyze with AI"}
            </button>
            {ai && <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm">
              <p className="font-bold text-indigo-900">AI analysis complete</p>
              <p className="mt-2 text-slate-700"><b>Title:</b> {ai.title}</p>
              <p className="mt-1 text-slate-700"><b>Category:</b> {ai.category} · <b>Priority:</b> {ai.priority}</p>
              <p className="mt-1 text-slate-700"><b>Suggested action:</b> {ai.suggestion}</p>
            </div>}
            {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
            <button disabled={saving} type="submit" className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60">Submit report</button>
            <p className="text-center text-xs text-slate-400">AI analysis is optional. You can submit without it.</p>
          </form>
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-xl font-bold">Recent reports</h2><p className="mt-1 text-sm text-slate-500">Track and manage submitted campus issues.</p></div>
            <select value={filter} onChange={e => setFilter(e.target.value as "All" | Status)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
              <option value="All">All reports</option><option>Pending</option><option>In Progress</option><option>Resolved</option>
            </select>
          </div>
          <div className="space-y-4">
            {!ready ? <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">Loading reports...</div> :
             visible.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><p className="text-3xl">📋</p><p className="mt-3 font-semibold text-slate-700">No reports yet</p><p className="mt-1 text-sm text-slate-500">Your submitted issues will appear here.</p></div> :
             visible.map(complaint => <ComplaintCard key={complaint.id} complaint={complaint} onStatus={updateStatus} onDelete={deleteComplaint} />)}
          </div>
        </section>
      </div>
      <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400">CampusFix AI · Student-built campus issue reporting prototype</footer>
    </div>
  </main>;
}