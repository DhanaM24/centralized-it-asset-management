const divisionModel = require("../models/divisionModel");

const getDivisions = async (req, res) => {
  try {
    const divisions = await divisionModel.getAllDivisions(req.query.branch_id);
    res.json(divisions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve divisions" });
  }
};

const getDivision = async (req, res) => {
  try {
    const division = await divisionModel.getDivisionById(req.params.id);
    if (!division) {
      return res.status(404).json({ message: "Division not found" });
    }
    res.json(division);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve division" });
  }
};

const addDivision = async (req, res) => {
  try {
    const { branch_id, division_name, address } = req.body;
    if (!branch_id || !division_name?.trim()) {
      return res.status(400).json({
        message: "Branch / Head Office and division name are required",
      });
    }

    const division = await divisionModel.createDivision({
      branch_id,
      division_name: division_name.trim(),
      address: address?.trim(),
    });

    res.status(201).json({
      message: "Division created successfully",
      division,
    });
  } catch (error) {
    console.error(error);
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Division already exists under this branch",
      });
    }
    if (error.code === "23503") {
      return res.status(400).json({ message: "Selected branch does not exist" });
    }
    res.status(500).json({ message: "Failed to create division" });
  }
};

const editDivision = async (req, res) => {
  try {
    const { branch_id, division_name, address } = req.body;
    if (!branch_id || !division_name?.trim()) {
      return res.status(400).json({
        message: "Branch / Head Office and division name are required",
      });
    }

    const division = await divisionModel.updateDivision(req.params.id, {
      branch_id,
      division_name: division_name.trim(),
      address: address?.trim(),
    });

    if (!division) {
      return res.status(404).json({ message: "Division not found" });
    }

    res.json({
      message: "Division updated successfully",
      division,
    });
  } catch (error) {
    console.error(error);
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Division already exists under this branch",
      });
    }
    if (error.code === "23503") {
      return res.status(400).json({ message: "Selected branch does not exist" });
    }
    res.status(500).json({ message: "Failed to update division" });
  }
};

const removeDivision = async (req, res) => {
  try {
    const division = await divisionModel.deleteDivision(req.params.id);
    if (!division) {
      return res.status(404).json({ message: "Division not found" });
    }
    res.json({ message: "Division deleted successfully", division });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete division" });
  }
};

module.exports = {
  getDivisions,
  getDivision,
  addDivision,
  editDivision,
  removeDivision,
};
