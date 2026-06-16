"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Lock,
  Wrench,
  BookOpen,
  ClipboardCheck,
  Ruler,
  Award,
  Camera,
  ChevronRight,
  X,
  Info,
  CheckCircle2,
  Eye,
  FileText,
  FileSpreadsheet,
  Play,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Product, Folder, FileItem } from "@/lib/product-data";
import { FileTypeIcon, FileTypeBadge } from "@/components/file-type-icon";
import { toast } from "@/hooks/use-toast";
import { getSopFiles, type SopLoadedContent } from "@/lib/api/sop";
import { ProtectedFileSurface } from "@/components/protected-file-surface";

const FOLDER_ICON_MAP: Record<string, React.ElementType> = {
  Wrench,
  BookOpen,
  ClipboardCheck,
  Ruler,
  Award,
  Camera,
};

const FOLDER_COLOR_MAP: Record<string, string> = {
  orange: "text-orange-400 bg-orange-400/10 border-orange-400/20",
  blue: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  green: "text-green-400 bg-green-400/10 border-green-400/20",
  cyan: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
  yellow: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  pink: "text-pink-400 bg-pink-400/10 border-pink-400/20",
};

interface ProductDetailProps {
  product: Product;
  isLoggedIn: boolean;
  onBack: () => void;
  onLoginRequest: () => void;
}

export function ProductDetail({ product, isLoggedIn, onBack, onLoginRequest }: ProductDetailProps) {
  const [openFolderId, setOpenFolderId] = useState<string | null>(product.folders[0]?.id ?? null);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [loadingFileId, setLoadingFileId] = useState<string | null>(null);
  const [expandedSopId, setExpandedSopId] = useState<string | null>(null);
  const [sopContentById, setSopContentById] = useState<Record<string, SopLoadedContent>>({});

  const visibleFolders = isLoggedIn
    ? product.folders
    : product.folders.filter((f) => f.publicAccess);
  const lockedFolders = isLoggedIn ? [] : product.folders.filter((f) => !f.publicAccess);

  function toggleFolder(id: string) {
    setOpenFolderId((prev) => (prev === id ? null : id));
  }

  function isLiveSopItem(file: FileItem) {
    return Boolean(file.loadRequest);
  }

  function formatFieldLabel(label: string) {
    return label.replace(/_/g, " ");
  }

  function formatFieldValue(value: unknown) {
    if (value == null || value === "") {
      return "-";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    return String(value);
  }

  async function handleFileOpen(file: FileItem) {
    if (!file.loadRequest) {
      setPreviewFile(file);
      return;
    }

    if (expandedSopId === file.id) {
      setExpandedSopId(null);
      return;
    }

    if (sopContentById[file.id]) {
      setExpandedSopId(file.id);
      return;
    }

    setLoadingFileId(file.id);

    try {
      const response = await getSopFiles(file.loadRequest);
      setSopContentById((prev) => ({ ...prev, [file.id]: response }));
      setExpandedSopId(file.id);
    } catch (error) {
      toast({
        title: "Unable to load documents",
        description: error instanceof Error ? error.message : "Something went wrong while loading the file list.",
        variant: "destructive",
      });
    } finally {
      setLoadingFileId(null);
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top bar */}
      <div className="sticky top-0 z-40 bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-foreground font-semibold text-sm truncate">{product.name}</p>
          <p className="text-muted-foreground text-xs">{product.modelNo}</p>
        </div>
        <span className="bg-primary/10 border border-primary/20 text-primary text-xs font-semibold px-2 py-1 rounded-lg">
          {product.category}
        </span>
      </div>

      <div className="max-w-2xl mx-auto w-full px-4 py-4 space-y-4 pb-8">
        {/* Product image + info */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="bg-secondary/50 flex items-center justify-center h-44">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="p-4">
            <h2 className="text-foreground font-bold text-lg">{product.name}</h2>
            <p className="text-muted-foreground text-sm mt-1 leading-relaxed">{product.description}</p>
          </div>
        </div>

        {/* Info badges */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Model No.", value: product.modelNo },
            { label: "Serial No.", value: product.serialNo },
            { label: "Category", value: product.category },
            { label: "Mfg. Date", value: product.manufacturedDate },
          ].map((item) => (
            <div key={item.label} className="bg-card border border-border rounded-xl p-3">
              <p className="text-muted-foreground text-xs mb-0.5">{item.label}</p>
              <p className="text-foreground text-sm font-semibold">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Technical specs */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-primary" />
            <h3 className="text-foreground font-semibold text-sm">Technical Specifications</h3>
          </div>
          <div className="space-y-2">
            {product.specs.map((spec, i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                <span className="text-muted-foreground text-sm">{spec.label}</span>
                <span className="text-foreground text-sm font-medium">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Folders - visible (inline accordion) */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-green-400" />
            <h3 className="text-foreground font-semibold text-sm">Available Documents</h3>
          </div>
          <div className="space-y-2">
            {visibleFolders.map((folder) => {
              if (folder.id === "available-documents") {
                return folder.files
                  .filter((file) => isLoggedIn || !file.requiresAuth)
                  .map((file) => {
                  const loadedContent = sopContentById[file.id];
                  const nestedFiles = loadedContent?.kind === "files" ? loadedContent.files : [];
                  const tableRows = loadedContent?.kind === "table" ? loadedContent.rows : [];
                  const isExpanded = expandedSopId === file.id;
                  const summaryText = loadingFileId === file.id
                    ? "Loading details..."
                    : loadedContent?.kind === "files"
                      ? `${nestedFiles.length} file${nestedFiles.length > 1 ? "s" : ""} available`
                      : loadedContent?.kind === "table"
                        ? `${tableRows.length} row${tableRows.length > 1 ? "s" : ""} available`
                        : file.requiresAuth
                          ? "Private document"
                          : "Tap to load details";
                  const tableColumns = Array.from(
                    new Set(tableRows.flatMap((row) => Object.keys(row))),
                  );

                  return (
                    <div key={file.id} className="bg-card border border-border rounded-xl overflow-hidden">
                      <button
                        onClick={() => void handleFileOpen(file)}
                        disabled={loadingFileId === file.id}
                        className="w-full px-4 py-4 flex items-center gap-3 text-left hover:border-primary/40 hover:bg-secondary/40 transition-colors"
                      >
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 text-blue-400 bg-blue-400/10 border-blue-400/20">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-foreground text-sm font-semibold truncate">{file.name}</p>
                          <p className="text-muted-foreground text-xs mt-0.5">{summaryText}</p>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${
                            isExpanded ? "rotate-90 text-primary" : ""
                          }`}
                        />
                      </button>

                      {isExpanded && loadedContent?.kind === "files" && nestedFiles.length > 0 && (
                        <div className="border-t border-border divide-y divide-border bg-secondary/20">
                          {nestedFiles.map((nestedFile) => (
                            <button
                              key={nestedFile.id}
                              onClick={() => setPreviewFile(nestedFile)}
                              className="w-full px-4 py-3 pl-16 flex items-center gap-3 text-left hover:bg-secondary/60 transition-colors group/file"
                            >
                              <FileTypeIcon type={nestedFile.type} size={16} />
                              <div className="flex-1 min-w-0">
                                <p className="text-foreground text-sm font-medium truncate">{nestedFile.name}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <FileTypeBadge type={nestedFile.type} />
                                  <span className="text-muted-foreground text-xs">{nestedFile.size}</span>
                                  <span className="text-muted-foreground text-xs">&bull; {nestedFile.date}</span>
                                </div>
                              </div>
                              <Eye className="w-4 h-4 text-muted-foreground group-hover/file:text-primary transition-colors shrink-0" />
                            </button>
                          ))}
                        </div>
                      )}

                      {isExpanded && loadedContent?.kind === "table" && tableRows.length > 0 && (
                        <div className="border-t border-border bg-secondary/20">
                          {tableRows.length === 1 ? (
                            <div className="grid gap-2 p-4 sm:grid-cols-2">
                              {tableColumns.map((column) => (
                                <div
                                  key={`${file.id}-${column}`}
                                  className="rounded-xl border border-border bg-card px-3 py-2.5"
                                >
                                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                    {formatFieldLabel(column)}
                                  </p>
                                  <p className="mt-1 break-words text-sm font-semibold text-foreground">
                                    {formatFieldValue(tableRows[0]?.[column])}
                                  </p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full min-w-max text-sm">
                                <thead>
                                  <tr className="border-b border-border bg-secondary/60">
                                    {tableColumns.map((column) => (
                                      <th
                                        key={column}
                                        className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap"
                                      >
                                        {formatFieldLabel(column)}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {tableRows.map((row, rowIndex) => (
                                    <tr
                                      key={`${file.id}-row-${rowIndex}`}
                                      className="border-b border-border last:border-0 hover:bg-secondary/40"
                                    >
                                      {tableColumns.map((column) => (
                                        <td
                                          key={`${file.id}-row-${rowIndex}-${column}`}
                                          className="px-4 py-3 align-top text-foreground whitespace-nowrap"
                                        >
                                          {formatFieldValue(row[column])}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                });
              }

              const Icon = FOLDER_ICON_MAP[folder.icon] ?? Wrench;
              const colorClass = FOLDER_COLOR_MAP[folder.color] ?? "text-primary bg-primary/10 border-primary/20";
              const isOpen = openFolderId === folder.id;
              return (
                <div
                  key={folder.id}
                  className={`bg-card border rounded-xl overflow-hidden transition-colors ${
                    isOpen ? "border-primary/40" : "border-border"
                  }`}
                >
                  {/* Folder header — click to expand */}
                  <button
                    onClick={() => toggleFolder(folder.id)}
                    className="w-full p-4 flex items-center gap-3 text-left group"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${colorClass}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground text-sm font-semibold">{folder.name}</p>
                      <p className="text-muted-foreground text-xs">{folder.files.length} files</p>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
                        isOpen ? "rotate-90 text-primary" : "group-hover:text-primary"
                      }`}
                    />
                  </button>

                  {/* Inline file list — no extra navigation step */}
                  {isOpen && (
                    <div className="border-t border-border divide-y divide-border">
                      {folder.files.map((file) => (
                        <button
                          key={file.id}
                          onClick={() => void handleFileOpen(file)}
                          disabled={loadingFileId === file.id}
                          className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-secondary/50 transition-colors group/file"
                        >
                          <FileTypeIcon type={file.type} size={16} />
                          <div className="flex-1 min-w-0">
                            <p className="text-foreground text-sm font-medium truncate">{file.name}</p>
                            {isLiveSopItem(file) ? (
                              <p className="text-muted-foreground text-xs mt-0.5">
                                {loadingFileId === file.id ? "Opening document..." : "Tap to view document"}
                              </p>
                            ) : (
                              <div className="flex items-center gap-2 mt-0.5">
                                <FileTypeBadge type={file.type} />
                                <span className="text-muted-foreground text-xs">{file.size}</span>
                                <span className="text-muted-foreground text-xs">&bull; {file.date}</span>
                              </div>
                            )}
                          </div>
                          {loadingFileId === file.id ? (
                            <span className="text-xs text-primary shrink-0">Loading...</span>
                          ) : (
                            isLiveSopItem(file) ? (
                              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover/file:text-primary transition-colors shrink-0" />
                            ) : (
                              <Eye className="w-4 h-4 text-muted-foreground group-hover/file:text-primary transition-colors shrink-0" />
                            )
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Locked folders */}
        {lockedFolders.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Lock className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-foreground font-semibold text-sm">Restricted Documents</h3>
            </div>
            <div className="space-y-2">
              {lockedFolders.map((folder) => {
                const Icon = FOLDER_ICON_MAP[folder.icon] ?? Wrench;
                return (
                  <div
                    key={folder.id}
                    className="w-full bg-card/50 border border-border/60 rounded-xl p-4 flex items-center gap-3 opacity-60"
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-border bg-secondary">
                      <Icon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground text-sm font-semibold">{folder.name}</p>
                      <p className="text-muted-foreground text-xs">{folder.files.length} files &mdash; Login required</p>
                    </div>
                    <Lock className="w-4 h-4 text-muted-foreground" />
                  </div>
                );
              })}
            </div>

            {/* Login CTA */}
            <div className="mt-3 bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center gap-3">
              <Lock className="w-8 h-8 text-primary shrink-0" />
              <div className="flex-1">
                <p className="text-foreground text-sm font-semibold">Login for Full Access</p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  View QA/QC reports, engineering drawings, and certificates
                </p>
              </div>
              <Button
                size="sm"
                onClick={onLoginRequest}
                className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs shrink-0"
              >
                Login
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* File Viewer — opens directly from file click */}
      {previewFile && (
        <FileViewer file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
    </div>
  );
}

// ── File Viewer ──────────────────────────────────────────────────
function FileViewer({ file, onClose }: { file: FileItem; onClose: () => void }) {
  const [zoom, setZoom] = useState(1);

  const resetZoom = () => setZoom(1);
  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 p-3 sm:p-5"
      onContextMenu={(event) => event.preventDefault()}
      onMouseDownCapture={(event) => {
        if (event.button === 2) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      <div className="mx-auto flex h-full max-h-[calc(100vh-1.5rem)] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl sm:max-h-[calc(100vh-2.5rem)]">
      {/* Viewer top bar - no download button */}
      <div className="shrink-0 bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <button
          onClick={onClose}
          aria-label="Close viewer"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-foreground font-semibold text-sm truncate">{file.name}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <FileTypeBadge type={file.type} />
            <span className="text-muted-foreground text-xs">{file.size}</span>
            <span className="text-muted-foreground text-xs">&bull; {file.date}</span>
          </div>
        </div>
        {/* Zoom controls for image */}
        {file.type === "image" && (
          <div className="flex items-center gap-1">
            <button
              onClick={zoomOut}
              disabled={zoom <= 0.5}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors disabled:opacity-30"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={resetZoom}
              className="text-xs text-muted-foreground hover:text-foreground px-1.5"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              onClick={zoomIn}
              disabled={zoom >= 3}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors disabled:opacity-30"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={resetZoom}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Viewer content */}
      <div className="flex-1 overflow-auto bg-background">
        {/* PDF Viewer */}
        {file.type === "pdf" && (
          <div className="w-full h-full flex flex-col">
            {file.url ? (
              <ProtectedFileSurface
                file={file}
                watermarkText={`${file.name} • Protected`}
              />
            ) : (
              <PdfPlaceholder file={file} />
            )}
          </div>
        )}

        {/* Image Viewer */}
        {file.type === "image" && (
          <div className="min-h-full">
            {file.url ? (
              <div
                style={{ transform: `scale(${zoom})`, transition: "transform 0.2s ease", transformOrigin: "center center" }}
                className="h-full"
              >
                <ProtectedFileSurface
                  file={file}
                  watermarkText={`${file.name} • Protected`}
                />
              </div>
            ) : (
              <ImagePlaceholder file={file} />
            )}
          </div>
        )}

        {/* Video Viewer */}
        {file.type === "video" && (
          <div className="min-h-full flex items-center justify-center p-4 bg-black">
            {file.url ? (
              <video
                src={file.url}
                controls
                controlsList="nodownload nofullscreen"
                disablePictureInPicture
                className="max-w-full max-h-full rounded-lg"
                onContextMenu={(e) => e.preventDefault()}
              >
                Your browser does not support the video tag.
              </video>
            ) : (
              <VideoPlaceholder file={file} />
            )}
          </div>
        )}

        {/* DOC Viewer */}
        {file.type === "doc" && (
          <div className="min-h-full flex items-center justify-center p-6">
            {file.url ? (
              <iframe
                src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(file.url)}`}
                className="w-full rounded-xl border border-border"
                style={{ minHeight: "70vh" }}
                title={file.name}
                sandbox="allow-scripts allow-same-origin allow-popups"
              />
            ) : (
              <DocPlaceholder file={file} />
            )}
          </div>
        )}

        {/* Sheet Viewer */}
        {file.type === "sheet" && (
          <div className="min-h-full flex items-center justify-center p-6">
            {file.url ? (
              <iframe
                src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(file.url)}`}
                className="w-full rounded-xl border border-border"
                style={{ minHeight: "70vh" }}
                title={file.name}
                sandbox="allow-scripts allow-same-origin allow-popups"
              />
            ) : (
              <SheetPlaceholder file={file} />
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

// ── Viewer Placeholders (demo mode when no real URL) ─────────────
function PdfPlaceholder({ file }: { file: FileItem }) {
  const pages = [
    { title: "Product Overview", body: "This document contains detailed information about the product including specifications, safety guidelines, and installation procedures." },
    { title: "Safety Instructions", body: "Read all warnings before proceeding. Ensure proper PPE is worn at all times during installation and maintenance activities." },
    { title: "Technical Details", body: "Refer to the engineering team for detailed technical specifications. All dimensions are in millimeters unless stated otherwise." },
  ];
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-red-400/10 flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <p className="text-foreground font-semibold text-sm">{file.name}</p>
          <p className="text-muted-foreground text-xs">{file.size} &bull; {file.date}</p>
        </div>
      </div>
      {pages.map((page, i) => (
        <div key={i} className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-foreground font-semibold text-sm">{page.title}</h3>
            <span className="text-muted-foreground text-xs bg-secondary px-2 py-0.5 rounded">Page {i + 1}</span>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">{page.body}</p>
          <div className="mt-3 space-y-1.5">
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} className="h-2 bg-secondary rounded" style={{ width: `${75 + Math.random() * 20}%` }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ImagePlaceholder({ file }: { file: FileItem }) {
  return (
    <div className="text-center">
      <div className="w-64 h-64 bg-card border border-border rounded-2xl flex items-center justify-center mb-4 mx-auto">
        <ImageIcon className="w-16 h-16 text-yellow-400/60" />
      </div>
      <p className="text-foreground font-semibold">{file.name}</p>
      <p className="text-muted-foreground text-sm mt-1">{file.size} &bull; {file.date}</p>
      <p className="text-muted-foreground text-xs mt-3 max-w-xs mx-auto">
        Image preview is shown here. Connect a real file URL in product-data.ts to display actual images.
      </p>
    </div>
  );
}

function VideoPlaceholder({ file }: { file: FileItem }) {
  return (
    <div className="text-center">
      <div className="w-72 h-48 bg-card border border-border rounded-2xl flex flex-col items-center justify-center mb-4 mx-auto">
        <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mb-3">
          <Play className="w-7 h-7 text-primary ml-1" />
        </div>
        <p className="text-muted-foreground text-xs">Video Player</p>
      </div>
      <p className="text-foreground font-semibold">{file.name}</p>
      <p className="text-muted-foreground text-sm mt-1">{file.size} &bull; {file.date}</p>
      <p className="text-muted-foreground text-xs mt-3 max-w-xs mx-auto">
        Video plays directly in the browser. Connect a real file URL in product-data.ts to play actual videos.
      </p>
    </div>
  );
}

function DocPlaceholder({ file }: { file: FileItem }) {
  const rows = ["Product Name", "Model Number", "Serial Number", "Specifications", "Warranty Terms", "Contact Support"];
  return (
    <div className="max-w-2xl w-full space-y-4">
      <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-400/10 flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <p className="text-foreground font-semibold text-sm">{file.name}</p>
          <p className="text-muted-foreground text-xs">{file.size} &bull; {file.date}</p>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl p-5 space-y-3">
        <h3 className="text-foreground font-bold text-base">Document Contents</h3>
        {rows.map((row, i) => (
          <div key={i} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
            <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
            <div className="flex-1">
              <p className="text-foreground text-sm font-medium">{row}</p>
              <div className="h-2 bg-secondary rounded mt-1.5" style={{ width: `${50 + Math.random() * 40}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SheetPlaceholder({ file }: { file: FileItem }) {
  const headers = ["Sr.", "Parameter", "Value", "Unit", "Status"];
  const rows = [
    ["1", "Load Capacity", "500", "kN", "Pass"],
    ["2", "Operating Temp.", "60", "°C", "Pass"],
    ["3", "Vibration Level", "2.3", "mm/s", "Pass"],
    ["4", "Noise Level", "72", "dB", "Pass"],
    ["5", "Efficiency", "96.5", "%", "Pass"],
    ["6", "Oil Pressure", "3.2", "bar", "Pass"],
  ];
  return (
    <div className="max-w-2xl w-full space-y-4">
      <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-green-400/10 flex items-center justify-center shrink-0">
          <FileSpreadsheet className="w-5 h-5 text-green-400" />
        </div>
        <div>
          <p className="text-foreground font-semibold text-sm">{file.name}</p>
          <p className="text-muted-foreground text-xs">{file.size} &bull; {file.date}</p>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-secondary border-b border-border">
                {headers.map((h) => (
                  <th key={h} className="text-left text-muted-foreground font-semibold text-xs px-4 py-3 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b border-border last:border-0 hover:bg-secondary/40 transition-colors">
                  {row.map((cell, j) => (
                    <td key={j} className={`px-4 py-3 whitespace-nowrap ${
                      j === 4
                        ? cell === "Pass"
                          ? "text-green-400 font-semibold"
                          : "text-red-400 font-semibold"
                        : "text-foreground"
                    }`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
