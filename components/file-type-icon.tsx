import { FileText, FileSpreadsheet, Image, Video, File } from "lucide-react";
import type { FileItem } from "@/lib/product-data";
import { cn } from "@/lib/utils";

const FILE_CONFIG: Record<FileItem["type"], { icon: React.ElementType; color: string; bg: string; label: string }> = {
  pdf: { icon: FileText, color: "text-red-400", bg: "bg-red-400/10", label: "PDF" },
  doc: { icon: FileText, color: "text-blue-400", bg: "bg-blue-400/10", label: "DOC" },
  sheet: { icon: FileSpreadsheet, color: "text-green-400", bg: "bg-green-400/10", label: "Sheet" },
  image: { icon: Image, color: "text-yellow-400", bg: "bg-yellow-400/10", label: "Image" },
  video: { icon: Video, color: "text-purple-400", bg: "bg-purple-400/10", label: "Video" },
};

export function FileTypeIcon({ type, size = 16 }: { type: FileItem["type"]; size?: number }) {
  const config = FILE_CONFIG[type] ?? { icon: File, color: "text-muted-foreground", bg: "bg-muted", label: "File" };
  const Icon = config.icon;
  return (
    <div className={cn("rounded-lg flex items-center justify-center shrink-0", config.bg)}
      style={{ width: size * 2.25, height: size * 2.25 }}>
      <Icon style={{ width: size, height: size }} className={config.color} />
    </div>
  );
}

export function FileTypeBadge({ type }: { type: FileItem["type"] }) {
  const config = FILE_CONFIG[type] ?? { label: "File", color: "text-muted-foreground", bg: "bg-muted", icon: File };
  return (
    <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded", config.bg, config.color)}>
      {config.label}
    </span>
  );
}
