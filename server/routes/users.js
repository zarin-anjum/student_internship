import express from "express";
import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

const verifyFaculty = async (req, res, next) => {
  try {
    const faculty = await User.findOne({ uid: req.user.uid });

    if (!faculty || faculty.role !== "faculty") {
      return res.status(403).json({
        message: "Faculty access only",
      });
    }

    req.faculty = faculty;
    next();
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// POST /api/users/register
router.post("/register", verifyToken, async (req, res) => {
  try {
    const {
      role,
      fullName,
      university,
      department,
      idNumber,
      companyName,
      industry,
      website,
      contactPerson,
    } = req.body;

    const existingUser = await User.findOne({ uid: req.user.uid });
    if (existingUser) {
      return res.status(400).json({ message: "User already registered" });
    }

    const user = await User.create({
      uid: req.user.uid,
      email: req.user.email,
      role,
      fullName,
      university,
      department,
      idNumber,
      companyName,
      industry,
      website,
      contactPerson,
    });

    res.status(201).json({ message: "User registered successfully", user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/me — get logged-in user's profile
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.user.uid });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/me", verifyToken, async (req, res) => {
  try {
    const allowed = [
      "fullName",
      "university",
      "department",
      "idNumber",
      "skills",
      "cvUrl",
      "companyName",
      "industry",
      "website",
      "contactPerson",
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const user = await User.findOneAndUpdate({ uid: req.user.uid }, updates, {
      new: true,
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/users/me — delete own account
router.delete("/me", verifyToken, async (req, res) => {
  try {
    await User.findOneAndDelete({ uid: req.user.uid });
    res.json({ message: "Account deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/companies
router.get("/companies", verifyToken, verifyFaculty, async (req, res) => {
  try {
    const companies = await User.find({
      role: "company",
    }).sort({ createdAt: -1 });

    res.json(companies);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// PUT /api/users/company/:id/approve
router.put(
  "/company/:id/approve",
  verifyToken,
  verifyFaculty,
  async (req, res) => {
    try {
      const company = await User.findByIdAndUpdate(
        req.params.id,
        {
          isVerified: true,
        },
        { new: true },
      );

      res.json(company);
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  },
);

// PUT /api/users/company/:id/reject
router.put(
  "/company/:id/reject",
  verifyToken,
  verifyFaculty,
  async (req, res) => {
    try {
      const company = await User.findByIdAndUpdate(
        req.params.id,
        {
          isVerified: false,
        },
        { new: true },
      );

      res.json(company);
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  },
);

// GET /api/users/students
router.get("/students", verifyToken, async (req, res) => {
  try {
    const faculty = await User.findOne({ uid: req.user.uid });

    if (!faculty || faculty.role !== "faculty") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const students = await User.find({ role: "student" })
      .select("-uid")
      .sort({ fullName: 1 });

    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/admin/stats
router.get("/admin/stats", verifyToken, async (req, res) => {
  try {
    const faculty = await User.findOne({ uid: req.user.uid });

    if (!faculty || faculty.role !== "faculty") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const totalStudents = await User.countDocuments({ role: "student" });

    const totalCompanies = await User.countDocuments({
      role: "company",
    });

    const verifiedCompanies = await User.countDocuments({
      role: "company",
      isVerified: true,
    });

    const pendingCompanies = await User.countDocuments({
      role: "company",
      isVerified: false,
    });

    const recentCompanies = await User.find({
      role: "company",
      isVerified: false,
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalStudents,
      totalCompanies,
      verifiedCompanies,
      pendingCompanies,
      recentCompanies,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

// GET /api/users/faculty/dashboard
router.get("/faculty/dashboard", verifyToken, async (req, res) => {
  try {
    const faculty = await User.findOne({ uid: req.user.uid });

    if (!faculty || faculty.role !== "faculty") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Statistics
    const activeListings = await Job.countDocuments({ isOpen: true });

    const pendingCompaniesCount = await User.countDocuments({
      role: "company",
      isVerified: false,
    });

    const applications = await Application.find();

    const placedStudents = applications.filter(
      (app) => app.status === "accepted",
    ).length;

    const averageMatch =
      applications.length === 0
        ? 0
        : Math.round(
            applications.reduce((sum, app) => sum + app.matchScore, 0) /
              applications.length,
          );

    // Top hiring companies
    const jobs = await Job.find();

    const companyMap = {};

    jobs.forEach((job) => {
      if (!companyMap[job.companyName]) {
        companyMap[job.companyName] = {
          name: job.companyName,
          placements: 0,
          domain: job.domain,
        };
      }
    });

    applications.forEach((app) => {
      if (app.status === "accepted" && app.jobId) {
        const job = jobs.find((j) => j._id.toString() === app.jobId.toString());

        if (job && companyMap[job.companyName]) {
          companyMap[job.companyName].placements++;
        }
      }
    });

    const topCompanies = Object.values(companyMap)
      .sort((a, b) => b.placements - a.placements)
      .slice(0, 5);

    // Skill gaps
    const skillMap = {};

    applications.forEach((app) => {
      app.missingSkills.forEach((skill) => {
        skillMap[skill] = (skillMap[skill] || 0) + 1;
      });
    });

    const skillGaps = Object.entries(skillMap)
      .map(([skill, count]) => ({
        skill,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Pending companies
    const pendingCompanies = await User.find({
      role: "company",
      isVerified: false,
    })
      .select("companyName industry createdAt")
      .limit(5);

    res.json({
      stats: {
        placedStudents,
        activeListings,
        averageMatch,
        pendingCompanies: pendingCompaniesCount,
      },

      topCompanies,

      skillGaps,

      pendingCompanies,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/all — faculty sees every registered user
router.get("/all", verifyToken, verifyFaculty, async (req, res) => {
  try {
    const users = await User.find().select("-uid").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/users/students/:id/endorse — faculty endorses one of a student's skills
router.post(
  "/students/:id/endorse",
  verifyToken,
  verifyFaculty,
  async (req, res) => {
    try {
      const { skill } = req.body;
      if (!skill) return res.status(400).json({ message: "Skill is required" });

      const student = await User.findById(req.params.id);
      if (!student || student.role !== "student") {
        return res.status(404).json({ message: "Student not found" });
      }

      const listed = student.skills.find(
        (s) => s.toLowerCase() === skill.toLowerCase(),
      );
      if (!listed) {
        return res
          .status(400)
          .json({ message: "The student has not listed this skill" });
      }

      const already = student.endorsements.some(
        (e) =>
          e.skill.toLowerCase() === listed.toLowerCase() &&
          e.facultyId?.toString() === req.faculty._id.toString(),
      );
      if (already) {
        return res
          .status(400)
          .json({ message: "You have already endorsed this skill" });
      }

      student.endorsements.push({
        facultyId: req.faculty._id,
        facultyName: req.faculty.fullName,
        skill: listed,
      });
      await student.save();

      res.status(201).json({ endorsements: student.endorsements });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

// DELETE /api/users/students/:id/endorse/:endorsementId — remove your own endorsement
router.delete(
  "/students/:id/endorse/:endorsementId",
  verifyToken,
  verifyFaculty,
  async (req, res) => {
    try {
      const student = await User.findById(req.params.id);
      if (!student || student.role !== "student") {
        return res.status(404).json({ message: "Student not found" });
      }

      const endorsement = student.endorsements.id(req.params.endorsementId);
      if (!endorsement) {
        return res.status(404).json({ message: "Endorsement not found" });
      }
      if (endorsement.facultyId?.toString() !== req.faculty._id.toString()) {
        return res
          .status(403)
          .json({ message: "You can only remove your own endorsements" });
      }

      student.endorsements.pull(req.params.endorsementId);
      await student.save();

      res.json({ endorsements: student.endorsements });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

export default router;
