import express from 'express'
import User from '../models/User.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

const verifyFaculty = async (req, res, next) => {
  try {
    const faculty = await User.findOne({ uid: req.user.uid });

    if (!faculty || faculty.role !== "faculty") {
      return res.status(403).json({
        message: "Faculty access only",
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// POST /api/users/register
router.post('/register', verifyToken, async (req, res) => {
  try {
    const { role, fullName, university, department, idNumber,
            companyName, industry, website, contactPerson } = req.body

    const existingUser = await User.findOne({ uid: req.user.uid })
    if (existingUser) {
      return res.status(400).json({ message: 'User already registered' })
    }

    const user = await User.create({
      uid: req.user.uid,
      email: req.user.email,
      role,
      fullName, university, department, idNumber,
      companyName, industry, website, contactPerson,
    })

    res.status(201).json({ message: 'User registered successfully', user })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// GET /api/users/me — get logged-in user's profile
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.user.uid })
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// PUT /api/users/me — update profile
router.put('/me', verifyToken, async (req, res) => {
  try {
    const updates = req.body
    const user = await User.findOneAndUpdate(
      { uid: req.user.uid },
      updates,
      { new: true }
    )
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// DELETE /api/users/me — delete own account
router.delete('/me', verifyToken, async (req, res) => {
  try {
    await User.findOneAndDelete({ uid: req.user.uid })
    res.json({ message: 'Account deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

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
        { new: true }
      );

      res.json(company);
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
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
        { new: true }
      );

      res.json(company);
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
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
router.get('/faculty/dashboard', verifyToken, async (req, res) => {
  try {
    const faculty = await User.findOne({ uid: req.user.uid })

    if (!faculty || faculty.role !== 'faculty') {
      return res.status(403).json({ message: 'Unauthorized' })
    }

    // Statistics
    const activeListings = await Job.countDocuments({ isOpen: true })

    const pendingCompaniesCount = await User.countDocuments({
      role: 'company',
      isVerified: false,
    })

    const applications = await Application.find()

    const placedStudents = applications.filter(
      app => app.status === 'accepted'
    ).length

    const averageMatch =
      applications.length === 0
        ? 0
        : Math.round(
            applications.reduce(
              (sum, app) => sum + app.matchScore,
              0
            ) / applications.length
          )

    // Top hiring companies
    const jobs = await Job.find()

    const companyMap = {}

    jobs.forEach(job => {
      if (!companyMap[job.companyName]) {
        companyMap[job.companyName] = {
          name: job.companyName,
          placements: 0,
          domain: job.domain,
        }
      }
    })

    applications.forEach(app => {
      if (app.status === 'accepted' && app.jobId) {
        const job = jobs.find(
          j => j._id.toString() === app.jobId.toString()
        )

        if (job && companyMap[job.companyName]) {
          companyMap[job.companyName].placements++
        }
      }
    })

    const topCompanies = Object.values(companyMap)
      .sort((a, b) => b.placements - a.placements)
      .slice(0, 5)

    // Skill gaps
    const skillMap = {}

    applications.forEach(app => {
      app.missingSkills.forEach(skill => {
        skillMap[skill] = (skillMap[skill] || 0) + 1
      })
    })

    const skillGaps = Object.entries(skillMap)
      .map(([skill, count]) => ({
        skill,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    // Pending companies
    const pendingCompanies = await User.find({
      role: 'company',
      isVerified: false,
    })
      .select('companyName industry createdAt')
      .limit(5)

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
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router