import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: String, 
    image: String, 
    size: {
      type: String,
      enum: ["S", "M", "L"],
      required: true,
    },
    basePrice: Number,
    priceAdjustment: Number,
    toppings: [
      {
        toppingId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Topping",
        },
        name: String,
        price: Number,
      },
    ],
    quantity: {
      type: Number,
      default: 1,
    },
    customization: {
      iceLevel: {
        type: String,
        enum: ["0%", "30%", "50%", "70%", "100%"],
        default: "100%",
      },
      sugarLevel: {
        type: String,
        enum: ["0%", "30%", "50%", "70%", "100%"],
        default: "100%",
      },
      isHot: {
        type: Boolean,
        default: false,
      },
    },
    totalPrice: Number, 
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null, 
    },

    tableId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Table",
      required: true,
    },

    items: [OrderItemSchema],

    totalAmount: {
      type: Number,
      required: true,
    },

    paymentMethod: {
      type: String,
      enum: ["cash", "momo"], 
    },

    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "failed"],
      default: "unpaid",
    },

    orderStatus: {
      type: String,
      enum: ["pending", "confirmed", "preparing", "completed", "cancelled"],
      default: "pending",
    },

    sessionId: {
      type: String,
      default: null,
    },

    momoRequestId: {
      type: String,
      default: null,
    },

    momoTransId: {
      type: String,
      default: null,
    },

    note: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", OrderSchema);

export default Order;