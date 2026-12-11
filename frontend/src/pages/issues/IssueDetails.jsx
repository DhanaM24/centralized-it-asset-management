import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Wrench, ClipboardList, SearchCheck } from "lucide-react";
import MainLayout from "../../components/layout/MainLayout";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function IssueDetails() {
  const { id } = useParams();
  const { hasRole } = useAuth();
  const canInspect = hasRole("Admin", "IT Staff");

  const [issue, setIssue] = useState(null);
  const [inspections, setInspections] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [findings, setFindings] = useState("");
  const [repairRequired, setRepairRequired] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadDetails = async () => {
    try {
      setLoading(true);
      setError("");
      const [issueData, inspectionData, repairData] = await Promise.all([
        api.get(`/api/issues/${id}`),
        api.get(`/api/inspections?issue_id=${id}`),
        api.get(`/api/repairs?issue_id=${id}`),
      ]);
      setIssue(issueData);
      setInspections(inspectionData);
      setRepairs(repairData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [id]);

  const handleInspection = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/api/inspections", {
        issue_id: Number(id),
        findings,
        repair_required: repairRequired,
      });
      setFindings("");
      setRepairRequired(true);
      await loadDetails();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const canRecordInspection =
    canInspect && issue && issue.status !== "Closed" && issue.status !== "Resolved";

  return (
    <MainLayout>
      <div className="space-y-6">
        <Link
          to="/issues"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} /> Back to Issues
        </Link>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-sm text-slate-400">
            Loading issue details...
          </div>
        ) : issue ? (
          <>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                    <ClipboardList size={22} />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-slate-800">{issue.issue_title}</h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Issue #{issue.issue_id} • Reported {new Date(issue.reported_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                    {issue.priority} Priority
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    {issue.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                  <p className="text-xs text-slate-400 uppercase">Branch</p>
                  <p className="text-sm font-medium text-slate-700 mt-0.5">{issue.branch_name}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                  <p className="text-xs text-slate-400 uppercase">Asset</p>
                  <p className="text-sm font-medium text-slate-700 mt-0.5">
                    {issue.asset_name || "General / Unspecified"}
                    {issue.serial_number ? ` (${issue.serial_number})` : ""}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                  <p className="text-xs text-slate-400 uppercase">Reported By</p>
                  <p className="text-sm font-medium text-slate-700 mt-0.5">
                    {issue.reported_by_name || "—"}
                  </p>
                </div>
              </div>

              {issue.description && (
                <div>
                  <p className="text-xs text-slate-400 uppercase mb-1">Description</p>
                  <p className="text-sm text-slate-700 whitespace-pre-line">{issue.description}</p>
                </div>
              )}
            </div>

            {canRecordInspection && (
              <form
                onSubmit={handleInspection}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4"
              >
                <h2 className="font-semibold text-slate-800 flex items-center gap-2">
                  <SearchCheck size={18} className="text-blue-500" /> Record Inspection
                </h2>
                <p className="text-sm text-slate-500">
                  Inspect the hardware, record findings, and decide whether a repair is required.
                </p>
                <textarea
                  required
                  rows={3}
                  value={findings}
                  onChange={(e) => setFindings(e.target.value)}
                  placeholder="Inspection findings..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={repairRequired}
                    onChange={(e) => setRepairRequired(e.target.checked)}
                  />
                  Repair is required
                </label>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Inspection"}
                  </button>
                </div>
              </form>
            )}

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100">
                <h2 className="font-semibold text-slate-800 flex items-center gap-2">
                  <SearchCheck size={18} className="text-blue-500" /> Inspection History ({inspections.length})
                </h2>
              </div>
              {inspections.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No inspection has been recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {inspections.map((item) => (
                    <div key={item.inspection_id} className="p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {item.inspected_by_name || "IT Staff"}
                        </p>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            item.repair_required
                              ? "bg-amber-100 text-amber-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {item.repair_required ? "Repair required" : "No repair needed"}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-2">{item.findings}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {item.inspected_at ? new Date(item.inspected_at).toLocaleString() : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100">
                <h2 className="font-semibold text-slate-800 flex items-center gap-2">
                  <Wrench size={18} className="text-blue-500" /> Repair History ({repairs.length})
                </h2>
              </div>
              {repairs.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No repairs scheduled or recorded for this issue yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {repairs.map((r) => (
                    <div key={r.repair_id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Technician: {r.assigned_to_name || "Unassigned"}
                        </p>
                        <p className="text-sm text-slate-600 mt-1">{r.repair_notes || "No notes"}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          Scheduled: {r.scheduled_date ? r.scheduled_date.slice(0, 10) : "—"} •
                          Completed: {r.completed_date ? r.completed_date.slice(0, 10) : "—"} •
                          Cost: {r.cost ? `LKR ${r.cost}` : "—"}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </MainLayout>
  );
}

export default IssueDetails;
