import mongoose from 'mongoose'

const { Schema } = mongoose

const AchievementSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    file: {
      fileId: String,
      filename: String,
      originalName: String,
      mimeType: String,
      size: Number,
    },
  },
  { _id: false }
)

/**
 * Who removed an application from the admin lists, and when.
 *
 * Deleting is reversible on purpose: an admin clearing obvious spam should not
 * be able to destroy a real applicant's submission and attachments with one
 * mis-click during the submission window. `deletedAt` null — or absent, which
 * is every application written before this existed — means live.
 *
 * Only a superadmin can erase the record for good, through the purge route.
 */
const DeletionSchema = new Schema(
  {
    id: { type: Schema.Types.ObjectId, ref: 'User' },
    name: String,
    email: String,
  },
  { _id: false }
)

const PersonalApplicationSchema = new Schema(
  {
    userType: { type: String, enum: ['self', 'referral'], required: true },
    referrer: {
      fullName: String,
      age: Number,
      gender: { type: String, enum: ['male', 'female'] },
      email: String,
      phone: String,
      nominationReason: String,
    },
    fullName: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 120 },
    gender: { type: String, enum: ['male', 'female'], required: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    tribeChecked: { type: Boolean, default: false },
    specificAffiliation: { type: String, default: '' },
    achievements: { type: [AchievementSchema], default: [] },
    submittedAt: { type: Date, default: Date.now },
    submittedFromIp: String,
    deletedAt: { type: Date, default: null },
    deletedBy: { type: DeletionSchema, default: null },
  },
  { timestamps: true, collection: 'personal_applications' }
)
PersonalApplicationSchema.index({ deletedAt: 1, createdAt: -1 })

const OrganizationApplicationSchema = new Schema(
  {
    organizationName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    organizationEmail: { type: String, required: true, trim: true, lowercase: true },
    organizationNumber: { type: String, required: true, trim: true },
    achievements: { type: [AchievementSchema], default: [] },
    submittedAt: { type: Date, default: Date.now },
    submittedFromIp: String,
    deletedAt: { type: Date, default: null },
    deletedBy: { type: DeletionSchema, default: null },
  },
  { timestamps: true, collection: 'organization_applications' }
)
OrganizationApplicationSchema.index({ deletedAt: 1, createdAt: -1 })

export const PersonalApplication = mongoose.model(
  'PersonalApplication',
  PersonalApplicationSchema
)
export const OrganizationApplication = mongoose.model(
  'OrganizationApplication',
  OrganizationApplicationSchema
)