import CategoryForm from '@/components/forms/CategoryForm';

const Page = () => {
  return (
    <>
      <section className='flex w-full flex-col-reverse justify-between gap-4 sm:flex-row sm:items-center'>
        <h1 className='h1-bold text-dark100_light900'>Add Product Type </h1>
      </section>
      <div className='mt-9'>
        <CategoryForm type='Create' />
      </div>
    </>
  );
};

export default Page;
