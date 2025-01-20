import CategoryFilter from "@/components/filters/CategoryFilter";
import LocalSearch from "@/components/search/LocalSearch";
import { Button } from "@/components/ui/button";
import ROUTES from "@/constants/routes";
import { getCategories } from "@/lib/actions/category.action";
import Link from "next/link";
import React from "react";

interface SearchParams {
  searchParams: Promise<{ [key: string]: string }>;
}

const ProductType = async ({ searchParams }: SearchParams) => {
  const { page, pageSize, query, filter } = await searchParams;
  const { success, data, error } = await getCategories({
    page: Number(page) || 1,
    pageSize: Number(pageSize) || 10,
    query: query || "",
    filter: filter || "",
  });
  const { categories } = data || {};
  return (
    <>
      <section className="w-full flex flex-col-reverse sm:flex-row justify-between gap-4 sm:items-center">
        <h1 className="h1-bold text-dark100_light900"> All Categories </h1>
        <Button
          className="primary-gradient min-h-[46px] px-4 py-3 !text-light-900"
          asChild
        >
          <Link href={ROUTES.ADD_PRODUCT_TYPE}>Add Category</Link>
        </Button>
      </section>
      <section className="mt-11">
        <LocalSearch
          route="/category"
          imgSrc="/icons/search.svg"
          placeholder="Search Category..."
          otherClasses="flex-1"
        />
      </section>
      <CategoryFilter />
      <div className="mt-10 flex w-full flex-col gap-6">Data Table</div>
    </>
  );
};

export default ProductType;
