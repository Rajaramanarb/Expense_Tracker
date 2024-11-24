import { Product } from "@/database/product.model";
import handleError from "@/lib/handlers/error";
import { NotFoundError, ValidationError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { productSchema } from "@/lib/validations";
import { APIErrorResponse } from "@/types/global";
import { NextResponse } from "next/server";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    throw new NotFoundError("Product");
  }

  try {
    await dbConnect();
    const product = await Product.findById(id);
    if (!product) {
      throw new NotFoundError("Product");
    }

    return NextResponse.json({ success: true, data: product }, { status: 200 });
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
    throw new NotFoundError("Product");
  }

  try {
    await dbConnect();
    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      throw new NotFoundError("Product");
    }
    return NextResponse.json({ success: true, data: product }, { status: 204 });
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
    throw new NotFoundError("Product");
  }

  try {
    await dbConnect();

    const body = await request.json();

    const validatedData = productSchema.partial().safeParse(body);

    if (!validatedData.success) {
      throw new ValidationError(validatedData.error.flatten().fieldErrors);
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id, // Pass the extracted string `id`
      validatedData.data, // Use `validatedData.data` instead of the full result object
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedProduct) {
      throw new NotFoundError("Product");
    }

    return NextResponse.json(
      { success: true, data: updatedProduct },
      { status: 200 }
    );
  } catch (error) {
    return handleError(error, "api") as APIErrorResponse;
  }
}
