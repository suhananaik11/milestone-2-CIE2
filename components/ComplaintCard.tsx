 "use client";

import type { Complaint, Status } from "@/types/complaint";

const statusStyle: Record<Status, string> = {
  Pending: "bg-amber-50 text-amber-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Resolved: "bg-emerald-50 text-emerald-700"
};

export default function ComplaintCard({ complaint, onStatus, onDelete }: {
  complaint: Complaint;
  onStatus: (id: string, status: Status) => void;
  onDelete: (id: string) => void;
}) {
  return <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{complaint.category} · {complaint.priority} priority</p>
        <h3 className="mt-1 text-lg font-bold text-slate-900">{complaint.title}</h3></div>
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[complaint.status]}`}>{complaint.status}</span>
    </div>
    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{complaint.description}</p>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
      <div className="text-xs text-slate-500"><span>📍 {complaint.location}</span><span className="ml-3">{new Date(complaint.createdAt).toLocaleDateString()}</span></div>
      <div className="flex items-center gap-2">
        <select aria-label="Update status" value={complaint.status} onChange={(e) => onStatus(complaint.id, e.target.value as Status)}
          className="rounded-lg border border-slate-200 px-2 py-2 text-xs">
          <option>Pending</option><option>In Progress</option><option>Resolved</option>
        </select>
        <button onClick={() => onDelete(complaint.id)} className="rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">Delete</button>
      </div>
    </div>
    {complaint.suggestion && <div className="mt-3 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900"><b>AI suggestion:</b> {complaint.suggestion}</div>}
  </article>;
}