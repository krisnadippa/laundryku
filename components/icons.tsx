import type { ComponentProps, ReactNode } from "react";

/**
 * Ikon SVG buatan sendiri (mirip Lucide) — supaya tidak ada dependensi
 * ekstra dan tidak memakai emoji sebagai ikon.
 */
function Svg({ children, ...props }: ComponentProps<"svg"> & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      width="1em"
      height="1em"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Menu = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M3 6h18M3 12h18M3 18h18" />
  </Svg>
);

export const X = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Svg>
);

export const ChevronDown = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
);

export const ChevronRight = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="m9 18 6-6-6-6" />
  </Svg>
);

export const ChevronLeft = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="m15 18-6-6 6-6" />
  </Svg>
);

export const ArrowRight = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);

export const Check = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Svg>
);

export const CircleCheck = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12 2.5 2.5 4.5-5" />
  </Svg>
);

export const LayoutDashboard = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <rect x="3" y="3" width="7" height="9" rx="1.5" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" />
  </Svg>
);

export const WashingMachine = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <rect x="4" y="2.5" width="16" height="19" rx="2.5" />
    <circle cx="12" cy="13" r="4.5" />
    <path d="M8 6.5h8" />
    <circle cx="12" cy="13" r="1.6" />
  </Svg>
);

export const ShoppingCart = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="18" cy="20" r="1.5" />
    <path d="M2 3h2.2l2.3 12.2a1.8 1.8 0 0 0 1.8 1.4h8.8a1.8 1.8 0 0 0 1.8-1.4L21 7H5.2" />
  </Svg>
);

export const Package = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M21 8.5v7a2 2 0 0 1-1 1.73l-7 3.87a2 2 0 0 1-2 0l-7-3.87A2 2 0 0 1 3 15.5v-7a2 2 0 0 1 1-1.73l7-3.87a2 2 0 0 1 2 0l7 3.87A2 2 0 0 1 21 8.5Z" />
    <path d="m3.3 7.4 8.7 4.8 8.7-4.8M12 21v-8.8" />
  </Svg>
);

export const Building2 = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M4 21V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15M14 10h4a2 2 0 0 1 2 2v9M2 21h20" />
    <path d="M8 8h2M8 12h2M8 16h2" />
  </Svg>
);

export const LogOut = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
  </Svg>
);

export const LogIn = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
  </Svg>
);

export const User = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Svg>
);

export const Users = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </Svg>
);

export const Bell = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
  </Svg>
);

export const Search = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </Svg>
);

export const Plus = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

export const Minus = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M5 12h14" />
  </Svg>
);

export const Trash2 = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />
  </Svg>
);

export const Settings = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9 2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2 2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9 2 2 0 1 1 0 4 1.7 1.7 0 0 0-1.4 1Z" />
  </Svg>
);

export const Scale = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M12 3v18M7 21h10M5 7h14l2 8H3l2-8Z" />
    <path d="M3 15a3 3 0 0 0 6 0M15 15a3 3 0 0 0 6 0" />
  </Svg>
);

export const Sparkles = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M12 3l1.9 4.6L18.5 9.5 13.9 11.4 12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z" />
    <path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9L18 15Z" />
  </Svg>
);

export const TrendingUp = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />
  </Svg>
);

export const Banknote = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <rect x="2" y="6" width="20" height="12" rx="2.5" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M6 12h.01M18 12h.01" />
  </Svg>
);

export const Clock = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </Svg>
);

export const Phone = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2 2 2 0 0 1 5 3Z" />
  </Svg>
);

export const MapPin = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </Svg>
);

export const Bike = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <circle cx="5.5" cy="17.5" r="3.5" />
    <circle cx="18.5" cy="17.5" r="3.5" />
    <path d="M12 17.5 8.5 8h5L12 17.5M9 6h4M13 5l3 3" />
  </Svg>
);

export const Printer = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="7" rx="1" />
  </Svg>
);

export const Percent = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="m19 5-14 14" />
    <circle cx="7.5" cy="7.5" r="2.5" />
    <circle cx="16.5" cy="16.5" r="2.5" />
  </Svg>
);

export const AlertTriangle = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4M12 17h.01" />
  </Svg>
);

export const Info = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </Svg>
);

export const Mail = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <rect x="2" y="4" width="20" height="16" rx="2.5" />
    <path d="m2.5 6.5 9.5 6.5 9.5-6.5" />
  </Svg>
);

export const Lock = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <rect x="4" y="10" width="16" height="11" rx="2.5" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </Svg>
);

export const Eye = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);

export const EyeOff = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M10.6 6.2A9.9 9.9 0 0 1 12 6c6.4 0 10 6 10 6a17.6 17.6 0 0 1-3 3.6M6.2 6.5A17.6 17.6 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.2-.9M3 3l18 18" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </Svg>
);

export const Droplets = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M12 2.7 7.5 9a5.5 5.5 0 1 0 9 0L12 2.7Z" />
    <path d="M19 15.5l-2.5 3.5a3 3 0 0 0 4.9 3.4" />
  </Svg>
);

export const Shirt = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M9 3 4 6l1.5 4L8 9.5V21h8V9.5l2.5.5L20 6l-5-3a3 3 0 0 1-6 0Z" />
  </Svg>
);

export const Wallet = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M20 8V6.5A2.5 2.5 0 0 0 17.5 4h-11A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V16" />
    <path d="M21 11h-4.5a2.5 2.5 0 0 0 0 5H21v-5Z" />
  </Svg>
);

export const Layers = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="m12 2 9 5-9 5-9-5 9-5Z" />
    <path d="m3 12 9 5 9-5M3 17l9 5 9-5" />
  </Svg>
);

export const Filter = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />
  </Svg>
);

export const Download = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M12 3v12M7.5 10.5 12 15l4.5-4.5M4 20h16" />
  </Svg>
);

export const RefreshCw = (p: ComponentProps<"svg">) => (
  <Svg {...p}>
    <path d="M21 12a9 9 0 0 1-9 9 9 9 0 0 1-8.5-6M3 12a9 9 0 0 1 9-9 9 9 0 0 1 8.5 6" />
    <path d="M21 4v5h-5M3 20v-5h5" />
  </Svg>
);

export const GoogleIcon = (p: ComponentProps<"svg">) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    width="1em"
    height="1em"
    {...p}
  >
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.14H1.03v3.14C3.05 21.17 7.21 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.03 14.03a7.18 7.18 0 0 1 0-4.06V6.83H1.03a11.98 11.98 0 0 0 0 10.34l4-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.83c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.83 1.03 6.83l4 3.14c.98-2.95 3.73-5.14 6.97-5.14Z"
    />
  </svg>
);
