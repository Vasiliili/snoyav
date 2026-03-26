import './globals.css';
import Script from 'next/script';

export const metadata = {
  title: 'СНОЯВЬ',
  description: 'Сон — скрытая часть души',
  manifest: '/manifest.json',

  verification: {
    yandex: '5ecdcd4b92b72e0a',
    google: '_9ymWR_X7sdwoaxXeWoB61OQ3dmso7OKPCYXemADVlk',
  },

  icons: {
    icon: '/favicon.ico',
    apple: '/icon-192.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>

      <Script id="snoyav-sw-register" strategy="afterInteractive">
        {`
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function () {
              navigator.serviceWorker.register('/sw.js').catch(function (error) {
                console.error('Service Worker registration failed:', error);
              });
            });
          }
        `}
      </Script>
    </html>
  );
}