import LocalSearch from "@/components/search/LocalSearch";
import { Button } from "@/components/ui/button";
import ROUTES from "@/constants/routes";
import Link from "next/link";
import React from "react";

const Products = () => {
  return (
    <>
      <section className="w-full flex flex-col-reverse sm:flex-row justify-between gap-4 sm:items-center">
        <h1 className="h1-bold text-dark100_light900"> All Products </h1>
        <Button
          className="primary-gradient min-h-[46px] px-4 py-3 !text-light-900"
          asChild
        >
          <Link href={ROUTES.ADD_PRODUCT}>Add Product</Link>
        </Button>
      </section>
      <section className="mt-11">
        <LocalSearch />
      </section>
      Product Filter
      <div className="mt-10 flex w-full flex-col gap-6">Data Table</div>
    </>
  );
};

export default Products;
