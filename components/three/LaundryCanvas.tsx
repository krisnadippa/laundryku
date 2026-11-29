"use client";

import dynamic from "next/dynamic";

/**
 * Canvas WebGL dimuat lazy di sisi klien supaya bundel three.js tidak
 * ikut ter-render saat SSR dan tidak menghambat First Contentful Paint.
 */
const LaundryScene = dynamic(
  () => import("./LaundryScene").then((mod) => mod.LaundryScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-12 w-12 animate-pulse rounded-bubble bg-primary-soft" />
      </div>
    ),
  },
);

export function LaundryCanvas({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <LaundryScene />
    </div>
  );
}
