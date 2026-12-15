CREATE TABLE "RewardClaim" (
    "id" TEXT NOT NULL,
    "chain" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "amountUsd" DOUBLE PRECISION NOT NULL,
    "claimableBeforeUsd" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "returnedAt" TIMESTAMP(3),

    CONSTRAINT "RewardClaim_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RewardClaim_chain_address_createdAt_key" ON "RewardClaim"("chain", "address", "createdAt");

WITH steps AS MATERIALIZED (
  SELECT "chain", "address", "createdAt", before, after
  FROM (
    SELECT "chain", "address", "createdAt",
           "claimableUsd" AS after,
           LAG("claimableUsd") OVER (PARTITION BY "chain", "address" ORDER BY "createdAt") AS before
    FROM "AddressSnapshot"
    WHERE "claimableUsd" IS NOT NULL
  ) readings
  WHERE ABS(after - before) >= 0.09
),
claims AS (
  SELECT * FROM steps
  WHERE before - after >= 0.1 AND before - after >= before * 0.03
)
INSERT INTO "RewardClaim" ("id", "chain", "address", "amountUsd", "claimableBeforeUsd", "createdAt", "returnedAt")
SELECT gen_random_uuid()::text, claim."chain", claim."address",
       claim.before - claim.after, claim.before, claim."createdAt", MIN(back."createdAt")
FROM claims claim
LEFT JOIN steps back
  ON back."chain" = claim."chain"
 AND back."address" = claim."address"
 AND back."createdAt" > claim."createdAt"
 AND back."createdAt" <= claim."createdAt" + INTERVAL '90 minutes'
 AND ABS(back.after - claim.before) <= claim.before * 0.03
 AND back.after - back.before >= (claim.before - claim.after) * 0.9
GROUP BY claim."chain", claim."address", claim.before, claim.after, claim."createdAt";
