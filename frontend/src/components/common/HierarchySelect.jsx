/**
 * 4-level cascading dropdowns:
 * Level 1: Organization -> Level 2: Head Office / Branch -> Level 3: Division -> Level 4: Section
 */
function HierarchySelect({
  organizations = [],
  branches = [],
  divisions = [],
  sections = [],
  organizationId = "",
  branchId = "",
  divisionId = "",
  sectionId = "",
  onChange,
  branchRequired = false,
  showDivision = true,
  showSection = true,
}) {
  const filteredBranches = organizationId
    ? branches.filter((b) => String(b.organization_id) === String(organizationId))
    : branches;

  const filteredDivisions = branchId
    ? divisions.filter((d) => String(d.branch_id) === String(branchId))
    : [];

  const filteredSections = divisionId
    ? sections.filter((s) => String(s.division_id) === String(divisionId))
    : [];

  const handleOrgChange = (nextOrgId) => {
    const firstBranch = branches.find(
      (b) => String(b.organization_id) === String(nextOrgId)
    );
    onChange({
      organization_id: nextOrgId,
      branch_id: branchRequired && firstBranch ? String(firstBranch.branch_id) : "",
      division_id: "",
      section_id: "",
    });
  };

  const handleBranchChange = (nextBranchId) => {
    const matchedBranch = branches.find(
      (b) => String(b.branch_id) === String(nextBranchId)
    );
    onChange({
      organization_id: matchedBranch
        ? String(matchedBranch.organization_id)
        : organizationId,
      branch_id: nextBranchId,
      division_id: "",
      section_id: "",
    });
  };

  const handleDivisionChange = (nextDivisionId) => {
    onChange({
      organization_id: organizationId,
      branch_id: branchId,
      division_id: nextDivisionId,
      section_id: "",
    });
  };

  const handleSectionChange = (nextSectionId) => {
    onChange({
      organization_id: organizationId,
      branch_id: branchId,
      division_id: divisionId,
      section_id: nextSectionId,
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Organization (Level 1)
        </label>
        <select
          value={organizationId}
          onChange={(e) => handleOrgChange(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
        >
          <option value="">All Organizations</option>
          {organizations.map((org) => (
            <option key={org.organization_id} value={org.organization_id}>
              {org.organization_name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Head Office / Branch (Level 2)
        </label>
        <select
          required={branchRequired}
          value={branchId}
          onChange={(e) => handleBranchChange(e.target.value)}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
        >
          <option value="">{branchRequired ? "Select branch" : "None"}</option>
          {filteredBranches.map((b) => (
            <option key={b.branch_id} value={b.branch_id}>
              {b.branch_name} ({b.branch_type})
            </option>
          ))}
        </select>
      </div>

      {showDivision && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Division (Level 3)
          </label>
          <select
            value={divisionId}
            disabled={!branchId || filteredDivisions.length === 0}
            onChange={(e) => handleDivisionChange(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white disabled:bg-slate-50 disabled:text-slate-400"
          >
            <option value="">
              {!branchId
                ? "Select branch first"
                : filteredDivisions.length === 0
                  ? "No divisions"
                  : "None"}
            </option>
            {filteredDivisions.map((d) => (
              <option key={d.division_id} value={d.division_id}>
                {d.division_name}
              </option>
            ))}
          </select>
        </div>
      )}

      {showSection && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Section (Level 4)
          </label>
          <select
            value={sectionId}
            disabled={!divisionId || filteredSections.length === 0}
            onChange={(e) => handleSectionChange(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white disabled:bg-slate-50 disabled:text-slate-400"
          >
            <option value="">
              {!divisionId
                ? "Select division first"
                : filteredSections.length === 0
                  ? "No sections"
                  : "None"}
            </option>
            {filteredSections.map((s) => (
              <option key={s.section_id} value={s.section_id}>
                {s.section_name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

export default HierarchySelect;
