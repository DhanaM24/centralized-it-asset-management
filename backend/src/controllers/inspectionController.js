const inspectionModel = require("../models/inspectionModel");
const issueModel = require("../models/issueModel");
const { notifyUsers, notifyStaff } = require("../services/notificationService");

const getInspections = async (req, res) => {
  try {
    const filters = {
      issue_id: req.query.issue_id,
      branch_id: req.user.role === "Branch User" ? req.user.branch_id : req.query.branch_id,
    };

    const inspections = await inspectionModel.getAllInspections(filters);
    res.json(inspections);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve inspections" });
  }
};

const addInspection = async (req, res) => {
  try {
    const { issue_id, findings, repair_required = true } = req.body;

    if (!issue_id || !findings?.trim()) {
      return res.status(400).json({ message: "Issue and inspection findings are required" });
    }

    const issue = await issueModel.getIssueById(issue_id);
    if (!issue) {
      return res.status(404).json({ message: "Related issue not found" });
    }

    if (issue.status === "Closed") {
      return res.status(400).json({ message: "Cannot inspect a closed issue" });
    }

    const needsRepair = repair_required !== false && repair_required !== "false";

    const inspection = await inspectionModel.createInspection({
      issue_id,
      inspected_by: req.user.user_id,
      findings: findings.trim(),
      repair_required: needsRepair,
    });

    const nextStatus = needsRepair ? "Inspected" : "Resolved";
    await issueModel.updateIssueStatus(issue_id, nextStatus);

    const summary = needsRepair
      ? "Head Office IT inspected this hardware and a repair is required."
      : "Head Office IT inspected this hardware. No repair is required and the issue was resolved.";

    await notifyUsers({
      userIds: [issue.reported_by],
      title: needsRepair ? "Inspection complete — repair required" : "Inspection complete — no repair needed",
      message: `${issue.issue_title}: ${summary}`,
      type: "inspection",
      related_issue_id: issue.issue_id,
      excludeUserId: req.user.user_id,
    });

    await notifyStaff({
      title: `Inspection recorded: ${issue.issue_title}`,
      message: needsRepair
        ? "Repair is required. Assign a technician when ready."
        : "No repair required. Issue marked as resolved.",
      type: "inspection",
      related_issue_id: issue.issue_id,
      excludeUserId: req.user.user_id,
    });

    res.status(201).json({
      message: "Inspection recorded successfully",
      inspection,
      issue_status: nextStatus,
    });
  } catch (error) {
    console.error(error);

    if (error.code === "23503") {
      return res.status(400).json({ message: "Invalid issue reference" });
    }

    res.status(500).json({ message: "Failed to record inspection" });
  }
};

module.exports = {
  getInspections,
  addInspection,
};
