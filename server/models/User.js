import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, unique: true }, // Firebase UID
    email: { type: String, required: true, unique: true },
    role: { type: String, enum: ['student', 'company', 'faculty'], required: true },

    // Student & Faculty fields
    fullName: { type: String },
    university: { type: String },
    department: { type: String },
    idNumber: { type: String },

    // Student-specific
    skills: { type: [String], default: [] },
    cvUrl: { type: String },

    // Company-specific
    companyName: { type: String },
    industry: { type: String },
    website: { type: String },
    contactPerson: { type: String },
    isVerified: { type: Boolean, default: false },

    // Faculty endorsements received (students only)
    endorsements: [
      {
        facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        facultyName: { type: String },
        skill: { type: String },
        endorsedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
)

const User = mongoose.model('User', userSchema)
export default User