import { Suspense } from "react";
import { connection } from "next/server";
import { marketToday, readCatalogFilters, type CatalogSearchParams } from "@/lib/catalog-filters";
import { publicCatalog } from "@/lib/local-market";
import { MarketCatalog } from "@/app/_components/market-catalog";
import { MarketFrame } from "@/app/_components/market-frame";

type Props = { searchParams: Promise<CatalogSearchParams> };

async function Results({ searchParams }: Props) {
  await connection();
  const today = marketToday();
  const { filters, range, budget, invalidDates, invalidBudget } = readCatalogFilters(await searchParams, today);
  return <MarketCatalog key={JSON.stringify(filters)} tools={publicCatalog(range)} filters={filters}
    today={today} range={range} budget={budget} invalidDates={invalidDates} invalidBudget={invalidBudget} />;
}

export default function ExplorePage(props: Props) {
  return <MarketFrame><main><Suspense fallback={null}><Results {...props} /></Suspense></main></MarketFrame>;
}
