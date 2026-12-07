'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth';

export function ToPortfolio() {
  const { me, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (me) router.replace(`/p/${me.portfolioSlug}`);
    else if (!loading) router.replace('/');
  }, [me, loading, router]);

  return null;
}
