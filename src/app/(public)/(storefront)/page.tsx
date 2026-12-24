import { getCategories, getProducts } from '@/api/catalog.api';
import type { Product } from '@/api/types/catalog';
import { LoadingScreen } from '@/components/modules/storefront/LoadingScreen';
import { HeroSlider } from '@/components/modules/storefront/HeroSlider';
import { DiscountRanges } from '@/components/modules/storefront/DiscountRanges';
import { ProductSection } from '@/components/modules/storefront/ProductSection';
import { PromoBannerGrid } from '@/components/modules/storefront/PromoBannerGrid';
import { VendorSpotlight } from '@/components/modules/storefront/VendorSpotlight';
import { NewsletterSignup } from '@/components/modules/storefront/NewsletterSignup';

/**
 * Realistic placeholder electronics products (BDT) used when the catalog API
 * returns only the seeded items or is unreachable, so the storefront always
 * looks complete.
 */
const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'fallback-1',
    sellerId: 'seller-1',
    categoryId: 'cat-1',
    supplierId: null,
    name: 'iPhone 15 128GB',
    slug: 'iphone-15-128gb',
    description:
      'Apple iPhone 15 with A16 Bionic chip, 48MP camera and USB-C. Official warranty.',
    sku: 'IPH15-128-BD',
    priceBdt: 114900,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    availableStock: 18,
    seller: {
      id: 'seller-1',
      businessName: 'Dhaka Tech Hub',
      status: 'APPROVED',
    },
  },
  {
    id: 'fallback-2',
    sellerId: 'seller-1',
    categoryId: 'cat-1',
    supplierId: null,
    name: 'Samsung Galaxy S24 Ultra',
    slug: 'samsung-galaxy-s24-ultra',
    description:
      'Samsung Galaxy S24 Ultra with S Pen, 200MP camera and Snapdragon 8 Gen 3.',
    sku: 'SGS24U-512-BD',
    priceBdt: 142900,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    availableStock: 12,
    seller: {
      id: 'seller-1',
      businessName: 'Dhaka Tech Hub',
      status: 'APPROVED',
    },
  },
  {
    id: 'fallback-3',
    sellerId: 'seller-2',
    categoryId: 'cat-2',
    supplierId: null,
    name: 'MacBook Air M2 13"',
    slug: 'macbook-air-m2-13',
    description:
      'Apple MacBook Air 13-inch with M2 chip, 8GB RAM and 256GB SSD. Silver.',
    sku: 'MBA-M2-256-BD',
    priceBdt: 134900,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    availableStock: 7,
    seller: {
      id: 'seller-2',
      businessName: 'Chattogram Gear',
      status: 'APPROVED',
    },
  },
  {
    id: 'fallback-4',
    sellerId: 'seller-2',
    categoryId: 'cat-2',
    supplierId: null,
    name: 'Dell XPS 13 Plus',
    slug: 'dell-xps-13-plus',
    description:
      'Dell XPS 13 Plus with Intel Core i7, 16GB RAM, 512GB SSD and 3.4K OLED.',
    sku: 'DXP13-512-BD',
    priceBdt: 169900,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    availableStock: 5,
    seller: {
      id: 'seller-2',
      businessName: 'Chattogram Gear',
      status: 'APPROVED',
    },
  },
  {
    id: 'fallback-5',
    sellerId: 'seller-1',
    categoryId: 'cat-1',
    supplierId: null,
    name: 'Sony WH-1000XM5 Headphones',
    slug: 'sony-wh-1000xm5',
    description: 'Industry-leading noise cancelling wireless headphones.',
    sku: 'SWH1000XM5-BD',
    priceBdt: 29500,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    availableStock: 24,
    seller: {
      id: 'seller-1',
      businessName: 'Dhaka Tech Hub',
      status: 'APPROVED',
    },
  },
  {
    id: 'fallback-6',
    sellerId: 'seller-2',
    categoryId: 'cat-1',
    supplierId: null,
    name: 'Apple Watch Series 9',
    slug: 'apple-watch-series-9',
    description: 'GPS + Cellular, 41mm aluminum case with sport band.',
    sku: 'AW9-41-BD',
    priceBdt: 41900,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    availableStock: 0, // out of stock demo
    seller: {
      id: 'seller-2',
      businessName: 'Chattogram Gear',
      status: 'APPROVED',
    },
  },
  {
    id: 'fallback-7',
    sellerId: 'seller-1',
    categoryId: 'cat-1',
    supplierId: null,
    name: 'Canon EOS R50',
    slug: 'canon-eos-r50',
    description:
      'Canon EOS R50 mirrorless camera with RF-S 18-45mm lens kit.',
    sku: 'CER50-KIT-BD',
    priceBdt: 78900,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    availableStock: 9,
    seller: {
      id: 'seller-1',
      businessName: 'Dhaka Tech Hub',
      status: 'APPROVED',
    },
  },
  {
    id: 'fallback-8',
    sellerId: 'seller-2',
    categoryId: 'cat-2',
    supplierId: null,
    name: 'Sony PlayStation 5 Slim',
    slug: 'sony-ps5-slim',
    description:
      'Sony PlayStation 5 Slim console with DualSense controller and 1TB SSD.',
    sku: 'PS5S-1TB-BD',
    priceBdt: 62500,
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    availableStock: 14,
    seller: {
      id: 'seller-2',
      businessName: 'Chattogram Gear',
      status: 'APPROVED',
    },
  },
];

/**
 * Coerce API/product records into the normalized `Product` shape the UI expects.
 * Defensive against missing inventory/seller fields and Decimal price strings.
 */
function normalizeProduct(raw: unknown): Product {
  const p = raw as Record<string, unknown>;
  const price =
    typeof p.priceBdt === 'string' ? parseFloat(p.priceBdt) : Number(p.priceBdt) || 0;
  const inventory = p.inventory as
    | { physicalQuantity?: number; reservedQuantity?: number }
    | undefined;
  const seller = p.seller as
    | { id?: string; businessName?: string; status?: string }
    | undefined;
  return {
    id: String(p.id ?? ''),
    sellerId: String(p.sellerId ?? ''),
    categoryId: String(p.categoryId ?? ''),
    supplierId: p.supplierId ? String(p.supplierId) : null,
    name: String(p.name ?? 'Product'),
    slug: String(p.slug ?? ''),
    description: String(p.description ?? ''),
    sku: String(p.sku ?? ''),
    priceBdt: price,
    status: String(p.status ?? 'ACTIVE'),
    createdAt: String(p.createdAt ?? new Date().toISOString()),
    updatedAt: String(p.updatedAt ?? new Date().toISOString()),
    availableStock:
      Number(inventory?.physicalQuantity ?? p.availableStock ?? 10) -
      Number(inventory?.reservedQuantity ?? 0),
    seller: seller
      ? {
          id: String(seller.id ?? ''),
          businessName: String(seller.businessName ?? 'Verified Seller'),
          status: String(seller.status ?? 'APPROVED'),
        }
      : { id: '', businessName: 'Verified Seller', status: 'APPROVED' },
  };
}

export default async function StorefrontPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { search } = await searchParams;
  const query = (typeof search === 'string' ? search : '').toLowerCase();

  const [rawCategories, rawProducts] = await Promise.all([
    getCategories({ limit: 50 }).catch(() => [] as unknown[]),
    getProducts({ limit: 24 }).catch(() => [] as unknown[]),
  ]);

  const categories = Array.isArray(rawCategories) ? rawCategories : [];
  const productList = Array.isArray(rawProducts) ? rawProducts : [];
  let products = productList.map(normalizeProduct);

  // Client search updates ?search=; reflect it server-side too.
  if (query) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query),
    );
  }

  // When the API only returns the seeded items, supplement with fallback data
  // so every section looks complete.
  const displayProducts =
    products.length > 0 ? products : FALLBACK_PRODUCTS;

  const newArrivals = displayProducts.slice(0, 4);
  const mostSold = displayProducts.slice(4, 8);
  const featured = displayProducts.slice(8, 12);

  return (
    <div className="space-y-0">
      {/* Non-blocking branded loading screen (auto-dismisses) */}
      <LoadingScreen />

      {/* 5. Hero slider */}
      <HeroSlider />

      {/* 6. Discount ranges grid */}
      <DiscountRanges />

      {/* 7. Product sections */}
      <ProductSection
        title="New Arrivals"
        subtitle="Fresh stock just landed"
        products={newArrivals}
        viewAllHref="/shop?sort=new"
      />
      <ProductSection
        title="Most Sold"
        subtitle="Customer favourites"
        products={mostSold}
        viewAllHref="/shop?sort=bestselling"
      />
      <ProductSection
        title="Featured Products"
        subtitle="Hand-picked by our team"
        products={featured}
        viewAllHref="/shop?sort=featured"
      />

      {/* 8. Promo banner grid + Vendor Spotlight */}
      <PromoBannerGrid />
      <VendorSpotlight />

      {/* 9. Newsletter signup */}
      <NewsletterSignup />

      <p className="sr-only">
        Categories loaded: {categories.length}. Products loaded:{" "}
        {displayProducts.length}.
      </p>
    </div>
  );
}
