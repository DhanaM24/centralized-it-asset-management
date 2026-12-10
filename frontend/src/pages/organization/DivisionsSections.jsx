import { useEffect, useState } from "react";
import { Layers, Plus, Pencil, Trash2 } from "lucide-react";
import MainLayout from "../../components/layout/MainLayout";
import Modal from "../../components/common/Modal";
import HierarchySelect from "../../components/common/HierarchySelect";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function DivisionsSections() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole("Admin");

  const [organizations, setOrganizations] = useState([]);
  const [branches, setBranches] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [sections, setSections] = useState([]);
  const [activeTab, setActiveTab] = useState("divisions");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Division modal state
  const [divModalOpen, setDivModalOpen] = useState(false);
  const [editingDivision, setEditingDivision] = useState(null);
  const [divForm, setDivForm] = useState({
    organization_id: "",
    branch_id: "",
    division_name: "",
    address: "",
  });

  // Section modal state
  const [secModalOpen, setSecModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [secForm, setSecForm] = useState({
    organization_id: "",
    branch_id: "",
    division_id: "",
    section_name: "",
    address: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [orgData, branchData, divData, secData] = await Promise.all([
        api.get("/api/organizations"),
        api.get("/api/branches"),
        api.get("/api/divisions"),
        api.get("/api/sections"),
      ]);
      setOrganizations(orgData);
      setBranches(branchData);
      setDivisions(divData);
      setSections(secData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Division handlers
  const openCreateDivision = () => {
    setEditingDivision(null);
    const firstOrg = organizations[0]?.organization_id || "";
    const firstBranch = branches.find((b) => String(b.organization_id) === String(firstOrg)) || branches[0];
    setDivForm({
      organization_id: firstOrg ? String(firstOrg) : "",
      branch_id: firstBranch ? String(firstBranch.branch_id) : "",
      division_name: "",
      address: "",
    });
    setDivModalOpen(true);
  };

  const openEditDivision = (div) => {
    setEditingDivision(div);
    setDivForm({
      organization_id: String(div.organization_id || ""),
      branch_id: String(div.branch_id || ""),
      division_name: div.division_name,
      address: div.address || "",
    });
    setDivModalOpen(true);
  };

  const handleSaveDivision = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        branch_id: divForm.branch_id,
        division_name: divForm.division_name,
        address: divForm.address,
      };
      if (editingDivision) {
        await api.put(`/api/divisions/${editingDivision.division_id}`, payload);
      } else {
        await api.post("/api/divisions", payload);
      }
      setDivModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDivision = async (div) => {
    if (!window.confirm(`Delete division "${div.division_name}"?`)) return;
    try {
      setError("");
      await api.delete(`/api/divisions/${div.division_id}`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Section handlers
  const openCreateSection = () => {
    setEditingSection(null);
    const firstDiv = divisions[0];
    setSecForm({
      organization_id: firstDiv ? String(firstDiv.organization_id) : "",
      branch_id: firstDiv ? String(firstDiv.branch_id) : "",
      division_id: firstDiv ? String(firstDiv.division_id) : "",
      section_name: "",
      address: "",
    });
    setSecModalOpen(true);
  };

  const openEditSection = (sec) => {
    setEditingSection(sec);
    setSecForm({
      organization_id: String(sec.organization_id || ""),
      branch_id: String(sec.branch_id || ""),
      division_id: String(sec.division_id || ""),
      section_name: sec.section_name,
      address: sec.address || "",
    });
    setSecModalOpen(true);
  };

  const handleSaveSection = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        division_id: secForm.division_id,
        section_name: secForm.section_name,
        address: secForm.address,
      };
      if (editingSection) {
        await api.put(`/api/sections/${editingSection.section_id}`, payload);
      } else {
        await api.post("/api/sections", payload);
      }
      setSecModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSection = async (sec) => {
    if (!window.confirm(`Delete section "${sec.section_name}"?`)) return;
    try {
      setError("");
      await api.delete(`/api/sections/${sec.section_id}`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Divisions &amp; Sections</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Manage Level 3 (Divisions) and Level 4 (Sections) under Head Office and Branches.
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={activeTab === "divisions" ? openCreateDivision : openCreateSection}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition shadow-sm self-start"
            >
              <Plus size={16} />
              {activeTab === "divisions" ? "Add Division" : "Add Section"}
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab("divisions")}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
              activeTab === "divisions"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Level 3: Divisions ({divisions.length})
          </button>
          <button
            onClick={() => setActiveTab("sections")}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
              activeTab === "sections"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Level 4: Sections ({sections.length})
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">Loading...</div>
          ) : activeTab === "divisions" ? (
            divisions.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-400">
                <Layers size={36} className="mx-auto mb-2 text-slate-300" />
                No divisions found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Division Name (Level 3)</th>
                      <th className="px-5 py-3">Head Office / Branch (Level 2)</th>
                      <th className="px-5 py-3">Organization (Level 1)</th>
                      <th className="px-5 py-3">Address</th>
                      {isAdmin && <th className="px-5 py-3 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {divisions.map((d) => (
                      <tr key={d.division_id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5 font-medium text-slate-800">{d.division_name}</td>
                        <td className="px-5 py-3.5 text-slate-600">{d.branch_name}</td>
                        <td className="px-5 py-3.5 text-slate-500">{d.organization_name}</td>
                        <td className="px-5 py-3.5 text-slate-500">{d.address || "—"}</td>
                        {isAdmin && (
                          <td className="px-5 py-3.5 text-right space-x-2">
                            <button
                              onClick={() => openEditDivision(d)}
                              className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                            >
                              <Pencil size={13} /> Edit
                            </button>
                            <button
                              onClick={() => handleDeleteDivision(d)}
                              className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : sections.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              <Layers size={36} className="mx-auto mb-2 text-slate-300" />
              No sections found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Section Name (Level 4)</th>
                    <th className="px-5 py-3">Division (Level 3)</th>
                    <th className="px-5 py-3">Head Office / Branch (Level 2)</th>
                    <th className="px-5 py-3">Address</th>
                    {isAdmin && <th className="px-5 py-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sections.map((s) => (
                    <tr key={s.section_id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-medium text-slate-800">{s.section_name}</td>
                      <td className="px-5 py-3.5 text-slate-600">{s.division_name}</td>
                      <td className="px-5 py-3.5 text-slate-500">{s.branch_name}</td>
                      <td className="px-5 py-3.5 text-slate-500">{s.address || "—"}</td>
                      {isAdmin && (
                        <td className="px-5 py-3.5 text-right space-x-2">
                          <button
                            onClick={() => openEditSection(s)}
                            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteSection(s)}
                            className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Division Modal */}
      <Modal
        isOpen={divModalOpen}
        title={editingDivision ? "Edit Division (Level 3)" : "Add Division (Level 3)"}
        onClose={() => setDivModalOpen(false)}
      >
        <form onSubmit={handleSaveDivision} className="space-y-4">
          <HierarchySelect
            organizations={organizations}
            branches={branches}
            organizationId={divForm.organization_id}
            branchId={divForm.branch_id}
            branchRequired
            showDivision={false}
            showSection={false}
            onChange={(vals) => setDivForm({ ...divForm, ...vals })}
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Division Name</label>
            <input
              type="text"
              required
              placeholder="e.g. IT Division, HR Division, Galle Office"
              value={divForm.division_name}
              onChange={(e) => setDivForm({ ...divForm, division_name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
            <input
              type="text"
              value={divForm.address}
              onChange={(e) => setDivForm({ ...divForm, address: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDivModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-60"
            >
              {saving ? "Saving..." : editingDivision ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Section Modal */}
      <Modal
        isOpen={secModalOpen}
        title={editingSection ? "Edit Section (Level 4)" : "Add Section (Level 4)"}
        onClose={() => setSecModalOpen(false)}
      >
        <form onSubmit={handleSaveSection} className="space-y-4">
          <HierarchySelect
            organizations={organizations}
            branches={branches}
            divisions={divisions}
            organizationId={secForm.organization_id}
            branchId={secForm.branch_id}
            divisionId={secForm.division_id}
            branchRequired
            showSection={false}
            onChange={(vals) => setSecForm({ ...secForm, ...vals })}
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Section Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Hardware, Procurement Section, Small Category"
              value={secForm.section_name}
              onChange={(e) => setSecForm({ ...secForm, section_name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
            <input
              type="text"
              value={secForm.address}
              onChange={(e) => setSecForm({ ...secForm, address: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSecModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !secForm.division_id}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-60"
            >
              {saving ? "Saving..." : editingSection ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  );
}

export default DivisionsSections;
