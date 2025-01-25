'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { cn } from '@/lib/utils';

import { Button } from '../ui/button';

const CategoryFilter = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filter = searchParams.get('filter');

  const categoryFilters = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'newest', label: 'Newest' },
    { value: 'oldest', label: 'Oldest' },
  ];

  const handleClick = (value: string) => {
    const params = new URLSearchParams(searchParams);

    if (value === filter) {
      params.delete('filter');
    } else {
      params.set('filter', value);
    }

    router.push(`/category?${params.toString()}`);
  };

  return (
    <div className='mt-10 hidden flex-wrap gap-3 sm:flex'>
      {categoryFilters.map((categoryFilter) => (
        <Button
          key={categoryFilter.value}
          onClick={() => handleClick(categoryFilter.value)}
          className={cn(
            'body-medium rounded-lg px-6 py-3 capitalize shadow-none transition-all duration-300',
            filter === categoryFilter.value
              ? 'bg-primary-100 text-primary-500 hover:bg-primary-200 dark:bg-dark-400 dark:text-primary-500 dark:hover:bg-dark-500'
              : 'bg-light-800 text-light-500 hover:bg-light-700 dark:bg-dark-300 dark:text-light-500 dark:hover:bg-dark-400'
          )}
        >
          {categoryFilter.label}
        </Button>
      ))}
    </div>
  );
};

export default CategoryFilter;
