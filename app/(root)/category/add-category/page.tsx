import CategoryForm from "@/components/forms/CategoryForm";
import { Button } from "@/components/ui/button";
import ROUTES from "@/constants/routes";
import { Link } from "lucide-react";
import React from "react";

const Page = () => {
  return (
    <>
      <section className="w-full flex flex-col-reverse sm:flex-row justify-between gap-4 sm:items-center">
        <h1 className="h1-bold text-dark100_light900">Add Product Type </h1>
      </section>
      <div className="mt-9">
        <CategoryForm />
      </div>
    </>
  );
};

export default Page;
