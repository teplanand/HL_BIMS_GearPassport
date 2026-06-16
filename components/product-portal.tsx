"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { useAuth } from "@/components/auth-provider";
import { QRSearch } from "@/components/qr-search";
import { ProductDetail } from "@/components/product-detail";
import { LoginForm } from "@/components/login-form";
import { ProductNotFound } from "@/components/product-not-found";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/hooks/use-toast";
import type { Product } from "@/lib/product-data";
import { ApiError } from "@/lib/api/client";
import { getProductSops } from "@/lib/api/sop";

type View = "search" | "product" | "login" | "not-found";

interface ProductPortalProps {
  initialQuery?: string;
  initialOrgId?: number;
  backHref?: string;
}

function buildProductPath(serialNo: string, orgId: number) {
  const params = new URLSearchParams({
    serialNo,
    orgId: String(orgId),
  });

  return `/?${params.toString()}`;
}

export function ProductPortal({ initialQuery, initialOrgId = 1, backHref }: ProductPortalProps) {
  const router = useRouter();
  const { isAuthenticated, isHydrated, logout, session } = useAuth();
  const [view, setView] = useState<View>("search");
  const [searchQuery, setSearchQuery] = useState(initialQuery ?? "");
  const [product, setProduct] = useState<Product | null>(null);
  const [notFoundMessage, setNotFoundMessage] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [pendingLogin, setPendingLogin] = useState(false);
  const hasAttemptedInitialLookup = useRef(false);

  function resolveOrgId(orgId?: number) {
    return Number.isFinite(orgId) && Number(orgId) > 0 ? Number(orgId) : 1;
  }
  async function handleSearch(
    code: string,
    includePrivate = isAuthenticated,
    orgId = initialOrgId,
  ) {
    const trimmedCode = code.trim();
    const resolvedOrgId = resolveOrgId(orgId);

    setSearchQuery(trimmedCode);
    setNotFoundMessage("");
    setIsSearching(true);

    try {
      const found = await getProductSops(trimmedCode, {
        includePrivate,
        orgId: resolvedOrgId,
      });

      if (!initialQuery && !backHref) {
        router.push(buildProductPath(found.serialNo, found.orgId));
        return true;
      }

      setProduct(found);
      setView("product");
      return true;
    } catch (error) {
      setProduct(null);
      if (error instanceof ApiError && error.status === 404) {
        setNotFoundMessage(error.message);
        setView("not-found");
      } else {
        toast({
          title: "Search failed",
          description: error instanceof Error ? error.message : "Unable to fetch product documents right now.",
          variant: "destructive",
        });
      }
      return false;
    } finally {
      setIsSearching(false);
    }
  }

  useEffect(() => {
    if (!initialQuery || !isHydrated || hasAttemptedInitialLookup.current) {
      return;
    }

    hasAttemptedInitialLookup.current = true;
    void handleSearch(initialQuery, isAuthenticated, initialOrgId);
  }, [initialOrgId, initialQuery, isAuthenticated, isHydrated]);

  function goToSearch() {
    setNotFoundMessage("");
    setPendingLogin(false);

    if (initialQuery && backHref) {
      router.push(backHref);
      return;
    }

    setView("search");
    setProduct(null);
  }

  function handleLoginRequest() {
    setPendingLogin(true);
    setView("login");
  }

  async function handleLogin() {
    if (pendingLogin && product) {
      const refreshed = await handleSearch(product.qrCode, true, product.orgId);
      setPendingLogin(false);

      if (!refreshed) {
        setView("product");
        setProduct(product);
      }
      return;
    }

    setPendingLogin(false);
    goToSearch();
  }

  function handleLogout() {
    logout();
    setProduct(null);
    setPendingLogin(false);
    goToSearch();
    toast({
      title: "Logged out",
      description: "Authentication token cleared from local storage.",
    });
  }

  function handleBack() {
    if (view === "login" && pendingLogin) {
      setPendingLogin(false);
      setView("product");
      return;
    }

    goToSearch();
  }

  const showHeader = view !== "login";
  const showRouteLoadingState =
    Boolean(initialQuery) && isSearching && view === "search" && product == null;

  return (
    <div className="min-h-screen bg-background font-sans">
      {showHeader && (
        <AppHeader
          isLoggedIn={isAuthenticated}
          userLabel={session?.user?.username ?? session?.user?.name ?? null}
          onLoginClick={() => {
            if (view === "product" && product) {
              handleLoginRequest();
              return;
            }

            setView("login");
          }}
          onLogout={handleLogout}
        />
      )}

      {showRouteLoadingState ? (
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center">
          <Spinner className="size-6 text-primary" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">Loading product details</p>
            <p className="text-xs text-muted-foreground">
              Serial No. {searchQuery} for org {resolveOrgId(initialOrgId)}
            </p>
          </div>
        </div>
      ) : null}

      {!showRouteLoadingState && view === "search" && (
        <QRSearch onSearch={handleSearch} isLoading={isSearching} />
      )}

      {view === "not-found" && (
        <ProductNotFound
          query={searchQuery}
          message={notFoundMessage}
          onBack={goToSearch}
        />
      )}

      {view === "product" && product && (
        <ProductDetail
          product={product}
          isLoggedIn={isAuthenticated}
          onBack={goToSearch}
          onLoginRequest={handleLoginRequest}
        />
      )}

      {view === "login" && <LoginForm onLogin={handleLogin} onBack={handleBack} />}
    </div>
  );
}
