import { Product } from '@/database/product.model';
import { ActionResponse, ErrorResponse } from '@/types/global';
import handleError from '../handlers/error';

export async function createProduct(productData: any): Promise<ActionResponse> {
  try {
    // Transform the variants data
    const transformedVariants = productData.variants.map((variant: any) => ({
      color: {
        colorName: variant.colorName,
        colorCode: variant.colorCode,
      },
      sizes: variant.sizes.map((size: any) => ({
        size: size.size,
        price: size.price,
        discountedPrice: size.discountedPrice || undefined,
        quantity: size.quantity,
      })),
      images: variant.images.map((image: File) => image.name), // You'll need to handle image upload separately
      isDefault: variant.isDefault,
    }));
    console.log({
      name: productData.name,
      description: productData.description,
      slug: productData.slug,
      category: productData.productType,
      isActive: productData.isActive,
      variants: transformedVariants,
    });

    const product = await Product.create({
      name: productData.name,
      description: productData.description,
      slug: productData.slug,
      category: productData.productType,
      isActive: productData.isActive,
      variants: transformedVariants,
    });

    return {
      success: true,
      data: JSON.parse(JSON.stringify(product)),
      status: 201,
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
} 