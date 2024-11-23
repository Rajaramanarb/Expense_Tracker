import { model, models, Schema, Types } from "mongoose";
import { IAdmin } from "./admin.model";

// Interface for individual product items in an order
interface OrderProduct {
  product: Types.ObjectId; // Reference to the Product
  size: "S" | "M" | "L" | "XL" | "XXL" | "6" | "7" | "8" | "9" | "10";
  quantity: number;
  priceAtPurchase: number; // Price of the product at the time of purchase
}

// Interface for voucher details
interface VoucherDetails {
  code?: string;
  discountAmount: number;
}

// Main Order interface
export interface IOrder {
  _id?: Types.ObjectId;
  user: Types.ObjectId; // Reference to the User who placed the order
  products: OrderProduct[]; // List of products in the order
  totalAmount: number; // Total amount before applying any vouchers
  voucher?: VoucherDetails; // Voucher applied to the order, if any
  paymentMethod:
    | "PhonePe"
    | "Credit Card"
    | "Debit Card"
    | "UPI"
    | "Net Banking";
  paymentStatus: "Paid" | "Pending" | "Failed";
  orderStatus: "Processing" | "Shipped" | "Delivered" | "Cancelled";
  processedBy?: Types.ObjectId; // Reference to Admin who processed the order
  deliveryAddress: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    products: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        size: {
          type: String,
          enum: ["S", "M", "L", "XL", "XXL"],
          required: true,
        },
        quantity: { type: Number, required: true },
        priceAtPurchase: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, required: true },
    voucher: {
      code: { type: String },
      discountAmount: { type: Number, default: 0 },
    },
    paymentMethod: {
      type: String,
      enum: ["PhonePe", "Credit Card", "Debit Card", "UPI", "Net Banking"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Pending", "Failed"],
      required: true,
    },
    orderStatus: {
      type: String,
      enum: ["Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Processing",
    },
    processedBy: { type: Schema.Types.ObjectId, ref: "Admin" }, // Admin who processed the order
    deliveryAddress: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Order = models?.order || model<IOrder>("Order", OrderSchema);

export default Order;
