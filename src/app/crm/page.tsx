"use client";

import { useState, useEffect, useCallback } from "react";

interface Lead {
  id: string;
  name: string;
  business: string;
  source: string;
  status: string;
  dealValue: number;
  nextAction: string;
  lastContact: string;
  email: string;
  notes: string;
}

const STATUSES = [
  "New",
  "Contacted",
  "Audit Scheduled",
  "Audit Done",
  "Proposal Sent",
  "Won",
  "Lost",
];
const SOURCES = ["Website", "LinkedIn", "Email", "Facebook", "Referral"];
const STATUS_COLORS: Record<string, string> = {
  New: "bg-blue-100 text-blue-700",
  Contacted: "bg-yellow-100 text-yellow-700",
  "Audit Scheduled": "bg-orange-100 text-orange-700",
  "Audit Done": "bg-purple-100 text-purple-700",
  "Proposal Sent": "bg-indigo-100 text-indigo-700",
  Won: "bg-green-100 text-green-700",
  Lost: "bg-gray-100 text-gray-500",
};

const STORAGE_KEY = "automateai-crm-leads";

function getLeads(): Lead[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveLeads(leads: Lead[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}

export default function CRMPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (authed) setLeads(getLeads());
  }, [authed]);

  const updateLeads = useCallback((newLeads: Lead[]) => {
    setLeads(newLeads);
    saveLeads(newLeads);
  }, []);

  const tryAuth = async () => {
    try {
      const res = await fetch("/api/crm-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setAuthed(true);
        setAuthError(false);
      } else {
        setAuthError(true);
      }
    } catch {
      setAuthError(true);
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-sm w-full">
          <h1 className="text-xl font-bold text-secondary mb-4">CRM Access</h1>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") tryAuth();
            }}
            className="w-full px-4 py-3 border border-border rounded-lg mb-3"
          />
          {authError && (
            <p className="text-sm text-red-500 mb-3">Incorrect password</p>
          )}
          <button
            onClick={tryAuth}
            className="w-full py-3 bg-primary text-white rounded-lg font-medium"
          >
            Enter
          </button>
        </div>
      </div>
    );
  }

  const filtered =
    filter === "All" ? leads : leads.filter((l) => l.status === filter);

  // Sort by last contact date, oldest first (needs attention)
  const sorted = [...filtered].sort((a, b) => {
    const dateA = new Date(a.lastContact).getTime();
    const dateB = new Date(b.lastContact).getTime();
    return dateA - dateB;
  });

  const pipeline = leads.filter((l) => l.status !== "Lost");
  const pipelineValue = pipeline.reduce((s, l) => s + l.dealValue, 0);
  const needFollowUp = leads.filter((l) => {
    if (l.status === "Won" || l.status === "Lost") return false;
    const last = new Date(l.lastContact);
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    return last < threeDaysAgo;
  });

  // Status counts for dashboard
  const statusCounts = STATUSES.reduce(
    (acc, s) => {
      acc[s] = leads.filter((l) => l.status === s).length;
      return acc;
    },
    {} as Record<string, number>
  );

  const addLead = (lead: Omit<Lead, "id">) => {
    const newLead = { ...lead, id: Date.now().toString() };
    updateLeads([...leads, newLead]);
    setShowAdd(false);
  };

  const updateLead = (updated: Lead) => {
    updateLeads(leads.map((l) => (l.id === updated.id ? updated : l)));
    setEditingId(null);
  };

  const deleteLead = (id: string) => {
    updateLeads(leads.filter((l) => l.id !== id));
  };

  const exportCSV = () => {
    const headers = "Name,Business,Email,Source,Status,Deal Value,Next Action,Last Contact,Notes";
    const rows = leads.map(
      (l) =>
        `"${l.name}","${l.business}","${l.email}","${l.source}","${l.status}",${l.dealValue},"${l.nextAction}","${l.lastContact}","${l.notes.replace(/"/g, '""')}"`
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-secondary">Lead Tracker</h1>
          <div className="flex gap-2">
            <button
              onClick={exportCSV}
              className="px-4 py-2 border border-border rounded-lg text-sm hover:bg-white"
            >
              Export CSV
            </button>
            <button
              onClick={() => setShowAdd(true)}
              className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium"
            >
              + Add Lead
            </button>
          </div>
        </div>

        {/* Dashboard stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Leads" value={leads.length.toString()} />
          <StatCard
            label="Pipeline Value"
            value={`$${pipelineValue.toLocaleString()}`}
          />
          <StatCard
            label="Won"
            value={leads.filter((l) => l.status === "Won").length.toString()}
          />
          <StatCard
            label="Need Follow-Up"
            value={needFollowUp.length.toString()}
            alert={needFollowUp.length > 0}
          />
        </div>

        {/* Leads by status */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <p className="text-sm text-muted mb-2 font-medium">Leads by Status</p>
          <div className="flex flex-wrap gap-3">
            {STATUSES.map((s) => (
              <div key={s} className="flex items-center gap-2">
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[s]}`}
                >
                  {s}
                </span>
                <span className="text-sm font-semibold text-secondary">
                  {statusCounts[s]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Status filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          {["All", ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1 rounded-full text-sm transition-colors ${
                filter === s
                  ? "bg-primary text-white"
                  : "bg-white border border-border text-muted hover:border-primary"
              }`}
            >
              {s}{" "}
              {s === "All"
                ? `(${leads.length})`
                : `(${leads.filter((l) => l.status === s).length})`}
            </button>
          ))}
        </div>

        {/* Lead table */}
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th className="p-3 font-medium">Name</th>
                <th className="p-3 font-medium">Business</th>
                <th className="p-3 font-medium">Source</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Value</th>
                <th className="p-3 font-medium">Last Contact</th>
                <th className="p-3 font-medium">Next Action</th>
                <th className="p-3 font-medium">Notes</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted">
                    No leads yet. Click &quot;+ Add Lead&quot; to get started.
                  </td>
                </tr>
              )}
              {sorted.map((lead) => (
                <tr
                  key={lead.id}
                  className="border-b border-border hover:bg-gray-50"
                >
                  <td className="p-3 font-medium">{lead.name}</td>
                  <td className="p-3">{lead.business}</td>
                  <td className="p-3">{lead.source}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[lead.status] || ""}`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="p-3">${lead.dealValue.toLocaleString()}</td>
                  <td className="p-3">{lead.lastContact}</td>
                  <td className="p-3 max-w-[200px] truncate">
                    {lead.nextAction}
                  </td>
                  <td className="p-3 max-w-[200px] truncate text-muted">
                    {lead.notes}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditingId(lead.id)}
                        className="px-2 py-1 text-xs border border-border rounded hover:bg-gray-100"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteLead(lead.id)}
                        className="px-2 py-1 text-xs text-red-500 border border-red-200 rounded hover:bg-red-50"
                      >
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Lead Modal */}
      {showAdd && (
        <LeadModal
          onSave={addLead}
          onClose={() => setShowAdd(false)}
          title="Add New Lead"
        />
      )}

      {/* Edit Lead Modal */}
      {editingId && (
        <LeadModal
          lead={leads.find((l) => l.id === editingId)}
          onSave={(data) => updateLead({ ...data, id: editingId })}
          onClose={() => setEditingId(null)}
          title="Edit Lead"
        />
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  alert,
}: {
  label: string;
  value: string;
  alert?: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-xl ${alert ? "bg-red-50 border border-red-200" : "bg-white shadow-sm"}`}
    >
      <p className="text-sm text-muted">{label}</p>
      <p
        className={`text-2xl font-bold ${alert ? "text-red-600" : "text-secondary"}`}
      >
        {value}
      </p>
    </div>
  );
}

function LeadModal({
  lead,
  onSave,
  onClose,
  title,
}: {
  lead?: Lead;
  onSave: (data: Omit<Lead, "id">) => void;
  onClose: () => void;
  title: string;
}) {
  const [form, setForm] = useState({
    name: lead?.name || "",
    business: lead?.business || "",
    email: lead?.email || "",
    source: lead?.source || "Website",
    status: lead?.status || "New",
    dealValue: lead?.dealValue || 0,
    nextAction: lead?.nextAction || "",
    lastContact: lead?.lastContact || new Date().toISOString().split("T")[0],
    notes: lead?.notes || "",
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-bold text-secondary mb-4">{title}</h2>
        <div className="space-y-3">
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm"
          />
          <input
            placeholder="Business"
            value={form.business}
            onChange={(e) => setForm({ ...form, business: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm"
          />
          <input
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
              className="px-3 py-2 border border-border rounded-lg text-sm"
            >
              {SOURCES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="px-3 py-2 border border-border rounded-lg text-sm"
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Deal Value"
              value={form.dealValue || ""}
              onChange={(e) =>
                setForm({ ...form, dealValue: Number(e.target.value) })
              }
              className="px-3 py-2 border border-border rounded-lg text-sm"
            />
            <input
              type="date"
              value={form.lastContact}
              onChange={(e) =>
                setForm({ ...form, lastContact: e.target.value })
              }
              className="px-3 py-2 border border-border rounded-lg text-sm"
            />
          </div>
          <input
            placeholder="Next Action"
            value={form.nextAction}
            onChange={(e) => setForm({ ...form, nextAction: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm"
          />
          <textarea
            placeholder="Notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm resize-none"
          />
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={onClose}
            className="flex-1 py-2 border border-border rounded-lg text-sm"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(form)}
            className="flex-1 py-2 bg-primary text-white rounded-lg text-sm font-medium"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
