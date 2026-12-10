const pool = require("../config/db");

const getAllSections = async (divisionId) => {
  const values = [];
  let whereClause = "";

  if (divisionId) {
    values.push(divisionId);
    whereClause = "WHERE s.division_id = $1";
  }

  const result = await pool.query(
    `SELECT
       s.*,
       d.division_name,
       d.branch_id,
       b.branch_name,
       b.organization_id,
       o.organization_name
     FROM sections s
     JOIN divisions d ON s.division_id = d.division_id
     JOIN branches b ON d.branch_id = b.branch_id
     JOIN organizations o ON b.organization_id = o.organization_id
     ${whereClause}
     ORDER BY s.section_id`,
    values
  );

  return result.rows;
};

const getSectionById = async (id) => {
  const result = await pool.query(
    `SELECT
       s.*,
       d.division_name,
       d.branch_id,
       b.branch_name,
       b.organization_id,
       o.organization_name
     FROM sections s
     JOIN divisions d ON s.division_id = d.division_id
     JOIN branches b ON d.branch_id = b.branch_id
     JOIN organizations o ON b.organization_id = o.organization_id
     WHERE s.section_id = $1`,
    [id]
  );

  return result.rows[0];
};

const createSection = async ({ division_id, section_name, address }) => {
  const result = await pool.query(
    `INSERT INTO sections (division_id, section_name, address)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [division_id, section_name, address || null]
  );

  return result.rows[0];
};

const updateSection = async (id, { division_id, section_name, address }) => {
  const result = await pool.query(
    `UPDATE sections
     SET division_id = $1,
         section_name = $2,
         address = $3
     WHERE section_id = $4
     RETURNING *`,
    [division_id, section_name, address || null, id]
  );

  return result.rows[0];
};

const deleteSection = async (id) => {
  const result = await pool.query(
    `DELETE FROM sections
     WHERE section_id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  getAllSections,
  getSectionById,
  createSection,
  updateSection,
  deleteSection,
};
