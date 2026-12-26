import type { Metadata } from 'next';
import { Geist, Geist_Mono, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

// next/font wants every font in a constant, also when nothing reads it.
// The style sheet and the drawings on the canvas call these fonts by their own names: Geist, Geist Mono, JetBrains Mono.
const geist = Geist({ subsets: ['latin'], weight: ['500', '700'], adjustFontFallback: false });
const geistMono = Geist_Mono({ subsets: ['latin'], weight: '400', adjustFontFallback: false });
const jetBrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['500', '700'], adjustFontFallback: false });

const title = 'Levi | Security solution architect and full-stack developer'; // in link previews, where there is room
const description = 'I design how security systems connect, and I write the code.';

export const metadata: Metadata = {
  metadataBase: new URL('https://525mg.vercel.app'), // the picture in link previews is asked for here: change it together with the domain
  title: "Levi's Portfolio", // in the tab
  description,
  openGraph: { type: 'website', title, description },
  twitter: { card: 'summary_large_image', title }
};

// draw: only the opening line shows. The engine takes the class away when the line is finished.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="draw">
      <body data-s="closed">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
