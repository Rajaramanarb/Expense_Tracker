"use client";
import React from "react";
import ProductForm from '@/components/forms/ProductForm';

const AddProductPage = () => {
  return (
    <>
      <section className='flex w-full flex-col-reverse justify-between gap-4 sm:flex-row sm:items-center'>
        <h1 className='h1-bold text-dark100_light900'>Add Product</h1>
      </section>
      <div className='mt-9'>
        <ProductForm type='Create' />
      </div>
    </>
  );
};

export default AddProductPage;
