import Account from "@/database/account.model";
import Category from "@/database/category.model";
import handleError from "@/lib/handlers/error";
import { NotFoundError, ValidationError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { AccountSchema, categorySchema } from "@/lib/validations";
import { APIErrorResponse } from "@/types/global";
import { NextResponse } from "next/server";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    throw new NotFoundError("Category");
  }

  try {
    await dbConnect();
    const category = await Category.findById(id);
    if (!category) {
      throw new NotFoundError("Category");
    }

    return NextResponse.json(
      { success: true, data: category },
      { status: 200 }
    );
  } catch (error) {
    return handleError(error, "api") as APIErrorResponse;
  }
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    throw new NotFoundError("Category");
  }

  try {
    await dbConnect();
    const category = await Category.findByIdAndDelete(id);
    if (!category) {
      throw new NotFoundError("Category");
    }
    return NextResponse.json(
      { success: true, data: category },
      { status: 204 }
    );
  } catch (error) {
    return handleError(error, "api") as APIErrorResponse;
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params; // Destructure the `id` property from `params`
  if (!id) {
    throw new NotFoundError("Category");
  }

  try {
    await dbConnect();

    const body = await request.json();

    const validatedData = categorySchema.partial().safeParse(body);

    if (!validatedData.success) {
      throw new ValidationError(validatedData.error.flatten().fieldErrors);
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id, // Pass the extracted string `id`
      validatedData.data, // Use `validatedData.data` instead of the full result object
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCategory) {
      throw new NotFoundError("Category");
    }

    return NextResponse.json(
      { success: true, data: updatedCategory },
      { status: 200 }
    );
  } catch (error) {
    return handleError(error, "api") as APIErrorResponse;
  }
}
