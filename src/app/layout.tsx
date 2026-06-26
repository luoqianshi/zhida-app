import type { Metadata } from 'next';
import { Outfit, Noto_Sans_SC } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
});

const notoSansSC = Noto_Sans_SC({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: '智答知识库',
  description: '企业内部知识问答系统',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body className={`${outfit.variable} ${notoSansSC.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
