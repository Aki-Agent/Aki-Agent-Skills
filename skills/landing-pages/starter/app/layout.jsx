import '@/styles/base.css';
import '@/styles/visuals.css';
import content from '@/content/page.json';

export default function RootLayout({ children }) {
  return (
    <html lang={content.lang || 'en'} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
