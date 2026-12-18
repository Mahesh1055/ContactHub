import mongoose from 'mongoose';

export const CONTACT_CATEGORIES = ['personal', 'work', 'family', 'other'];

const contactSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    company: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    jobTitle: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    category: {
      type: String,
      enum: CONTACT_CATEGORIES,
      default: 'personal',
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

contactSchema.index({ user: 1, deletedAt: 1, name: 1 });
contactSchema.index({ user: 1, deletedAt: 1, category: 1, isFavorite: 1 });

export default mongoose.model('Contact', contactSchema);
