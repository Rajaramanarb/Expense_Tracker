import { model, models, Schema } from "mongoose";
import { IRole } from "./role.model";

export interface ICategory {
  name: string;
  isSizeBased: boolean;
  slug: string;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    isSizeBased: {
      type: Boolean,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

const Category =
  models?.category || model<ICategory>("Category", CategorySchema);

export default Category;
