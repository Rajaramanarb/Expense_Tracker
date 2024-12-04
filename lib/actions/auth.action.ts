"use server";
import Admin from "@/database/admin.model";
import AdminAccount from "@/database/adminaccount.model";
import { ActionResponse, ErrorResponse } from "@/types/global";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import action from "../handlers/action";
import handleError from "../handlers/error";
import { SignUpSchema } from "../validations";
import { signIn } from "@/auth";

export async function signUpWithCredentials(
  params: AuthCredentials
): Promise<ActionResponse> {
  const validationResult = await action({ params, schema: SignUpSchema });
  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }
  const { name, username, email, password } = validationResult?.params!;
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const existingAdmin = await Admin.findOne({ email }).session(session);
    if (existingAdmin) {
      throw new Error("Admin already exists");
    }
    const existingUsername = await Admin.findOne({ username }).session(session);
    if (existingUsername) {
      throw new Error("Username already exists");
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const [newUser] = await Admin.create(
      [
        {
          username,
          name,
          email,
        },
      ],
      { session }
    );

    await AdminAccount.create(
      [
        {
          userId: newUser._id,
          name,
          provider: "credentials",
          providerAccountId: email,
          password: hashedPassword,
        },
      ],
      { session }
    );
    await session.commitTransaction();

    await signIn("credentials", { email, password, redirect: false });
    return { success: true, status: 200 };
  } catch (error) {
    await session.abortTransaction();
    return handleError(error) as ErrorResponse;
  } finally {
    await session.endSession();
  }
}
