'use client';

import { createElement } from 'react';
import { usePathname } from 'next/navigation';
import { AppShell } from '@bluebonnet-tech/core/components';
import { BASE_PATH } from '../../config/site';
import { getAdminNavItems } from '../constants/navigation';

function activePathFor(pathname) {
  const path = pathname || '/';
  if (path.startsWith(BASE_PATH)) {
    return path.endsWith('/') ? path : `${path}/`;
  }
  if (path === '/') return `${BASE_PATH}/`;
  const joined = `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
  return joined.endsWith('/') ? joined : `${joined}/`;
}

export function AdminShell({ children }) {
  const pathname = usePathname();
  const sidebarItems = getAdminNavItems().map((item) => ({
    label: item.label,
    icon: createElement(item.icon),
    path: item.path,
  }));

  return (
    <AppShell navItems={sidebarItems} activePath={activePathFor(pathname)}>
      {children}
    </AppShell>
  );
}
