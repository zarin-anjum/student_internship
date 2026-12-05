import express from "express";
import Job from "../models/Job.js";
import User from "../models/User.js";
import { verifyToken, requireCompany, requireVerifiedCompany } from "../middleware/auth.js";
import Application from "../models/Application.js";

const router = express.Router();

// GET /api/jobs — get all open listings
router.get("/", async (req, res) => {
  try {
    const { domain, search } = req.query;

    // only show listings from companies that are currently verified
    const verifiedIds = await User.distinct("_id", {
      role: "company",
      isVerified: true,
    });
    const filter = { isOpen: true, companyId: { $in: verifiedIds } };

    if (domain) filter.domain = domain;
    if (search) filter.title = { $regex: search, $options: "i" };

    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/jobs/company
router.get("/company", verifyToken,  requireCompany, async (req, res) => {
  try {
    const company = await User.findOne({ uid: req.user.uid });

    if (!company || company.role !== "company") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const jobs = await Job.find({ companyId: company._id }).lean();

    for (const job of jobs) {
      job.applicantCount = await Application.countDocuments({
        jobId: job._id,
      });
    }

    res.json(jobs);

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
    if (!job) return res.status(404).json({ message: 'Listing not found' })

    const company = await User.findById(job.companyId)
    if (!company?.isVerified) {
      return res.status(404).json({ message: 'Listing not found' })
    }

    res.json(job)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// POST /api/jobs
router.post("/", verifyToken, requireVerifiedCompany, async (req, res) => {
  try {
    const job = await Job.create({
      ...req.body,
      companyId: req.company._id,
      companyName: req.company.companyName,
    });
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/jobs/:id
router.put("/:id", verifyToken, requireVerifiedCompany, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Listing not found" });
    if (job.companyId.toString() !== req.company._id.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorized to edit this listing" });
    }

    const { companyId, companyName, ...updates } = req.body;
    const updated = await Job.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/jobs/:id
router.delete("/:id", verifyToken, requireVerifiedCompany, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Listing not found" });
    if (job.companyId.toString() !== req.company._id.toString()) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this listing" });
    }

    await Application.deleteMany({ jobId: job._id })
    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: "Listing deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
