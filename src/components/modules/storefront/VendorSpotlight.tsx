'use client';

import { ArrowRight, Star, ShieldCheck, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Vendor {
  id: string;
  name: string;
  businessName: string;
  address: string;
  rating: number;
  products: number;
  joined: string;
  image?: string | null;
}

const VENDORS: Vendor[] = [
  {
    id: 'v1',
    name: 'Dhaka Tech Hub',
    businessName: 'Dhaka Tech Hub',
    address: 'Dhaka, Bangladesh',
    rating: 4.8,
    products: 124,
    joined: '2025',
  },
  {
    id: 'v2',
    name: 'Chattogram Gear',
    businessName: 'Chattogram Gear',
    address: 'Chattogram, Bangladesh',
    rating: 4.6,
    products: 89,
    joined: '2025',
  },
  {
    id: 'v3',
    name: 'Sylhet Electronics',
    businessName: 'Sylhet Electronics',
    address: 'Sylhet, Bangladesh',
    rating: 4.7,
    products: 156,
    joined: '2025',
  },
  {
    id: 'v4',
    name: 'Khulna Gadgets',
    businessName: 'Khulna Gadgets',
    address: 'Khulna, Bangladesh',
    rating: 4.5,
    products: 67,
    joined: '2026',
  },
];

interface VendorSpotlightProps {
  className?: string;
}

export function VendorSpotlight({ className }: VendorSpotlightProps) {
  return (
    <section
      className={['py-16 border-y border-background bg-muted/30', className].filter(Boolean).join(' ')}
      aria-label="Vendor spotlight"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-foreground">Vendor Spotlight</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Approved sellers you can trust
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {VENDORS.map((vendor) => (
            <div
              key={vendor.id}
              className="flex flex-col rounded-xl border border-background bg-background p-6 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full border border-border bg-muted flex items-center justify-center overflow-hidden">
                    {vendor.image ? (
                      <img src={vendor.image} alt={vendor.name} className="h-full w-full object-cover" />
                    ) : (
                      <Star className="h-5 w-5 text-accent" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{vendor.name}</h3>
                    <span className="text-xs text-muted-foreground">
                      {vendor.businessName}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" aria-hidden="true" />
                  <span className="font-medium text-foreground">{vendor.rating}</span>
                </div>
              </div>
              <div className="mb-4 flex items-center gap-1 text-xs text-muted-foreground">
                <Truck className="h-3 w-3" aria-hidden="true" />
                <span>{vendor.address}</span>
              </div>
              <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                <span>{vendor.products} products</span>
                <span>Since {vendor.joined}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                asChild
                className="w-full"
              >
                <a href={`/vendor/${vendor.id}`}>Visit Store</a>
              </Button>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-end">
          <Button variant="outline" asChild>
            <a href="/vendors">Explore All Vendors <ArrowRight className="ml-2 h-4 w-4" /></a>
          </Button>
        </div>
      </div>
    </section>
  );
}
