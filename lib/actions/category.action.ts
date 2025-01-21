'use server';

import mongoose, { FilterQuery } from 'mongoose';
import slugify from 'slugify';

import Admin from '@/database/admin.model';
import Category, { ICategory } from '@/database/category.model';
import { NotFoundError } from '@/lib/http-errors';
import dbConnect from '@/lib/mongoose';
import {
  ActionResponse,
  ErrorResponse,
  PaginatedSearchParams,
} from '@/types/global';

import action from '../handlers/action';
import handleError from '../handlers/error';
import { categorySchema, PaginatedSearchParamsSchema } from '../validations';

interface CreateProductTypeParams {
  name: string;
  isSizeBased: boolean;
  isActive: boolean;
  slug: string;
}

export async function createCategory(
  params: CreateProductTypeParams
): Promise<ActionResponse> {
  try {
    const validationResult = await action({
      params,
      schema: categorySchema,
      authorize: true,
    });

    if (validationResult instanceof Error) {
      return handleError(validationResult) as ErrorResponse;
    }

    if (!validationResult || !validationResult.params) {
      throw new Error('Invalid category data');
    }

    const { name, isSizeBased, isActive } = validationResult.params;
    const userId = validationResult.session?.user?.id;

    await dbConnect();
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const slugifiedCategoryName = slugify(name, {
        lower: true,
        strict: true,
        trim: true,
      });

      const categoryAlreadyExists = await Category.findOne({
        slug: slugifiedCategoryName,
      }).session(session);

      if (categoryAlreadyExists) {
        throw new Error('Category with this name already exists');
      }

      const [category] = await Category.create(
        [
          {
            name,
            isSizeBased,
            isActive,
            slug: slugifiedCategoryName,
            createdBy: userId,
          },
        ],
        { session }
      );

      if (!category) {
        throw new Error('Failed to create category');
      }

      await session.commitTransaction();

      return {
        success: true,
        data: JSON.parse(JSON.stringify(category)),
        status: 201,
      };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getCategories(
  params: PaginatedSearchParams
): Promise<ActionResponse<{ categories: ICategory[]; isNext: boolean }>> {
  const validationResult = await action({
    params,
    schema: PaginatedSearchParamsSchema,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { page = 1, pageSize = 10, query, filter } = params;
  const skip = (Number(page) - 1) * pageSize;
  const limit = Number(pageSize);
  const filterQuery: FilterQuery<typeof Category> = {};

  if (filter === 'active') {
    filterQuery.isActive = true;
  } else if (filter === 'inactive') {
    filterQuery.isActive = false;
  }

  if (query) {
    filterQuery.$or = [
      {
        name: { $regex: new RegExp(query, 'i') },
      },
      {
        slug: { $regex: new RegExp(query, 'i') },
      },
    ];
  }

  let sortCriteria = {};

  switch (filter) {
    case 'newest':
      sortCriteria = { createdAt: -1 };
      break;
    case 'oldest':
      sortCriteria = { createdAt: 1 };
      break;
    default:
      sortCriteria = { createdAt: 1 };
      break;
  }

  try {
    const totalCategories = await Category.countDocuments(filterQuery);
    const categories = await Category.find(filterQuery)
      .populate({
        path: 'createdBy',
        select: 'name image',
        model: Admin,
      })
      .lean()
      .sort(sortCriteria)
      .skip(skip)
      .limit(limit);
    const isNext = totalCategories > skip + categories.length;
    return {
      success: true,
      data: { categories: JSON.parse(JSON.stringify(categories)), isNext },
      status: 200,
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function updateCategory({
  id,
  category,
}: {
  id: string;
  category: Partial<ICategory>;
}): Promise<ActionResponse> {
  try {
    await dbConnect();

    const validatedData = categorySchema.partial().safeParse(category);

    if (!validatedData.success) {
      throw new Error('Invalid category data');
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      {
        ...validatedData.data,
        updatedAt: new Date(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCategory) {
      throw new NotFoundError('Category');
    }

    return {
      success: true,
      data: JSON.parse(JSON.stringify(updatedCategory)),
      status: 200,
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getCategory(id: string): Promise<ActionResponse> {
  try {
    await dbConnect();

    const category = await Category.findById(id);

    if (!category) {
      throw new NotFoundError('Category');
    }

    return {
      success: true,
      data: JSON.parse(JSON.stringify(category)),
      status: 200,
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}
