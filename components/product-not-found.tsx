"use client";

import { SearchX, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductNotFoundProps {
  query: string;
  message?: string;
  onBack: () => void;
}

export function ProductNotFound({ query, message, onBack }: ProductNotFoundProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
      <div className="inline-flex w-20 h-20 bg-card border border-border rounded-2xl items-center justify-center mb-5">
        <SearchX className="w-9 h-9 text-muted-foreground" />
      </div>
      <h2 className="text-foreground font-bold text-xl mb-2">Product Not Found</h2>
      <p className="text-muted-foreground text-sm leading-relaxed mb-2">
        No product found for code:
      </p>
      <code className="bg-secondary text-primary text-sm px-3 py-1.5 rounded-lg font-mono mb-6">
        {query}
      </code>
      <p className="text-muted-foreground text-xs mb-6 max-w-xs">
        {message || "Please check the QR code on your product sticker and try again. Make sure the code is entered correctly."}
      </p>
      <Button
        onClick={onBack}
        className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        Search Again
      </Button>
    </div>
  );
}
