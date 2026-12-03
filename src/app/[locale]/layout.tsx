import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import ApolloClientProvider from "@/lib/apollo/provider";
import { AuthProvider } from "@/lib/auth/AuthContext";
import Header from "@/components/layout/Header";
import TopUtilityBar from "@/components/layout/TopUtilityBar";
import Footer from "@/components/layout/Footer";
import GlobalScrollNavigation from "@/components/navigation/GlobalScrollNavigation";
import MobileBottomNavigation from "@/components/navigation/MobileBottomNavigation";
import CartDrawer from "@/components/cart/CartDrawer";
import { getCatalogProducts } from "@/lib/catalog-products";
import { getMegaMenuData } from "@/lib/mega-menu";
import { toNavbarSearchProduct } from "@/lib/product-search";
import "../globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ROBOT MALL",
  description: "ROBOT MALL smart technology and cleaning solutions.",
  icons: { icon: "/robotmall-favicon.png" },
};

export function generateStaticParams() {
  return [{ locale: "mn" }, { locale: "en" }];
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <meta name="color-scheme" content="light" />
      </head>
      <body className="min-h-full bg-background text-foreground">
        <ApolloClientProvider>
          <AuthProvider>
            <NextIntlClientProvider messages={messages}>
               <TopUtilityBar />
                 <Header megaMenu={getMegaMenuData(locale)} searchProducts={getCatalogProducts(locale).map(toNavbarSearchProduct)} />
                <CartDrawer />
                 <GlobalScrollNavigation />
                 <MobileBottomNavigation />
               <main className="site-main-with-utility">{children}</main>
              <Footer />
            </NextIntlClientProvider>
          </AuthProvider>
        </ApolloClientProvider>
      </body>
    </html>
  );
}
