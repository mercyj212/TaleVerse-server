import mongoose from 'mongoose';

const cameraKeyframeSchema = new mongoose.Schema({
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  z: { type: Number, default: 8 },
  lookAtX: { type: Number, default: 0 },
  lookAtY: { type: Number, default: 0 },
  lookAtZ: { type: Number, default: 0 },
  fov: { type: Number, default: 60 },
});

const sectionSchema = new mongoose.Schema({
  order: { type: Number, required: true },
    type: {
      type: String,
      enum: ['hero', 'text', 'split', 'fullscreen', 'chapter', 'quote', 'whisper', 'outro'],
      required: true,
    },
  headline: { type: String, trim: true },
  body: { type: String },
  backgroundImage: { type: String },
  cameraKeyframe: cameraKeyframeSchema,
  pinDuration: { type: Number, default: 0 },
});

const storySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: /^[a-z0-9-]+$/,
  },
  published: { type: Boolean, default: false },
  coverImage: { type: String },
  modelUrl: { type: String },         // Cloudinary .glb URL
  modelPublicId: { type: String },    // Cloudinary public ID for deletion
  sections: [sectionSchema],
}, { timestamps: true });

// Auto-generate slug from title if not provided
storySchema.pre('validate', async function () {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
  }
});

export const Story = mongoose.model('Story', storySchema);
