import type { Metadata } from "next";

export const metadata: Metadata = { title: "Panel", robots: { index: false } };

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-full bg-slate-50 text-slate-900">{children}</div>;
}
