import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Zomato 3D | Futuristic Multi-Vendor Food Ordering & Delivery',
  description: 'Next-generation multi-vendor food delivery platform connecting Customers, Shop Owners, Delivery Partners, and Super Admin.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0D0D12] text-white min-h-screen flex flex-col antialiased selection:bg-[#E23744] selection:text-white">
        <main className="flex-1 flex flex-col relative w-full">
          {children}
        </main>
      </body>
    </html>
  );
}
