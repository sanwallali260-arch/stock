import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "Stock Price Predictor",
  description: "Simple stock price predictor demo (linear regression)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <header className="bg-slate-800 text-white p-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <h1 className="text-lg font-semibold">📈 Stock Price Predictor</h1>
            <nav className="space-x-4">
              <Link href="/" className="hover:underline">Home</Link>
              <Link href="/predict" className="hover:underline">Predict</Link>
            </nav>
          </div>
        </header>

        <main className="max-w-6xl mx-auto p-6">{children}</main>

        <footer className="text-center text-sm text-gray-600 py-6">
          © 2025 — Demo only. Uses Alpha Vantage (you must supply API key).
        </footer>
      </body>
    </html>
  );
}
