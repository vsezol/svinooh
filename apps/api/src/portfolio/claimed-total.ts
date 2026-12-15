export interface StoredClaim {
  amountUsd: number;
  createdAt: Date;
  returnedAt: Date | null;
}

export function claimsWithinReach(claims: StoredClaim[], notBefore: Date | null): StoredClaim[] {
  if (!notBefore) return claims;
  return claims.filter(({ createdAt, returnedAt }) => createdAt >= notBefore || returnedAt !== null);
}

export function claimedTotalAt(times: number[], claims: StoredClaim[]): number[] {
  const changes = claims
    .flatMap(({ amountUsd, createdAt, returnedAt }) => [
      { t: createdAt.getTime(), usd: amountUsd },
      ...(returnedAt ? [{ t: returnedAt.getTime(), usd: -amountUsd }] : []),
    ])
    .sort((a, b) => a.t - b.t);
  let total = 0;
  let next = 0;
  return times.map((t) => {
    while (next < changes.length && changes[next].t <= t) total += changes[next++].usd;
    return total;
  });
}
