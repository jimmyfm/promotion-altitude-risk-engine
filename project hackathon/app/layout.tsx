import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "Promotion Altitude Risk Engine AI",
  description: "Decision-support promotion readiness with auditable AI + deterministic scoring.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main>
          <h1>Promotion Altitude Risk Engine AI</h1>
          <p>
            <strong>Decision Support Only:</strong> This product does not automate promotion decisions. Human review is required, with fairness and bias monitoring.
          </p>
          <nav>
            <Link href="/">Home</Link>
            <Link href="/auth">Auth</Link>
            <Link href="/setup">Setup Wizard</Link>
            <Link href="/employee">Employee View</Link>
            <Link href="/manager">Manager View</Link>
            <Link href="/tasks">Tasks</Link>
            <Link href="/kpi-builder">KPI Builder</Link>
          </nav>
          {children}
        </main>
      </body>
    </html>
  );
}
