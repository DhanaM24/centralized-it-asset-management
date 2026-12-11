const pool = require("../config/db");

const INSPECTION_SELECT = `
  SELECT
    ins.*,
    u.full_name AS inspected_by_name,
    i.issue_title,
    i.branch_id,
    i.status AS issue_status
  FROM inspections ins
  JOIN issues i ON ins.issue_id = i.issue_id
  LEFT JOIN users u ON ins.inspected_by = u.user_id
`;

const getAllInspections = async ({ issue_id, branch_id } = {}) => {
  const conditions = [];
  const values = [];

  if (issue_id) {
    values.push(issue_id);
    conditions.push(`ins.issue_id = $${values.length}`);
  }

  if (branch_id) {
    values.push(branch_id);
    conditions.push(`i.branch_id = $${values.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `${INSPECTION_SELECT}
     ${whereClause}
     ORDER BY ins.inspected_at DESC, ins.inspection_id DESC`,
    values
  );

  return result.rows;
};

const getInspectionById = async (id) => {
  const result = await pool.query(
    `${INSPECTION_SELECT}
     WHERE ins.inspection_id = $1`,
    [id]
  );
  return result.rows[0];
};

const createInspection = async ({ issue_id, inspected_by, findings, repair_required = true }) => {
  const result = await pool.query(
    `INSERT INTO inspections (issue_id, inspected_by, findings, repair_required)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [issue_id, inspected_by || null, findings, repair_required]
  );
  return result.rows[0];
};

module.exports = {
  getAllInspections,
  getInspectionById,
  createInspection,
};
