import './globals.css';

export const metadata = {
  title: 'Snake Evolution',
  description: 'Colorful Arcade Snake Arena Game powered by Phaser 3 & Next.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
