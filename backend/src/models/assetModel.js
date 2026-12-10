const pool = require("../config/db");

const getAllAssets = async ({ branch_id, asset_type, status, search } = {}) => {
  const conditions = [];
  const values = [];

  if (branch_id) {
    values.push(branch_id);
    conditions.push(`a.branch_id = $${values.length}`);
  }

  if (asset_type) {
    values.push(asset_type);
    conditions.push(`a.asset_type = $${values.length}`);
  }

  if (status) {
    values.push(status);
    conditions.push(`a.status = $${values.length}`);
  }

  if (search?.trim()) {
    values.push(`%${search.trim()}%`);
    const idx = values.length;
    conditions.push(
      `(a.asset_name ILIKE $${idx} OR a.serial_number ILIKE $${idx} OR a.brand ILIKE $${idx} OR a.model ILIKE $${idx})`
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT
       a.*,
       b.organization_id,
       o.organization_name,
       b.branch_name,
       b.branch_code,
       d.division_name,
       s.section_name
     FROM assets a
     JOIN branches b ON a.branch_id = b.branch_id
     JOIN organizations o ON b.organization_id = o.organization_id
     LEFT JOIN divisions d ON a.division_id = d.division_id
     LEFT JOIN sections s ON a.section_id = s.section_id
     ${whereClause}
     ORDER BY a.asset_id`,
    values
  );

  return result.rows;
};

const getAssetById = async (id) => {
  const result = await pool.query(
    `SELECT
       a.*,
       b.organization_id,
       o.organization_name,
       b.branch_name,
       b.branch_code,
       d.division_name,
       s.section_name
     FROM assets a
     JOIN branches b ON a.branch_id = b.branch_id
     JOIN organizations o ON b.organization_id = o.organization_id
     LEFT JOIN divisions d ON a.division_id = d.division_id
     LEFT JOIN sections s ON a.section_id = s.section_id
     WHERE a.asset_id = $1`,
    [id]
  );

  return result.rows[0];
};

const createAsset = async (data) => {
  const {
    branch_id,
    division_id,
    section_id,
    asset_name,
    asset_type = "Other",
    serial_number,
    brand,
    model,
    purchase_date,
    warranty_until,
    status = "Active",
    notes,
  } = data;

  const result = await pool.query(
    `INSERT INTO assets
       (branch_id, division_id, section_id, asset_name, asset_type, serial_number, brand, model,
        purchase_date, warranty_until, status, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     RETURNING *`,
    [
      branch_id,
      division_id || null,
      section_id || null,
      asset_name,
      asset_type,
      serial_number || null,
      brand || null,
      model || null,
      purchase_date || null,
      warranty_until || null,
      status,
      notes || null,
    ]
  );

  return result.rows[0];
};

const updateAsset = async (id, data) => {
  const {
    branch_id,
    division_id,
    section_id,
    asset_name,
    asset_type,
    serial_number,
    brand,
    model,
    purchase_date,
    warranty_until,
    status,
    notes,
  } = data;

  const result = await pool.query(
    `UPDATE assets
     SET branch_id = $1,
         division_id = $2,
         section_id = $3,
         asset_name = $4,
         asset_type = $5,
         serial_number = $6,
         brand = $7,
         model = $8,
         purchase_date = $9,
         warranty_until = $10,
         status = $11,
         notes = $12
     WHERE asset_id = $13
     RETURNING *`,
    [
      branch_id,
      division_id || null,
      section_id || null,
      asset_name,
      asset_type,
      serial_number || null,
      brand || null,
      model || null,
      purchase_date || null,
      warranty_until || null,
      status,
      notes || null,
      id,
    ]
  );

  return result.rows[0];
};

const deleteAsset = async (id) => {
  const result = await pool.query(
    `DELETE FROM assets
     WHERE asset_id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};

module.exports = {
  getAllAssets,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset,
};

