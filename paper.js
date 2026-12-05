import mongoose from 'mongoose';

export const CATEGORIES = [
  'Space', 'Medicine', 'Artificial Intelligence', 'Biology',
  'Physics', 'Climate', 'Engineering', 'Other'
];

const paperSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 200 },
    authors: { type: [String], validate: (a) => a.length > 0 },
    abstract: { type: String, required: true, trim: true, minlength: 30, maxlength: 3000 },
    category: { type: String, enum: CATEGORIES, default: 'Other', index: true },
    tags: { type: [String], default: [], index: true },
    year: { type: Number, min: 1900, max: new Date().getFullYear() + 1 },
    sourceUrl: { type: String, trim: true },
    doi: { type: String, trim: true },
    submittedBy: { type: String, trim: true, default: 'Anonymous', maxlength: 80 },
    likes: { type: Number, default: 0 },
    isSample: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model('Paper', paperSchema);