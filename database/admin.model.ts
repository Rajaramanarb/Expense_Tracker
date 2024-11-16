import { model, models, Schema, Types } from "mongoose";

export interface IAdmin {
  username: string;
  email: string;
  password: string;
  image: string;
  provider: string;
  providerAccountId: string;
  role?: Types.ObjectId;
  lastLogin?: Date;
}

const AdminSchema = new Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    provider: { type: String, required: true },
    providerAccountId: { type: String, required: true },
    image: { type: String, required: true },
    role: {
      type: Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

const Admin = models?.admin || model<IAdmin>("Admin", AdminSchema);

export default Admin;
