import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IBlog extends Document {
  _id: mongoose.Types.ObjectId
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage: string
  coverImageKey?: string
  author: mongoose.Types.ObjectId
  category: 'trading' | 'forex' | 'gold' | 'risk-management' | 'prop-firm' | 'crypto' | 'news' | 'education'
  tags: string[]
  status: 'draft' | 'published' | 'archived'
  publishedAt?: Date
  seo: {
    metaTitle?: string
    metaDescription?: string
    ogImage?: string
    keywords?: string[]
    canonicalUrl?: string
  }
  views: number
  readTime: number
  isAIGenerated: boolean
  createdAt: Date
  updatedAt: Date
}

const BlogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImage: { type: String, required: true },
    coverImageKey: { type: String },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
      type: String,
      enum: ['trading', 'forex', 'gold', 'risk-management', 'prop-firm', 'crypto', 'news', 'education'],
      default: 'trading',
    },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    publishedAt: { type: Date },
    seo: {
      metaTitle: { type: String },
      metaDescription: { type: String },
      ogImage: { type: String },
      keywords: { type: [String], default: [] },
      canonicalUrl: { type: String },
    },
    views: { type: Number, default: 0 },
    readTime: { type: Number, default: 5 },
    isAIGenerated: { type: Boolean, default: false },
  },
  { timestamps: true }
)

BlogSchema.index({ slug: 1 })
BlogSchema.index({ status: 1, publishedAt: -1 })
BlogSchema.index({ category: 1 })

const Blog: Model<IBlog> =
  mongoose.models.Blog || mongoose.model<IBlog>('Blog', BlogSchema)
export default Blog
