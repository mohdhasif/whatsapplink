export const metadata = { title: "WhatsApp Link", robots: { index: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, background: "#f6f7f9", color: "#111" }}>
        {children}
      </body>
    </html>
  );
}
