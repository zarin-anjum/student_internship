import { adminAuth } from '../config/firebase.js'
import User from '../models/User.js'

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: no token provided' })
  }

  const token = authHeader.split('Bearer ')[1]

  try {
    const decoded = await adminAuth.verifyIdToken(token)
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Unauthorized: invalid token' })
  }
}

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.userProfile || !roles.includes(req.userProfile.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' })
    }
    next()
  }
}

// Logged-in company, verified or not. Use for read-only routes.
const requireCompany = async (req, res, next) => {
  try {
    const company = await User.findOne({ uid: req.user.uid })

    if (!company || company.role !== 'company') {
      return res.status(403).json({ message: 'Company access only' })
    }

    req.company = company
    next()
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Logged-in company that is verified. Use for anything that changes data.
const requireVerifiedCompany = (req, res, next) => {
  requireCompany(req, res, () => {
    if (!req.company.isVerified) {
      return res.status(403).json({
        message: 'Your company is not verified. You can view your data but cannot make changes.',
      })
    }
    next()
  })
}

export { verifyToken, requireRole, requireCompany, requireVerifiedCompany }