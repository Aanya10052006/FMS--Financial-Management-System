import { useMemo, useState } from 'react';

export function usePageNavigation(pageFactory) {
  const [activePage, setActivePage] = useState('dashboard');
  const view = useMemo(() => pageFactory(activePage, setActivePage), [activePage, pageFactory]);

  return {
    activePage,
    setActivePage,
    view
  };
}

