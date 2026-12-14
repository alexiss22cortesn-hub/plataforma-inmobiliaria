import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_NOMBRE_PLATAFORMA ?? "Plataforma inmobiliaria",
  icons: { icon: "/icono/192", apple: "/icono/192" },
  appleWebApp: { capable: true, statusBarStyle: "default" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CL" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
