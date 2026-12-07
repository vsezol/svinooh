'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AddressLookupDto, PublicPortfolioDto } from '@svinooh/shared';
import { track } from '../../lib/analytics';
import { api, ApiError } from '../../lib/api';
import { Input } from '../../ui';
import { SearchDropdown } from '../SearchDropdown';

const ADDRESS = /^[A-Za-z0-9]{26,64}$/;

export function WalletSearch() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<PublicPortfolioDto[] | null>(null);
  const [lookup, setLookup] = useState<AddressLookupDto | null>(null);
  const [open, setOpen] = useState(false);
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const query = search.trim();
  const looksLikeAddress = ADDRESS.test(query);

  useEffect(() => {
    setLookup(null);
    setResults(null);
    if (!query) return;
    let current = true;
    const timer = setTimeout(() => {
      void api<PublicPortfolioDto[]>(`/portfolios/public?limit=6&q=${encodeURIComponent(query)}`)
        .catch(() => [])
        .then((found) => current && setResults(found));
      if (ADDRESS.test(query)) {
        void api<AddressLookupDto>(`/portfolios/lookup?address=${encodeURIComponent(query)}`)
          .catch(() => null)
          .then((found) => current && setLookup(found));
      }
    }, 220);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query]);

  const openPortfolio = (slug: string) => {
    setOpen(false);
    router.push(`/p/${slug}`);
  };

  const openAddress = async () => {
    if (tracking) return;
    if (lookup?.slug) return openPortfolio(lookup.slug);
    if (lookup && lookup.chain === null) return;
    setTracking(true);
    setError(null);
    try {
      const { slug } = await api<{ slug: string }>('/portfolios/anonymous', {
        method: 'POST',
        body: JSON.stringify({ address: query }),
      });
      track('portfolio_created', { source: 'landing' });
      openPortfolio(slug);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not open this address');
    } finally {
      setTracking(false);
    }
  };

  return (
    <div style={{ position: 'relative', textAlign: 'left' }}>
      <Input
        mono
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setOpen(true);
          setError(null);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
          if (e.key === 'Enter' && looksLikeAddress) void openAddress();
        }}
        placeholder="Paste a wallet address"
        aria-label="Paste a wallet address or search portfolios"
        spellCheck={false}
        autoComplete="off"
        style={{ width: '100%' }}
      />
      {open && query ? (
        <SearchDropdown
          results={results}
          looksLikeAddress={looksLikeAddress}
          lookup={lookup}
          query={query}
          tracking={tracking}
          error={error}
          onPick={openPortfolio}
          onOpenAddress={() => void openAddress()}
        />
      ) : null}
    </div>
  );
}
