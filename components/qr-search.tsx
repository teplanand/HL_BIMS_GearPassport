"use client";

import { useState } from "react";
import { QrCode, Search, ScanLine, ArrowRight, Settings2, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface QRSearchProps {
  onSearch: (code: string) => void | Promise<void> | Promise<boolean>;
  isLoading?: boolean;
}

const DEMO_CODES = ["GB-2024-001", "GR-2024-002"];

export function QRSearch({ onSearch, isLoading = false }: QRSearchProps) {
  const [query, setQuery] = useState("H96683");
  const [error, setError] = useState("");

  async function handleSearch() {
    const trimmed = query.trim();
    if (!trimmed) {
      setError("Please enter a QR code or product ID.");
      return;
    }
    setError("");
    await onSearch(trimmed);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !isLoading) {
      void handleSearch();
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-card border-b border-border px-4 pt-8 pb-10">
        <div className="max-w-md mx-auto text-center">
          {/* Scanner icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 border border-primary/30 rounded-2xl mb-5">
            <QrCode className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2 text-balance">
            Product Information Portal
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Scan or enter the QR code from your product label to access installation guides, user manuals, and quality reports.
          </p>
        </div>
      </div>

      {/* Search box */}
      <div className="px-4 py-6 max-w-md mx-auto w-full">
        <div className="bg-card border border-border rounded-xl p-5 mb-4">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3 block">
            Enter QR Code / Product ID
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <ScanLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="e.g. GB-2024-001"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setError("");
                }}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary"
              />
            </div>
            <Button
              onClick={() => void handleSearch()}
              disabled={isLoading}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 shrink-0"
            >
              <Search className="w-4 h-4" />
            </Button>
          </div>
          {error && (
            <p className="text-destructive text-xs mt-2">{error}</p>
          )}
          {isLoading && (
            <p className="text-muted-foreground text-xs mt-2">Fetching product documents...</p>
          )}
        </div>

       

        {/* Feature cards */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Settings2, label: "Installation Details", desc: "Step-by-step setup guides" },
            { icon: Layers, label: "User Manual", desc: "Operation & maintenance" },
            { icon: QrCode, label: "QA / QC Reports", desc: "Quality inspection records" },
            { icon: Search, label: "Drawings & Certs", desc: "Engineering documents" },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-card border border-border rounded-xl p-3.5"
            >
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                <item.icon className="w-4 h-4 text-primary" />
              </div>
              <p className="text-foreground text-xs font-semibold leading-snug">{item.label}</p>
              <p className="text-muted-foreground text-xs mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto px-4 py-5 border-t border-border">
        <p className="text-center text-xs text-muted-foreground">
          Elecon &copy; 2024 &mdash; Product Information Portal
        </p>
      </div>
    </div>
  );
}
