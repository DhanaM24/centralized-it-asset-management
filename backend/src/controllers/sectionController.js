const sectionModel = require("../models/sectionModel");

const getSections = async (req, res) => {
  try {
    const sections = await sectionModel.getAllSections(req.query.division_id);
    res.json(sections);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve sections" });
  }
};

const getSection = async (req, res) => {
  try {
    const section = await sectionModel.getSectionById(req.params.id);
    if (!section) {
      return res.status(404).json({ message: "Section not found" });
    }
    res.json(section);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve section" });
  }
};

const addSection = async (req, res) => {
  try {
    const { division_id, section_name, address } = req.body;
    if (!division_id || !section_name?.trim()) {
      return res.status(400).json({
        message: "Division and section name are required",
      });
    }

    const section = await sectionModel.createSection({
      division_id,
      section_name: section_name.trim(),
      address: address?.trim(),
    });

    res.status(201).json({
      message: "Section created successfully",
      section,
    });
  } catch (error) {
    console.error(error);
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Section already exists under this division",
      });
    }
    if (error.code === "23503") {
      return res.status(400).json({ message: "Selected division does not exist" });
    }
    res.status(500).json({ message: "Failed to create section" });
  }
};

const editSection = async (req, res) => {
  try {
    const { division_id, section_name, address } = req.body;
    if (!division_id || !section_name?.trim()) {
      return res.status(400).json({
        message: "Division and section name are required",
      });
    }

    const section = await sectionModel.updateSection(req.params.id, {
      division_id,
      section_name: section_name.trim(),
      address: address?.trim(),
    });

    if (!section) {
      return res.status(404).json({ message: "Section not found" });
    }

    res.json({
      message: "Section updated successfully",
      section,
    });
  } catch (error) {
    console.error(error);
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Section already exists under this division",
      });
    }
    if (error.code === "23503") {
      return res.status(400).json({ message: "Selected division does not exist" });
    }
    res.status(500).json({ message: "Failed to update section" });
  }
};

const removeSection = async (req, res) => {
  try {
    const section = await sectionModel.deleteSection(req.params.id);
    if (!section) {
      return res.status(404).json({ message: "Section not found" });
    }
    res.json({ message: "Section deleted successfully", section });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete section" });
  }
};

module.exports = {
  getSections,
  getSection,
  addSection,
  editSection,
  removeSection,
};
