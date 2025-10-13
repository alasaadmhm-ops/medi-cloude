import type { Metadata } from "next";
import "./globals.css";
import { Inter, Vazirmatn } from "next/font/google";
import { getLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { AuthProvider } from "@/providers/AuthProvider";
import { cookies } from "next/headers";
import { initAuthState } from "@/lib/stores/auth.store";
import { Toaster } from "sonner";
import { DirectionProvider } from '@radix-ui/react-direction';

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic"],
});

export const metadata: Metadata = {
  title: "MediCloud Dashboard",
  description: "Clinic Management Platform",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const cookieJar = await cookies()
  const token = cookieJar.get("auth_token")?.value;
  const authState = await initAuthState(token)


  return (
    <html lang={locale} dir={dir} translate="no">
      <body
        className={`${inter.variable} ${vazirmatn.variable} ${vazirmatn.className} ${inter.className} antialiased`}
        suppressHydrationWarning
      >
        <NextIntlClientProvider>
          <AuthProvider initialState={authState}>
              {children}
              <Toaster />
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
