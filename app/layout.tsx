export const metadata = { title: 'FitTrack Mobile', description: 'Offline-first workout tracker' };

export default function RootLayout({ children }:{ children: React.ReactNode }){
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#0ea5e9" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="stylesheet" href="/globals.css" />
      </head>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
