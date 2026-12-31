import { Reviews } from '@/components/modules/storefront/Reviews';

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  return (
    <>
      {children}
      <Reviews productId={(await params).id} />
    </>
  );
}
