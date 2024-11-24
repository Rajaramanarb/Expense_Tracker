import Category from "@/database/category.model";
import handleError from "@/lib/handlers/error";
import { NotFoundError, ValidationError } from "@/lib/http-errors";
import dbConnect from "@/lib/mongoose";
import { categorySchema } from "@/lib/validations";
import { APIErrorResponse } from "@/types/global";
import { NextResponse } from "next/server";

/**
 * Handles GET requests to retrieve a single category by its ID.
 *
 * @param _ - The original request object.
 * @param params - An object containing the request parameters.
 * @param params.params - A promise that resolves to an object with the `id` parameter.
 *
 * @returns - A `NextResponse` object with the category data or an error response.
 *
 * @throws - Throws a `NotFoundError` if the category is not found.
 * @throws - Throws an error if there is a database connection issue or a validation error.
 */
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

/**
 * Handles DELETE requests to remove a single category by its ID.
 *
 * @param _ - The original request object.
 * @param params - An object containing the request parameters.
 * @param params.params - A promise that resolves to an object with the `id` parameter.
 *
 * @returns - A `NextResponse` object with the deleted category data or an error response.
 * If the category is successfully deleted, the response will have a status code of 204 (No Content)
 * and the response body will be an object with a `success` property set to `true` and the deleted category data.
 * If an error occurs, the response will have a status code of 404 (Not Found) or 500 (Internal Server Error)
 * and the response body will be an object with a `success` property set to `false` and an `error` property containing the error details.
 *
 * @throws - Throws a `NotFoundError` if the category is not found.
 * @throws - Throws an error if there is a database connection issue.
 */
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

/**
 * Handles PUT requests to update a single category by its ID.
 *
 * @param request - The original request object containing the updated category data.
 * @param params - An object containing the request parameters.
 * @param params.params - A promise that resolves to an object with the `id` parameter.
 *
 * @returns - A `NextResponse` object with the updated category data or an error response.
 * If the category is successfully updated, the response will have a status code of 200 (OK)
 * and the response body will be an object with a `success` property set to `true` and the updated category data.
 * If an error occurs, the response will have a status code of 404 (Not Found) or 500 (Internal Server Error)
 * and the response body will be an object with a `success` property set to `false` and an `error` property containing the error details.
 *
 * @throws - Throws a `NotFoundError` if the category is not found.
 * @throws - Throws a `ValidationError` if the request body does not match the category schema.
 * @throws - Throws an error if there is a database connection issue.
 */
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
