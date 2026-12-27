import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CampusAssist AI — Your Intelligent Campus Companion',
  description:
    'Interactive EdTech campus assistant combining an in-browser TF-IDF NLP engine, client-side document retrieval (RAG), and hybrid Gemini AI support in English and Telugu.',
  openGraph: {
    title: 'CampusAssist AI — Your Intelligent Campus Companion',
    description:
      'Interactive EdTech campus assistant combining an in-browser TF-IDF NLP engine, client-side document retrieval (RAG), and hybrid Gemini AI support in English and Telugu.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CampusAssist AI — Your Intelligent Campus Companion',
    description:
      'Interactive EdTech campus assistant combining an in-browser TF-IDF NLP engine, client-side document retrieval (RAG), and hybrid Gemini AI support in English and Telugu.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="bg-[#F6F8FC] text-[#0B1633] dark:bg-[#070E20] dark:text-[#EEF2FF] transition-colors duration-200"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
