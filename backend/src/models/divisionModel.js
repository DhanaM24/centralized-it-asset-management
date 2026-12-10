const pool = require("../config/db");

const getAllDivisions = async (branchId) => {
  const values = [];
  let whereClause = "";

  if (branchId) {
    values.push(branchId);
    whereClause = "WHERE d.branch_id = $1";
  }

  const result = await pool.query(
    `SELECT
       d.*,
       b.branch_name,
       b.branch_code,
       b.organization_id,
       o.organization_name
     FROM divisions d
     JOIN branches b ON d.branch_id = b.branch_id
     JOIN organizations o ON b.organization_id = o.organization_id
     ${whereClause}
     ORDER BY d.division_id`,
    values
  );

  return result.rows;
};

const getDivisionById = async (id) => {
  const result = await pool.query(
    `SELECT
       d.*,
       b.branch_name,
       b.branch_code,
       b.organization_id,
       o.organization_name
     FROM divisions d
     JOIN branches b ON d.branch_id = b.branch_id
     JOIN organizations o ON b.organization_id = o.organization_id
     WHERE d.division_id = $1`,
    [id]
  );

  return result.rows[0];
};

const createDivision = async ({ branch_id, division_name, address }) => {
  const result = await pool.query(
    `INSERT INTO divisions (branch_id, division_name, address)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [branch_id, division_name, address || null]
  );

  return result.rows[0];
};

const updateDivision = async (id, { branch_id, division_name, address }) => {
  const result = await pool.query(
    `UPDATE divisions
     SET branch_id = $1,
         division_name = $2,
         address = $3
     WHERE division_id = $4
     RETURNING *`,
    [branch_id, division_name, address || null, id]
  );

  return result.rows[0];
};

const deleteDivision = async (id) => {
  const result = await pool.query(
    `DELETE FROM divisions
     WHERE division_id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  getAllDivisions,
  getDivisionById,
  createDivision,
  updateDivision,
  deleteDivision,
};
