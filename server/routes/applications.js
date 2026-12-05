import express from "express";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import { verifyToken, requireCompany, requireVerifiedCompany } from "../middleware/auth.js";

const router = express.Router();

// ── Skill Gap Analyzer
// GET /api/applications/gap/:jobId
router.get("/gap/:jobId", verifyToken, async (req, res) => {
  try {
    const student = await User.findOne({ uid: req.user.uid });
    if (!student || student.role !== "student") {
      return res
        .status(403)
        .json({ message: "Only students can run skill gap analysis" });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const studentSkills = student.skills.map((s) => s.toLowerCase());
    const requiredSkills = job.requiredSkills.map((s) => s.toLowerCase());

    const matchedSkills = requiredSkills.filter((s) =>
      studentSkills.some((us) => us.includes(s) || s.includes(us)),
    );
    const missingSkills = requiredSkills.filter(
      (s) => !studentSkills.some((us) => us.includes(s) || s.includes(us)),
    );
    const matchScore = Math.round(
      (matchedSkills.length / requiredSkills.length) * 100,
    );

    res.json({
      jobId: job._id,
      jobTitle: job.title,
      matchScore,
      matchedSkills: matchedSkills,
      missingSkills: missingSkills,
      totalRequired: requiredSkills.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Applications
// POST /api/applications — student submits application
router.post("/", verifyToken, async (req, res) => {
  try {
    const student = await User.findOne({ uid: req.user.uid });
    if (!student || student.role !== "student") {
      return res.status(403).json({ message: "Only students can apply" });
    }

    const job = await Job.findById(req.body.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (!job.isOpen)
      return res.status(400).json({ message: "This listing is closed" });
    const company = await User.findById(job.companyId);
    if (!company?.isVerified) {
      return res
        .status(400)
        .json({ message: "This company is not currently verified" });
    }
    const studentSkills = student.skills.map((s) => s.toLowerCase());
    const requiredSkills = job.requiredSkills.map((s) => s.toLowerCase());

    const matchedSkills = requiredSkills.filter((skill) =>
      studentSkills.some(
        (studentSkill) =>
          studentSkill.includes(skill) || skill.includes(studentSkill),
      ),
    );

    const missingSkills = requiredSkills.filter(
      (skill) =>
        !studentSkills.some(
          (studentSkill) =>
            studentSkill.includes(skill) || skill.includes(studentSkill),
        ),
    );

    const matchScore = Math.round(
      (matchedSkills.length / requiredSkills.length) * 100,
    );

    const application = await Application.create({
      jobId: job._id,
      studentId: student._id,
      companyId: job.companyId,
      matchScore,
      missingSkills,
    });

    res.status(201).json(application);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "You have already applied for this job" });
    }
    res.status(500).json({ message: error.message });
  }
});

// GET /api/applications/my
router.get("/my", verifyToken, async (req, res) => {
  try {
    const student = await User.findOne({ uid: req.user.uid });
    const applications = await Application.find({ studentId: student._id })
      .populate("jobId", "title companyName domain location deadline")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/applications/company
router.get("/company", verifyToken, async (req, res) => {
  try {
    const company = await User.findOne({ uid: req.user.uid });

    if (!company || company.role !== "company") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const applications = await Application.find({
      companyId: company._id,
    })
      .populate("studentId", "fullName")
      .populate("jobId", "title")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/applications/job/:jobId
router.get(
  "/job/:jobId",
  verifyToken,
  requireCompany,
  async (req, res) => {
    try {
      const job = await Job.findById(req.params.jobId);
      if (!job) return res.status(404).json({ message: "Listing not found" });
      if (job.companyId.toString() !== req.company._id.toString()) {
        return res
          .status(403)
          .json({ message: "Not authorized to view these applicants" });
      }

      const applications = await Application.find({ jobId: req.params.jobId })
        .populate(
          "studentId",
          "fullName email university department skills endorsements",
        )
        .sort({ matchScore: -1 });

      res.json(applications);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

// PUT /api/applications/:id/status
router.put(
  "/:id/status",
  verifyToken,
  requireVerifiedCompany,
  async (req, res) => {
    try {
      const { status, feedback } = req.body;

      const application = await Application.findById(req.params.id);
      if (!application)
        return res.status(404).json({ message: "Application not found" });
      if (application.companyId.toString() !== req.company._id.toString()) {
        return res
          .status(403)
          .json({ message: "Not authorized to update this application" });
      }

      application.status = status;
      if (feedback !== undefined) application.feedback = feedback
      await application.save();

      res.json(application);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

// DELETE /api/applications/:id
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const student = await User.findOne({ uid: req.user.uid });
    const application = await Application.findById(req.params.id);

    if (!application)
      return res.status(404).json({ message: "Application not found" });
    if (application.studentId.toString() !== student._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: "Application withdrawn" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
