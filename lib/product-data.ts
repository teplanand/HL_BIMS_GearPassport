export type FileItem = {
  id: string;
  name: string;
  type: "pdf" | "doc" | "sheet" | "image" | "video";
  size: string;
  date: string;
  url?: string;
  requiresAuth?: boolean;
  loadRequest?: {
    sopId: number;
    orgId: number;
    serialNo: string;
    isPrivate?: boolean;
  };
};

export type Folder = {
  id: string;
  name: string;
  icon: string;
  color: string;
  files: FileItem[];
  publicAccess: boolean; // visible without login
};

export type Product = {
  id: string;
  qrCode: string;
  orgId: number;
  name: string;
  modelNo: string;
  serialNo: string;
  category: string;
  manufacturedDate: string;
  description: string;
  image: string;
  specs: { label: string; value: string }[];
  folders: Folder[];
};

export const PRODUCTS: Product[] = [
  {
    id: "GB-2024-001",
    qrCode: "GB-2024-001",
    orgId: 1,
    name: "Heavy Duty Gearbox",
    modelNo: "HGB-500X",
    serialNo: "SN-2024-05-001",
    category: "Gearbox",
    manufacturedDate: "2024-03-15",
    description:
      "High-performance industrial gearbox designed for heavy load applications. Suitable for conveyors, mixers, and material handling equipment.",
    image: "/placeholder.svg?height=300&width=400",
    specs: [
      { label: "Ratio", value: "1:20" },
      { label: "Input Power", value: "15 kW" },
      { label: "Output Torque", value: "3000 Nm" },
      { label: "Weight", value: "85 kg" },
      { label: "IP Rating", value: "IP65" },
      { label: "Lubrication", value: "Oil Bath" },
    ],
    folders: [
      {
        id: "installation",
        name: "Installation Details",
        icon: "Wrench",
        color: "orange",
        publicAccess: true,
        files: [
          { id: "f1", name: "Installation Guide.pdf", type: "pdf", size: "2.4 MB", date: "2024-03-15" },
          { id: "f2", name: "Mounting Dimensions.pdf", type: "pdf", size: "1.1 MB", date: "2024-03-15" },
          { id: "f3", name: "Installation Video.mp4", type: "video", size: "45 MB", date: "2024-03-16" },
          { id: "f4", name: "Foundation Drawing.pdf", type: "pdf", size: "890 KB", date: "2024-03-15" },
        ],
      },
      {
        id: "user-manual",
        name: "User Manual",
        icon: "BookOpen",
        color: "blue",
        publicAccess: true,
        files: [
          { id: "f5", name: "User Manual - EN.pdf", type: "pdf", size: "5.2 MB", date: "2024-03-15" },
          { id: "f6", name: "Quick Start Guide.pdf", type: "pdf", size: "1.8 MB", date: "2024-03-15" },
          { id: "f7", name: "Maintenance Schedule.sheet", type: "sheet", size: "340 KB", date: "2024-03-15" },
          { id: "f8", name: "Spare Parts List.pdf", type: "pdf", size: "2.1 MB", date: "2024-03-15" },
        ],
      },
      {
        id: "qa-qc",
        name: "QA / QC Report",
        icon: "ClipboardCheck",
        color: "green",
        publicAccess: false,
        files: [
          { id: "f9", name: "Factory Acceptance Test.pdf", type: "pdf", size: "3.7 MB", date: "2024-03-14" },
          { id: "f10", name: "Dimensional Inspection.pdf", type: "pdf", size: "2.2 MB", date: "2024-03-14" },
          { id: "f11", name: "Noise & Vibration Test.pdf", type: "pdf", size: "1.5 MB", date: "2024-03-14" },
          { id: "f12", name: "QC Checklist.sheet", type: "sheet", size: "420 KB", date: "2024-03-14" },
          { id: "f13", name: "Load Test Results.pdf", type: "pdf", size: "4.1 MB", date: "2024-03-14" },
        ],
      },
      {
        id: "drawings",
        name: "Engineering Drawings",
        icon: "Ruler",
        color: "cyan",
        publicAccess: false,
        files: [
          { id: "f14", name: "Assembly Drawing.pdf", type: "pdf", size: "8.9 MB", date: "2024-03-12" },
          { id: "f15", name: "Part Drawing - Shaft.pdf", type: "pdf", size: "3.2 MB", date: "2024-03-12" },
          { id: "f16", name: "Cross Section.image", type: "image", size: "4.5 MB", date: "2024-03-12" },
          { id: "f17", name: "BOM Sheet.sheet", type: "sheet", size: "680 KB", date: "2024-03-12" },
        ],
      },
      {
        id: "certificates",
        name: "Certificates",
        icon: "Award",
        color: "yellow",
        publicAccess: false,
        files: [
          { id: "f18", name: "ISO 9001 Certificate.pdf", type: "pdf", size: "1.2 MB", date: "2024-01-10" },
          { id: "f19", name: "CE Declaration.pdf", type: "pdf", size: "980 KB", date: "2024-03-10" },
          { id: "f20", name: "Material Certificate.pdf", type: "pdf", size: "1.7 MB", date: "2024-03-13" },
        ],
      },
      {
        id: "photos",
        name: "Product Photos",
        icon: "Camera",
        color: "pink",
        publicAccess: true,
        files: [
          { id: "f21", name: "Front View.jpg", type: "image", size: "3.1 MB", date: "2024-03-15" },
          { id: "f22", name: "Side View.jpg", type: "image", size: "2.8 MB", date: "2024-03-15" },
          { id: "f23", name: "Internal Assembly.jpg", type: "image", size: "4.2 MB", date: "2024-03-15" },
          { id: "f24", name: "Testing Video.mp4", type: "video", size: "62 MB", date: "2024-03-15" },
        ],
      },
    ],
  },
  {
    id: "GR-2024-002",
    qrCode: "GR-2024-002",
    orgId: 1,
    name: "Helical Gear Set",
    modelNo: "HGS-200",
    serialNo: "SN-2024-04-028",
    category: "Gear",
    manufacturedDate: "2024-04-10",
    description:
      "Precision machined helical gear set for smooth and quiet operation in medium to high-speed applications.",
    image: "/placeholder.svg?height=300&width=400",
    specs: [
      { label: "Module", value: "4" },
      { label: "Teeth (Pinion)", value: "20" },
      { label: "Teeth (Gear)", value: "80" },
      { label: "Material", value: "EN36 Steel" },
      { label: "Hardness", value: "58-62 HRC" },
      { label: "Helix Angle", value: "20°" },
    ],
    folders: [
      {
        id: "installation",
        name: "Installation Details",
        icon: "Wrench",
        color: "orange",
        publicAccess: true,
        files: [
          { id: "g1", name: "Installation Guide.pdf", type: "pdf", size: "1.8 MB", date: "2024-04-10" },
          { id: "g2", name: "Assembly Video.mp4", type: "video", size: "38 MB", date: "2024-04-10" },
        ],
      },
      {
        id: "user-manual",
        name: "User Manual",
        icon: "BookOpen",
        color: "blue",
        publicAccess: true,
        files: [
          { id: "g3", name: "Technical Manual.pdf", type: "pdf", size: "4.1 MB", date: "2024-04-10" },
          { id: "g4", name: "Lubrication Guide.pdf", type: "pdf", size: "1.2 MB", date: "2024-04-10" },
        ],
      },
      {
        id: "qa-qc",
        name: "QA / QC Report",
        icon: "ClipboardCheck",
        color: "green",
        publicAccess: false,
        files: [
          { id: "g5", name: "Inspection Report.pdf", type: "pdf", size: "2.9 MB", date: "2024-04-09" },
          { id: "g6", name: "Hardness Test.pdf", type: "pdf", size: "1.4 MB", date: "2024-04-09" },
          { id: "g7", name: "Profile Measurement.pdf", type: "pdf", size: "3.3 MB", date: "2024-04-09" },
        ],
      },
    ],
  },
];

export function findProductByQR(qrCode: string): Product | undefined {
  return PRODUCTS.find(
    (p) => p.qrCode.toLowerCase() === qrCode.toLowerCase()
  );
}
