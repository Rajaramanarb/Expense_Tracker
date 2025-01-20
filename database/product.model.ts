import { model, models, Types, Schema } from "mongoose";

interface SizeDetails {
  size: string; // Size of the product (e.g., M, L, XL, etc.)
  price: number; // Price for this specific size and color
  discountedPrice?: number; // Discounted price, optional
  quantity: number; // Inventory for this size
}

interface Variant {
  color: string; // Color of the product (e.g., Red, Blue)
  colorCode: string;
  sizes: SizeDetails[]; // Array of size-specific details for this color
}

export interface IProduct {
  name: string; // Name of the product
  description?: string; // Optional description of the product
  slug: string; // slug of the product
  productType: Types.ObjectId; // Reference to the ProductType schema
  images: string[]; // URLs for product images
  variants: Variant[]; // Array of color variants with size-specific details
  isActive: boolean; //Should this product be active
  createdAt: Date; // Timestamp for when the product was created
  updatedAt: Date; // Timestamp for when the product was last updated
}

const ProductSchema = new Schema(
  {
    name: { type: String, required: true }, // Product name
    description: { type: String }, // Optional description
    slug: { type: String, required: true, unique: true }, // Product slug
    productType: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    }, // Reference to ProductType
    images: [{ imageUrl: { type: String }, color: { type: String } }], // URLs of product images
    isActive: { type: Boolean, default: true },
    // Variants by color
    variants: [
      {
        color: { type: String, required: true }, // Color of the variant
        sizes: [
          {
            size: {
              type: String,
              required: true,
              enum: ["S", "M", "L", "XL", "XXL", "6", "7", "8", "9", "10"], // Extendable based on ProductType
            },
            price: { type: Number, required: true }, // Original price for the color-size combination
            discountedPrice: { type: Number }, // Discounted price for the color-size combination
            quantity: { type: Number, required: true }, // Inventory for this size
          },
        ],
      },
    ],
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

export const Product = model("Product", ProductSchema);
