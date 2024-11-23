import Category from "@/database/category.model";
import handleError from "@/lib/handlers/error";
import { ValidationError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { categorySchema } from "@/lib/validations";
import { APIErrorResponse } from "@/types/global";
import { NextResponse } from "next/server";

/**
 * Retrieves a list of categories from the database.
 *
 * @returns {NextResponse} A Next.js response object containing a JSON object with a success flag and an array of categories.
 * If an error occurs during the database operation, the error is handled and a JSON object with a success flag set to false and an error message is returned.
 */
export async function GET() {
  try {
    await dbConnect();
    const categories = await Category.find();
    return NextResponse.json(
      { success: true, data: categories },
      { status: 200 }
    );
  } catch (error) {
    return handleError(error, "api") as APIErrorResponse;
  }
}

/**
 * Handles POST requests to create a new category.
 *
 * @param {Request} request - The incoming request object containing the category data in JSON format.
 * @returns {NextResponse} - A Next.js response object containing a JSON object with a success flag and the created category data.
 * If an error occurs during the database operation, the error is handled and a JSON object with a success flag set to false and an error message is returned.
 */
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const validatedData = categorySchema.safeParse(body);
    if (!validatedData.success) {
      throw new ValidationError(validatedData.error.flatten().fieldErrors);
    }

    const { slug } = validatedData.data;

    const existingCategory = await Category.findOne({ slug });

    if (existingCategory) {
      throw new Error("Category slug already exists");
    }

    const newCategory = await Category.create(validatedData.data);
    return NextResponse.json(
      { success: true, data: newCategory },
      { status: 201 }
    );
  } catch (error) {
    return handleError(error, "api") as APIErrorResponse;
  }
}
