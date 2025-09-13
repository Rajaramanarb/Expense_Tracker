'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import slugify from 'slugify';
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
import { formTypes } from '@/constants';

export type formTypeEnum = (typeof formTypes)[keyof typeof formTypes];

interface CategoryFormProps {
  type: formTypeEnum;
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      isSizeBased: true,
      isActive: true,
      slug: '',
    },
  });

  const name = form.watch('name');

  useEffect(() => {
    if (name) {
      const generatedSlug = slugify(name, {
        lower: true,
        strict: true,
        trim: true,
      });
      form.setValue('slug', generatedSlug);
    }
  }, [name, form]);

  useEffect(() => {
    if (type === formTypes.UPDATE && categoryData) {
      form.reset({
        name: categoryData.name,
        isSizeBased: categoryData.isSizeBased,
        isActive: categoryData.isActive,
        slug: categoryData.slug,
      });
    }
  }, [type, categoryData, form]);

  const onSubmit = async (values: z.infer<typeof categorySchema>) => {
    try {
      setIsSubmitting(true);
      // Create Category
      if (type === formTypes.CREATE) {
        const result = await createCategory({
          name: values.name,
          isSizeBased: values.isSizeBased,
          isActive: values.isActive,
          slug: values.slug,
        });

        if (!result.success) {
          throw new Error(result.error?.message || 'Failed to create category');
        }

        toast({
          title: 'Success',
          description: 'Category created successfully',
        });

        router.push(ROUTES.PRODUCT_TYPE);
        return router.refresh();
      }
      // Update Category
      if (!categoryData?._id) {
        throw new Error('Category ID is required for editing');
      }

      const result = await updateCategory({
        id: categoryData._id,
        category: {
          ...values,
          updatedAt: new Date(),
        },
      });

      if (result.success) {
        toast({
          title: 'Success',
          description: 'Category updated successfully',
        });
        router.push(ROUTES.PRODUCT_TYPE);
        return router.refresh();
      }
      throw new Error(result?.error?.message || 'Something went wrong');
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form
        className='flex w-full flex-col gap-10'
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name='slug'
          render={({ field }) => (
            <FormItem className='hidden'>
              <FormControl>
                <Input type='hidden' {...field} />
              </FormControl>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='name'
          render={({ field }) => (
            <FormItem className='flex w-full flex-col'>
              <FormLabel className='paragraph-semibold text-dark400_light800'>
                Category Name
                <span className='text-primary-500'>*</span>
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type='text'
                  className='paragraph-regular background-light700_dark300 light-border-2 text-dark300_light700 no-focus min-h-[56px] border'
                />
              </FormControl>
              <FormDescription className='body-regular mt-2.5 text-light-500'>
                Provide a valid category name
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='isSizeBased'
          render={({ field }) => (
            <FormItem className='flex w-full flex-row justify-between rounded-lg border p-4'>
              <div className='space-y-0.5'>
                <FormLabel className='paragraph-semibold text-dark400_light800'>
                  Size Based
                  <span className='text-primary-500'>*</span>
                </FormLabel>
                <FormDescription className='body-regular mt-2.5 text-light-500'>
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
          name='isActive'
          render={({ field }) => (
            <FormItem className='flex w-full flex-row justify-between rounded-lg border p-4'>
              <div className='space-y-0.5'>
                <FormLabel className='paragraph-semibold text-dark400_light800'>
                  Publish Category Live
                  <span className='text-primary-500'>*</span>
                </FormLabel>
                <FormDescription className='body-regular mt-2.5 text-light-500'>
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
        <div className='mt-16 flex justify-end'>
          <Button
            type='submit'
            className='primary-gradient w-fit !text-light-900'
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>{type === formTypes.CREATE ? 'Creating...' : 'Updating...'}</>
            ) : (
              `${type} Category`
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default CategoryForm;
