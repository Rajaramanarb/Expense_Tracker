import { redirect } from 'next/navigation';
import CategoryForm from '@/components/forms/CategoryForm';
import { getCategory } from '@/lib/actions/category.action';
import { formTypes } from '@/constants';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data: category, success } = await getCategory(id);

  if (!success || !category) {
    redirect('/category');
  }

  return (
    <>
      <h1 className='h1-bold text-dark100_light900'>Edit Category</h1>
      <div className='mt-9'>
        <CategoryForm type={formTypes.UPDATE} categoryData={category} />
      </div>
    </>
  );
}
