import { Suspense } from 'react';
import Shop from '@/views/Shop';
import { getProducts } from '@/services/productService';
import { getCategories } from '@/services/categoryService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function ShopLoader() {
  return (
    <div className="min-h-[110vh] pt-4 pb-24 max-w-[1672px] mx-auto px-3 sm:px-8 lg:px-[50px]">
      <div className="flex flex-col items-center justify-center py-4 mb-4">
        <div className="h-3 w-24 bg-[#E9D8C5]/70 rounded mb-2 animate-pulse" />
        <div className="h-8 sm:h-10 w-64 sm:w-80 bg-[#E9D8C5]/60 rounded mb-2 animate-pulse" />
        <div className="h-4 w-72 bg-[#E9D8C5]/40 rounded animate-pulse" />
      </div>
      <div className="h-12 bg-white rounded-2xl border border-[#E9D8C5] mb-4 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#E9D8C5] h-[360px] animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <Suspense fallback={<ShopLoader />}>
      <Shop initialProducts={products} initialCategories={categories} />
    </Suspense>
  );
}
