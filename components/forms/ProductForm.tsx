import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from "lucide-react";
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { HexColorPicker } from "react-colorful";
import { useForm } from 'react-hook-form';
import slugify from 'slugify';
import { z } from 'zod';

import ROUTES from '@/constants/routes';
import { toast } from '@/hooks/use-toast';
import { getCategories } from '@/lib/actions/category.action';
import { createProduct } from '@/lib/actions/product.action';
import { hexToRgb } from '@/lib/utils';
import { productSchema } from '@/lib/validations';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

interface Category {
  _id: string;
  name: string;
  isActive: boolean;
}

interface SizeDetails {
  size: string;
  price: number;
  discountedPrice?: number;
  quantity: number;
}

interface ImagePreview {
  file: File;
  url: string;
}

interface Variant {
  colorName: string;
  colorCode: string;
  sizes: SizeDetails[];
  images: ImagePreview[];
  isDefault: boolean;
}

interface ProductFormProps {
  type: 'Create' | 'Edit';
  productData?: any; // We'll type this properly later
}

const AVAILABLE_SIZES = ["S", "M", "L", "XL", "XXL", "6", "7", "8", "9", "10"];

const ProductForm = ({ type, productData }: ProductFormProps) => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [currentColor, setCurrentColor] = useState("#000000");

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      productType: '',
      images: [],
      variants: [],
      isActive: true,
    },
  });

  // Watch name field for slug generation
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

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      const result = await getCategories({
        page: 1,
        pageSize: 100,
        filter: 'active',
      });
      if (result.success) {
        setCategories(result.data.categories);
      }
    };
    fetchCategories();
  }, []);

  const onSubmit = async (values: z.infer<typeof productSchema>) => {

    try {
      setIsSubmitting(true);

      // Transform variants to match the schema
      const transformedVariants = variants.map((variant, index) => ({
        colorName: variant.colorName,
        colorCode: variant.colorCode,
        sizes: values.variants[index]?.sizes,
        images: variant.images.map(img => img.url), // Use the preview URLs
        isDefault: variant.isDefault || false,
      }));

      const productData = {
        name: values.name,
        description: values.description,
        slug: values.slug,
        productType: values.productType,
        isActive: values.isActive,
        variants: transformedVariants,
      };

      const result = await createProduct(productData);

      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to create product');
      }

      toast({
        title: 'Success',
        description: 'Product created successfully',
      });
      
      router.push(ROUTES.PRODUCTS);
      router.refresh();
    } catch (error) {
      console.error('Submission Error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const addVariant = () => {
    const newVariant = {
      colorName: "",
      colorCode: currentColor,
      sizes: [],
      images: [],
      isDefault: variants.length === 0, // First variant is default
    };

    setVariants([...variants, newVariant]);
    
    // Update form field
    const currentVariants = form.getValues('variants') || [];
    form.setValue('variants', [...currentVariants, newVariant]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariant = (index: number, data: Partial<Variant>) => {
    setVariants(
      variants.map((variant, i) => 
        i === index ? { ...variant, ...data } : variant
      )
    );
  };

  const addSize = (variantIndex: number) => {
    const variant = variants[variantIndex];
    updateVariant(variantIndex, {
      sizes: [
        ...variant.sizes,
        { size: "", price: 0, quantity: 0 }
      ]
    });
  };

  const removeSize = (variantIndex: number, sizeIndex: number) => {
    const variant = variants[variantIndex];
    updateVariant(variantIndex, {
      sizes: variant.sizes.filter((_, i) => i !== sizeIndex)
    });
  };

  const handleImageUpload = (variantIndex: number, files: FileList) => {
    const imageFiles = Array.from(files);
    const imagePreviews: ImagePreview[] = imageFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file)
    }));

    // Update local state
    updateVariant(variantIndex, {
      images: imagePreviews
    });

    // Update form state with the actual files
    const currentVariants = form.getValues('variants') || [];
    currentVariants[variantIndex] = {
      ...currentVariants[variantIndex],
      images: imageFiles,
    };
    form.setValue('variants', currentVariants);
  };

  const removeImage = (variantIndex: number, imageIndex: number) => {
    const variant = variants[variantIndex];
    // Revoke the URL to prevent memory leaks
    URL.revokeObjectURL(variant.images[imageIndex].url);
    
    const updatedImages = variant.images.filter((_, i) => i !== imageIndex);
    updateVariant(variantIndex, { images: updatedImages });

    // Update form field
    form.setValue(
      `variants.${variantIndex}.images`,
      updatedImages.map(img => img.file)
    );
  };

  return (
    <Form {...form}>
      <form
        className='flex w-full flex-col gap-10'
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name='name'
          render={({ field }) => (
            <FormItem className='flex w-full flex-col'>
              <FormLabel className='paragraph-semibold text-dark400_light800'>
                Product Name <span className='text-primary-500'>*</span>
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  className='paragraph-regular background-light700_dark300 light-border-2 text-dark300_light700 no-focus min-h-[56px] border'
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='description'
          render={({ field }) => (
            <FormItem className='flex w-full flex-col'>
              <FormLabel className='paragraph-semibold text-dark400_light800'>
                Description
              </FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  className='paragraph-regular background-light700_dark300 light-border-2 text-dark300_light700 no-focus min-h-[100px] border'
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='productType'
          render={({ field }) => (
            <FormItem className='flex w-full flex-col'>
              <FormLabel className='paragraph-semibold text-dark400_light800'>
                Category <span className='text-primary-500'>*</span>
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className='paragraph-regular background-light700_dark300 light-border-2 text-dark300_light700 no-focus min-h-[56px] border'>
                    <SelectValue placeholder='Select a category' />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category._id} value={category._id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                  Publish Product
                </FormLabel>
                <FormDescription>
                  Make this product visible in the store
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Variants Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Color Variants</h3>
            <Button
              type="button"
              onClick={addVariant}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Variant
            </Button>
          </div>

          {variants.map((variant, variantIndex) => (
            <div key={variantIndex} className="border rounded-lg p-4 space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-4 flex-1">
                  {/* Color Picker */}
                  <div className="flex items-center gap-4">
                    <FormField
                      control={form.control}
                      name={`variants.${variantIndex}.colorCode`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Color</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className="w-[80px] h-[30px]"
                                style={{ backgroundColor: variant.colorCode }}
                              />
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <div className="p-3 space-y-3">
                                <HexColorPicker
                                  color={variant.colorCode}
                                  onChange={(color) => {
                                    updateVariant(variantIndex, { colorCode: color });
                                    field.onChange(color);
                                  }}
                                />
                                {/* Add RGB Value Display */}
                                <div className="text-xs text-center">
                                  {(() => {
                                    try {
                                      const rgb = hexToRgb(variant.colorCode);
                                      return `RGB(${rgb.r}, ${rgb.g}, ${rgb.b})`;
                                    } catch (error) {
                                      return '';
                                    }
                                  })()}
                                </div>
                              </div>
                            </PopoverContent>
                          </Popover>
                        </FormItem>
                      )}
                    />

                    {/* Color Name */}
                    <FormField
                      control={form.control}
                      name={`variants.${variantIndex}.colorName`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel>
                            Color Name <span className="text-primary-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="e.g., Navy Blue"
                              required
                              onChange={(e) => {
                                field.onChange(e);
                                updateVariant(variantIndex, { colorName: e.target.value });
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Updated Images Section */}
                  <FormField
                    control={form.control}
                    name={`variants.${variantIndex}.images`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Images for this color</FormLabel>
                        <FormControl>
                          <div className="space-y-4">
                            <Input
                              type="file"
                              multiple
                              accept="image/*"
                              onChange={(e) => {
                                if (e.target.files) {
                                  handleImageUpload(variantIndex, e.target.files);
                                }
                              }}
                              className="paragraph-regular background-light700_dark300 light-border-2 text-dark300_light700 no-focus min-h-[56px] border"
                            />
                            
                            {/* Image Previews */}
                            <div className="flex flex-wrap gap-4 mt-2">
                              {variant.images.map((image, imageIndex) => (
                                <div key={imageIndex} className="relative group">
                                  <div className="relative w-24 h-24">
                                    <Image
                                      src={image.url}
                                      alt={`Preview ${imageIndex + 1}`}
                                      fill
                                      className="object-cover rounded-lg"
                                    />
                                  </div>
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => removeImage(variantIndex, imageIndex)}
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                  <p className="text-xs mt-1 text-center truncate w-24">
                                    {image.file.name}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Sizes */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <FormLabel>Sizes</FormLabel>
                      <Button
                        type="button"
                        onClick={() => addSize(variantIndex)}
                        size="sm"
                      >
                        Add Size
                      </Button>
                    </div>
                    {variant.sizes.map((size, sizeIndex) => (
                      <div key={sizeIndex} className="flex gap-4 items-start">
                        <FormField
                          control={form.control}
                          name={`variants.${variantIndex}.sizes.${sizeIndex}.size`}
                          render={({ field }) => (
                            <FormItem className="flex-1">
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select size" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {AVAILABLE_SIZES.map((size) => (
                                    <SelectItem key={size} value={size}>
                                      {size}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />

                        {/* Price fields */}
                        <div className="flex gap-2 flex-1">
                          <FormField
                            control={form.control}
                            name={`variants.${variantIndex}.sizes.${sizeIndex}.price`}
                            render={({ field }) => (
                              <FormItem className="flex-1">
                                <FormControl>
                                  <Input
                                    {...field}
                                    type="number"
                                    placeholder="Price"
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`variants.${variantIndex}.sizes.${sizeIndex}.discountedPrice`}
                            render={({ field }) => (
                              <FormItem className="flex-1">
                                <FormControl>
                                  <Input
                                    {...field}
                                    type="number"
                                    placeholder="Discounted"
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`variants.${variantIndex}.sizes.${sizeIndex}.quantity`}
                            render={({ field }) => (
                              <FormItem className="flex-1">
                                <FormControl>
                                  <Input
                                    {...field}
                                    type="number"
                                    placeholder="Quantity"
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeSize(variantIndex, sizeIndex)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  {/* Is Default Toggle */}
                  <FormField
                    control={form.control}
                    name={`variants.${variantIndex}.isDefault`}
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <FormLabel>Default Variant</FormLabel>
                          <FormDescription>
                            Set this as the default color variant
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => removeVariant(variantIndex)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className='mt-16 flex justify-end'>
          <Button
            type='submit'
            className='primary-gradient w-fit !text-light-900'
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create Product'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ProductForm; 