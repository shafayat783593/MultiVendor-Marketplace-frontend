import Link from 'next/link';
import { Logo } from './logo';

const GROUPS = [
  {
    title: 'Shop',
    links: [
      ['All products', '/shop'],
      ['Vendors', '/vendors'],
      ['Wishlist', '/customer/wishlist'],
    ],
  },
  {
    title: 'Customer care',
    links: [
      ['My orders', '/customer/orders'],
      ['Cart', '/customer/cart'],
      ['Contact us', '/contact'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['About', '/about'],
      ['Services', '/services'],
      ['Become a vendor', '/customer/become-seller'],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Sneakers, fashion, home goods and gadgets from reviewed sellers.
          </p>
        </div>
        {GROUPS.map((g) => (
          <div key={g.title}>
            <h3 className="mb-3 text-sm font-semibold">{g.title}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {g.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href as string} className="hover:text-foreground">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} ZappMart. SSLCommerz · bKash · Cash on delivery
      </div>
    </footer>
  );
}
