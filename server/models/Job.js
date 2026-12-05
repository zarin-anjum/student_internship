import mongoose from 'mongoose'

const jobSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: true },

    title: { type: String, required: true },
    description: { type: String, required: true },
    domain: { type: String, required: true }, 
    location: { type: String, required: true },
    requiredSkills: { type: [String], required: true },
    deadline: { type: Date, required: true },

    isOpen: { type: Boolean, default: true }, 
  },
  { timestamps: true }
)

const Job = mongoose.model('Job', jobSchema)
export default Job