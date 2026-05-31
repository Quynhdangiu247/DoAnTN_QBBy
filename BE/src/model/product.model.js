import mongoose from "mongoose";

const VariantSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      enum: ["S", "M", "L"],
      required: true,
    },
    priceAdjustment: {
      type: Number,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const CustomizationSchema = new mongoose.Schema(
  {
    allowIceLevel: {
      type: Boolean,
      default: true,
    },
    allowSugarLevel: {
      type: Boolean,
      default: true,
    },
    isHotAvailable: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    images: {
      imageUrl: {
        type: String,
      },
      imagePublicId: {
        type: String,
      },
    },

    basePrice: {
      type: Number,
      required: true,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    variants: [VariantSchema],

    customizationFlags: CustomizationSchema,

    allowedToppingIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Topping",
      },
    ],
    soldQuantity: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["active", "out_of_stock", "hidden"],
      default: "active",
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", ProductSchema);

export default Product;