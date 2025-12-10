import { Schema, type Document, models, model } from "mongoose"
import slugify from "slugify"

// Define the interface
export interface IBlog extends Document {
  img: string
  title: string
  description: string
  category: string
  link: string
  slug: string
  createdAt?: Date
}

// Define the schema
const BlogSchema: Schema = new Schema(
  {
    img: { type: String },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    link: { type: String, required: false },
    slug: { type: String, required: true, unique: true }, // ✅ New field
  },
  {
    timestamps: true,
  },
)

// ✅ Auto-generate slug before saving
BlogSchema.pre("validate", function (next) {
  // Ensure 'this.title' is a string before attempting to slugify
  // The 'required: true' in schema helps, but explicit check is good for TypeScript
  if (!this.slug && typeof this.title === "string" && this.title.length > 0) {
    this.slug = slugify(this.title, { lower: true, strict: true })
  }
  next()
})

// Avoid recompiling model if already declared
const Blog = models.Blog || model<IBlog>("Blog", BlogSchema)
export default Blog
