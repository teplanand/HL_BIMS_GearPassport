"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, LoaderCircle } from "lucide-react";
import type { FileItem } from "@/lib/product-data";

interface ProtectedFileSurfaceProps {
  file: FileItem;
  watermarkText?: string;
}

function useProtectedInteractions(active: boolean) {
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) {
      return;
    }

    const surface = surfaceRef.current;
    if (!surface) {
      return;
    }

    const preventDefault = (event: Event) => {
      event.preventDefault();
    };

    const preventKeys = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const blockedCombo =
        (event.ctrlKey || event.metaKey) &&
        ["s", "p", "c", "x", "a", "u"].includes(key);
      const blockedDevtoolsCombo =
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        ["i", "j", "c"].includes(key);
      const blockedFunctionKey = key === "f12";

      if (blockedCombo || blockedDevtoolsCombo || blockedFunctionKey || key === "printscreen") {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const preventMouseContext = (event: MouseEvent) => {
      if (event.button === 2) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    surface.addEventListener("contextmenu", preventDefault);
    surface.addEventListener("dragstart", preventDefault);
    surface.addEventListener("selectstart", preventDefault);
    surface.addEventListener("copy", preventDefault);
    surface.addEventListener("cut", preventDefault);
    window.addEventListener("keydown", preventKeys, true);
    window.addEventListener("contextmenu", preventDefault, true);
    window.addEventListener("mousedown", preventMouseContext, true);
    window.addEventListener("auxclick", preventDefault, true);

    return () => {
      surface.removeEventListener("contextmenu", preventDefault);
      surface.removeEventListener("dragstart", preventDefault);
      surface.removeEventListener("selectstart", preventDefault);
      surface.removeEventListener("copy", preventDefault);
      surface.removeEventListener("cut", preventDefault);
      window.removeEventListener("keydown", preventKeys, true);
      window.removeEventListener("contextmenu", preventDefault, true);
      window.removeEventListener("mousedown", preventMouseContext, true);
      window.removeEventListener("auxclick", preventDefault, true);
    };
  }, [active]);

  return surfaceRef;
}

function Watermark({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 12 }).map((_, index) => (
        <div
          key={index}
          className="absolute left-1/2 text-white/10 text-lg font-semibold tracking-[0.35em] uppercase whitespace-nowrap"
          style={{
            top: `${8 + index * 8}%`,
            transform: "translateX(-50%) rotate(-24deg)",
          }}
        >
          {text}
        </div>
      ))}
    </div>
  );
}

async function loadPdfJs() {
  return import("pdfjs-dist/build/pdf");
}

function PdfCanvasViewer({ file }: { file: FileItem }) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let activeRenderTask: { promise: Promise<unknown>; cancel: () => void } | null = null;

    async function renderPdf() {
      if (!file.url) {
        setStatus("error");
        setErrorMessage("File URL is missing.");
        return;
      }

      setStatus("loading");
      setErrorMessage("");
      const container = containerRef.current;
      if (container) {
        container.innerHTML = "";
      }

      try {
        const response = await fetch(file.url, {
          method: "GET",
          mode: "cors",
          credentials: "omit",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Unable to fetch file (${response.status}).`);
        }

        const fileBuffer = await response.arrayBuffer();
        const pdfjsModule = await loadPdfJs();
        const pdfjs = "default" in pdfjsModule ? pdfjsModule.default : pdfjsModule;
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

        const loadingTask = pdfjs.getDocument({
          data: fileBuffer,
          useSystemFonts: true,
        });
        const pdfDocument = await loadingTask.promise;

        if (cancelled) {
          await pdfDocument.destroy();
          return;
        }

        const host = containerRef.current;
        if (!host) {
          await pdfDocument.destroy();
          return;
        }

        for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
          const page = await pdfDocument.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");

          if (!context) {
            throw new Error("Canvas rendering is not supported in this browser.");
          }

          const wrapper = document.createElement("div");
          wrapper.className = "mx-auto mb-4 w-full max-w-5xl overflow-hidden rounded-xl border border-border bg-white shadow-lg";

          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.style.width = "100%";
          canvas.style.height = "auto";
          canvas.style.display = "block";
          canvas.setAttribute("aria-label", `PDF page ${pageNumber}`);

          wrapper.appendChild(canvas);
          host.appendChild(wrapper);

          const renderTask = page.render({
            canvasContext: context,
            viewport,
          });
          activeRenderTask = renderTask;
          await renderTask.promise;

          if (cancelled) {
            renderTask.cancel();
            break;
          }
        }

        await pdfDocument.destroy();

        if (!cancelled) {
          setStatus("ready");
        }
      } catch (error) {
        if (!cancelled) {
          setStatus("error");
          setErrorMessage(error instanceof Error ? error.message : "Unable to load file.");
        }
      }
    }

    void renderPdf();

    return () => {
      cancelled = true;
      activeRenderTask?.cancel();
    };
  }, [file.url]);

  return (
    <div className="relative min-h-full">
      <div ref={containerRef} className="min-h-full px-4 py-4" />

      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Loading PDF...
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-black/40">
          <div className="max-w-sm rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-center">
            <AlertTriangle className="mx-auto mb-2 h-5 w-5 text-destructive" />
            <p className="text-sm font-medium text-foreground">PDF preview could not be loaded.</p>
            <p className="mt-1 break-words text-xs text-muted-foreground">{errorMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ImageIframeViewer({ file }: { file: FileItem }) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [blobUrl, setBlobUrl] = useState("");

  useEffect(() => {
    let cancelled = false;
    let objectUrl = "";

    async function loadImage() {
      if (!file.url) {
        setStatus("error");
        setErrorMessage("File URL is missing.");
        return;
      }

      setStatus("loading");
      setErrorMessage("");
      setBlobUrl("");

      try {
        const response = await fetch(file.url, {
          method: "GET",
          mode: "cors",
          credentials: "omit",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Unable to fetch file (${response.status}).`);
        }

        const fileBlob = await response.blob();
        objectUrl = URL.createObjectURL(fileBlob);

        if (!cancelled) {
          setBlobUrl(objectUrl);
          setStatus("ready");
        }
      } catch (error) {
        if (!cancelled) {
          setStatus("error");
          setErrorMessage(error instanceof Error ? error.message : "Unable to load file.");
        }
      }
    }

    void loadImage();

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [file.url]);

  if (status === "loading") {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Loading image...
        </div>
      </div>
    );
  }

  if (status === "error" || !blobUrl) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="max-w-sm rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-center">
          <AlertTriangle className="mx-auto mb-2 h-5 w-5 text-destructive" />
          <p className="text-sm font-medium text-foreground">Image preview could not be loaded.</p>
          <p className="mt-1 break-words text-xs text-muted-foreground">{errorMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <iframe
      title="image-preview"
      srcDoc={`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      html, body {
        margin: 0;
        height: 100%;
        background: #000;
        overflow: auto;
      }
      body {
        display: flex;
        align-items: center;
        justify-content: center;
        user-select: none;
        -webkit-user-select: none;
      }
      img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
        pointer-events: none;
        -webkit-user-drag: none;
      }
    </style>
  </head>
  <body oncontextmenu="return false;">
    <img src="${blobUrl}" alt="${file.name.replace(/"/g, "&quot;")}" />
  </body>
</html>`}
      className="h-full w-full border-0"
      sandbox="allow-same-origin"
    />
  );
}

export function ProtectedFileSurface({
  file,
  watermarkText = "Protected",
}: ProtectedFileSurfaceProps) {
  const surfaceRef = useProtectedInteractions(file.type === "pdf" || file.type === "image");

  return (
    <div
      ref={surfaceRef}
      className="relative h-full overflow-auto bg-black/60 select-none"
      onContextMenu={(event) => event.preventDefault()}
      onMouseDownCapture={(event) => {
        if (event.button === 2) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      {file.type === "pdf" && <PdfCanvasViewer file={file} />}
      {file.type === "image" && <ImageIframeViewer file={file} />}

      <Watermark text={watermarkText} />
    </div>
  );
}
