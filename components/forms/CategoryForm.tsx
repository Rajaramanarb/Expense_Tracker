'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import ROUTES from '@/constants/routes';
import { toast } from '@/hooks/use-toast';
import { createCategory, updateCategory } from '@/lib/actions/category.action';
import { categorySchema } from '@/lib/validations';

import { Button } from '../ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';

interface CategoryFormProps {
  type: 'Create' | 'Edit';
  categoryData?: {
    _id: string;
    name: string;
    isSizeBased: boolean;
    isActive: boolean;
    slug: string;
  };
}

const CategoryForm = ({ type, categoryData }: CategoryFormProps) => {
  const router = useRouter();
  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      isSizeBased: true,
      isActive: true,
      slug: "",
    },
  });

  useEffect(() => {
    if (type === 'Edit' && categoryData) {
      form.reset(categoryData);
    }
  }, [type, categoryData, form]);

  const handleCreateCategory = async (data: z.infer<typeof categorySchema>) => {
    try {
      if (type === 'Create') {
        const result = await createCategory(data);
        if (result.success) {
          toast({
            title: 'Success',
            description: 'Category created successfully',
          });
          router.push(ROUTES.PRODUCT_TYPE);
        } else {
          throw new Error(result?.error?.message || 'Something went wrong');
        }
      } else {
        if (!categoryData?._id)
          throw new Error('Category ID is required for editing');

        const result = await updateCategory({
          id: categoryData._id,
          category: {
            ...data,
            updatedAt: new Date(),
          },
        });

        if (result.success) {
          toast({
            title: 'Success',
            description: 'Category updated successfully',
          });
          router.push(ROUTES.PRODUCT_TYPE);
          router.refresh();
        } else {
          throw new Error(result?.error?.message || 'Something went wrong');
        }
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Something went wrong',
        variant: 'destructive',
      });
    }
  };

  return (
    <Form {...form}>
      <form
        className="flex w-full flex-col gap-10"
        onSubmit={form.handleSubmit(handleCreateCategory)}
      >
        <FormField
          control={form.control}
          name={"name"}
          render={({ field }) => (
            <FormItem className="flex w-full flex-col">
              <FormLabel className="paragraph-semibold text-dark400_light800">
                Category Name {}
                <span className="text-primary-500">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  required
                  type={"text"}
                  {...field}
                  className="paragraph-regular background-light700_dark300 light-border-2 text-dark300_light700 no-focus min-h-[56px]  border"
                />
              </FormControl>
              <FormDescription className="body-regular text-light-500 mt-2.5">
                Provide a valid category name
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={"isSizeBased"}
          render={({ field }) => (
            <FormItem className="flex w-full flex-row justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="paragraph-semibold text-dark400_light800">
                  Size Based {}
                  <span className="text-primary-500">*</span>
                </FormLabel>
                <FormDescription className="body-regular text-light-500 mt-2.5">
                  Product associated with this product will be size oriented?
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={"isActive"}
          render={({ field }) => (
            <FormItem className="flex w-full flex-row justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="paragraph-semibold text-dark400_light800">
                  Publish Category Live {}
                  <span className="text-primary-500">*</span>
                </FormLabel>
                <FormDescription className="body-regular text-light-500 mt-2.5">
                  Should the product category be listed in the site?
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="mt-16 flex justify-end">
          <Button
            type="submit"
            className="primary-gradient !text-light-900 w-fit"
          >
            {type} Category
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default CategoryForm;
