import { redirect } from 'next/navigation';

import CategoryForm from '@/components/forms/CategoryForm';
import { getCategory } from '@/lib/actions/category.action';

const Page = async ({ params }: { params: { id: string } }) => {
  const { data: category, success } = await getCategory(params.id);

  if (!success || !category) {
    redirect('/category');
  }

  return (
    <>
      <h1 className='h1-bold text-dark100_light900'>Edit Category</h1>
      <div className='mt-9'>
        <CategoryForm type='Edit' categoryData={category} />
      </div>
    </>
  );
};

export default Page;
