import { ApiError, apiClient } from "@/lib/api/client";
import type { FileItem, Product } from "@/lib/product-data";

interface SopListItem {
  id?: number;
  sopTitle?: string;
  orgId?: string | number;
}

interface GetsopsResponse {
  status: boolean;
  message?: string;
  data?: {
    serialNo?: string;
    seriesName?: string;
    sopList?: SopListItem[];
  } | null;
}

interface GenericSopResponse {
  status: boolean;
  message?: string;
  data?: unknown;
}

type TableRow = Record<string, unknown>;

export type SopLoadedContent =
  | {
      kind: "files";
      files: FileItem[];
    }
  | {
      kind: "table";
      rows: TableRow[];
    };

function fileTypeFromValue(value?: string): FileItem["type"] {
  const normalized = value?.trim().toLowerCase() ?? "";

  if (normalized.includes("image") || ["jpg", "jpeg", "png", "gif", "webp"].includes(normalized)) {
    return "image";
  }

  if (normalized.includes("video") || ["mp4", "mov", "avi", "mkv"].includes(normalized)) {
    return "video";
  }

  if (normalized.includes("sheet") || ["xls", "xlsx", "csv"].includes(normalized)) {
    return "sheet";
  }

  if (normalized.includes("doc") || normalized.includes("word")) {
    return "doc";
  }

  return "pdf";
}

function fileNameFromUrl(url: string, fallback: string) {
  try {
    const pathname = new URL(url).pathname;
    const lastSegment = pathname.split("/").pop();
    return lastSegment ? decodeURIComponent(lastSegment) : fallback;
  } catch {
    return fallback;
  }
}

function getSopItems(data: unknown): SopListItem[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && typeof data === "object" && "sopList" in data && Array.isArray(data.sopList)) {
    return data.sopList as SopListItem[];
  }

  return [];
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizeTableRows(data: unknown): TableRow[] {
  if (Array.isArray(data)) {
    return data.map((item, index) => {
      if (isPlainObject(item)) {
        return item;
      }

      return {
        index: index + 1,
        value: item,
      };
    });
  }

  if (isPlainObject(data)) {
    return [data];
  }

  if (data == null) {
    return [];
  }

  return [{ value: data }];
}

function extractDisplayPayload(data: unknown): unknown {
  if (data == null) {
    return null;
  }

  if (Array.isArray(data)) {
    return data;
  }

  if (isPlainObject(data)) {
    if ("data" in data && data.data != null) {
      return extractDisplayPayload(data.data);
    }

    return data;
  }

  return data;
}

function mergeSops(publicSops: SopListItem[], privateSops: SopListItem[]) {
  const seen = new Set<string>();
  const merged: Array<SopListItem & { isPrivate?: boolean }> = [];

  [...publicSops.map((item) => ({ ...item, isPrivate: false })), ...privateSops.map((item) => ({ ...item, isPrivate: true }))].forEach((item) => {
    const id = typeof item.id === "number" ? item.id : null;
    const title = item.sopTitle?.trim() ?? "";
    const key = `${id ?? "unknown"}-${title.toLowerCase()}-${item.isPrivate ? "private" : "public"}`;

    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  });

  return merged;
}

function normalizeProduct(
  query: string,
  responseData: NonNullable<GetsopsResponse["data"]>,
  privateSops: SopListItem[] = [],
  requestedOrgId?: number,
): Product {
  const serialNo = responseData.serialNo?.trim() || query;
  const seriesName = responseData.seriesName?.trim() || "Product Documents";
  const publicSops = responseData.sopList ?? [];
  const allSops = mergeSops(publicSops, privateSops);
  const defaultOrgId = Number(requestedOrgId ?? publicSops[0]?.orgId ?? privateSops[0]?.orgId ?? 1);

  return {
    id: serialNo,
    qrCode: query,
    orgId: defaultOrgId,
    name: seriesName,
    modelNo: seriesName,
    serialNo,
    category: "Product",
    manufacturedDate: "N/A",
    description: "Available documents fetched from the SOP service.",
    image: "/placeholder.svg?height=300&width=400",
    specs: [
      { label: "QR / Product ID", value: query },
      { label: "Series Name", value: seriesName },
      { label: "Serial No.", value: serialNo },
      { label: "Available Docs", value: String(allSops.length) },
    ],
    folders: [
      {
        id: "available-documents",
        name: "Available Documents",
        icon: "BookOpen",
        color: "blue",
        publicAccess: true,
        files: allSops
          .filter((item): item is SopListItem & { id: number; isPrivate?: boolean } => typeof item.id === "number")
          .map((item) => ({
            id: `${item.isPrivate ? "private" : "public"}-${item.id}`,
            name: item.sopTitle?.trim() || `Document ${item.id}`,
            type: "pdf",
            size: "Tap to load",
            date: item.isPrivate ? "Private document" : "Live document",
            requiresAuth: Boolean(item.isPrivate),
            loadRequest: {
              sopId: item.id,
              orgId: Number(item.orgId ?? defaultOrgId),
              serialNo,
              isPrivate: Boolean(item.isPrivate),
            },
          })),
      },
    ],
  };
}

async function getPrivateSops(payload: { orgId: number; serialNo: string }) {
  const response = await apiClient<GenericSopResponse>("/sop/getPrivateSops", {
    method: "POST",
    body: payload,
  });

  if (!response.status) {
    throw new ApiError(response.message || "Unable to fetch private SOPs.", 400, response);
  }

  return getSopItems(response.data);
}

export async function getProductSops(
  query: string,
  options?: { includePrivate?: boolean; orgId?: number },
) {
  const resolvedOrgId =
    Number.isFinite(options?.orgId) && Number(options?.orgId) > 0 ? Number(options?.orgId) : 1;

  const response = await apiClient<GetsopsResponse>(`/sop/getsops/${encodeURIComponent(query)}/${resolvedOrgId}`, {
    method: "GET",
    auth: false,
  });

  if (!response.status || !response.data) {
    throw new ApiError(response.message || "Product not found.", 404, response);
  }

  let privateSops: SopListItem[] = [];

  if (options?.includePrivate) {
    try {
      privateSops = await getPrivateSops({
        orgId: Number(response.data.sopList?.[0]?.orgId ?? resolvedOrgId),
        serialNo: response.data.serialNo?.trim() || query,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        throw error;
      }
    }
  }

  return normalizeProduct(query, response.data, privateSops, resolvedOrgId);
}

export async function getSopFiles(payload: { sopId: number; orgId: number; serialNo: string; isPrivate?: boolean }) {
  const response = await apiClient<GenericSopResponse>(
    payload.isPrivate ? "/files/getPrivateSopFIle" : "/files/getSopFiles",
    {
      method: "POST",
      auth: payload.isPrivate,
      body: {
        sopId: payload.sopId,
        orgId: payload.orgId,
        serialNo: payload.serialNo,
      },
    }
  );

  if (!response.status || response.data == null) {
    throw new ApiError(response.message || "No files found for this document.", 404, response);
  }

  const files: FileItem[] = [];
  const responseItems = Array.isArray(response.data) ? response.data : [];

  responseItems.forEach((item, index) => {
    if (!isPlainObject(item)) {
      return;
    }

    const fileUrl = typeof item.fileUrl === "string" ? item.fileUrl.trim() : "";

    if (!fileUrl) {
      return;
    }

    files.push({
      id: `${payload.isPrivate ? "private" : "public"}-${payload.sopId}-${index + 1}`,
      name: fileNameFromUrl(fileUrl, `Document ${index + 1}`),
      type: fileTypeFromValue(typeof item.fileType === "string" ? item.fileType : undefined),
      url: fileUrl,
      size: "Live file",
      date: "Fetched just now",
      requiresAuth: Boolean(payload.isPrivate),
    });
  });

  if (files.length > 0) {
    return {
      kind: "files" as const,
      files,
    };
  }

  const rows = normalizeTableRows(extractDisplayPayload(response.data));

  if (rows.length === 0) {
    throw new ApiError("No table data found for this document.", 500, response);
  }

  return {
    kind: "table" as const,
    rows,
  };
}
