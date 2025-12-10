import mongoose from "mongoose"

const enquirySchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["new", "viewed", "responded"],
      default: "new",
    },
  },
  { timestamps: true },
)

export const Enquiry = mongoose.models.Enquiry || mongoose.model("Enquiry", enquirySchema)
