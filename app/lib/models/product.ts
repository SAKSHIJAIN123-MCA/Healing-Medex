import mongoose from "mongoose"

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    category_id: {
      type: mongoose.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    brand_id: {
      type: mongoose.Types.ObjectId,
      ref: "Brand",
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "live"],
      default: "draft",
    },
    features: {
      isNewArrival: {
        type: Boolean,
        default: false,
      },
      isTopProduct: {
        type: Boolean,
        default: false,
      },
      isBestseller: {
        type: Boolean,
        default: false,
      },
    },
    variations: [
      {
        package: {
          type: String,
          required: true,
        },
        perTablet: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        savings: {
          type: Number,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
      },
    ],
    reviews: [
      {
        name: {
          type: String,
          required: true,
        },
        email: {
          type: String,
          required: true,
        },
        rating: {
          type: Number,
          min: 1,
          max: 5,
          required: true,
        },
        comment: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true },
)

export const Product = mongoose.models.Product || mongoose.model("Product", productSchema)
