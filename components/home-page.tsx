"use client";

import { useSearchParams } from "next/navigation";
import { ProductPortal } from "@/components/product-portal";

function getPositiveInteger(value: string | null) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export function HomePage() {
  const searchParams = useSearchParams();
  const serialNo = searchParams.get("serialNo")?.trim() ?? "";
  const orgId = getPositiveInteger(searchParams.get("orgId"));

  return (
    <ProductPortal
      initialQuery={serialNo || undefined}
      initialOrgId={orgId}
      backHref={serialNo ? "/" : undefined}
    />
  );
}
