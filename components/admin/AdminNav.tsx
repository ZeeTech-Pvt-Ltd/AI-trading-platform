'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SECTIONS = [
  {
    label: 'Reviews',
    children: [
      { href: '/admin/reviews/new', label: 'Add New Review' },
      { href: '/admin/reviews', label: 'All Reviews' },
    ],
  },
  {
    label: 'Authors',
    children: [
      { href: '/admin/authors/new', label: 'Add New Author' },
      { href: '/admin/authors', label: 'All Authors' },
    ],
  },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="admin-nav">
      {SECTIONS.map((section) => (
        <div key={section.label} className="admin-nav__section">
          <div className="admin-nav__parent">{section.label}</div>
          {section.children.map((child) => {
            const active =
              pathname === child.href ||
              (pathname.startsWith(child.href + '/') && !child.href.endsWith('/new'));
            return (
              <Link
                key={child.href}
                href={child.href}
                className={`admin-nav__child${active ? ' is-active' : ''}`}
              >
                {child.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
