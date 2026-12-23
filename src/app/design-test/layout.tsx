import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import { Switcher } from "@/components/design-test/switcher";

/**
 * Stage 18 direction test. A noindex route outside the public site chrome that
 * shows the same hero and the same project section three ways, so one direction
 * can be chosen from screenshots before any real page is touched.
 */

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Design directions",
  robots: { index: false, follow: false },
};

export default function DesignTestLayout({ children }: { children: ReactNode }) {
  return (
    <div className={newsreader.variable}>
      <Switcher />
      {children}
    </div>
  );
}
