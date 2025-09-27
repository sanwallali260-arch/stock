"use client";

import { useState } from "react";

type Point = { x: number; y: number };

function linearRegression(points: Point[]) {
  // returns {slope, intercept} using least squares
  const n = points.length;
  if (n === 0) return { slope: 0, intercept: 0 };
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
    sumXY += p.x * p.y;
    sumXX += p.x * p.x;
  }
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n };
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

function formatNumber(n: number) {
  return Number.isFinite(n) ? n.toFixed(2) : "-";
}

export default function PredictPage() {
  const [ticker, setTicker] = useState("AAPL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [closes, setCloses] = useState<{ date: string; close: number }[] | null>(null);
  const [predicted, setPredicted] = useState<number | null>(null);

  const fetchAndPredict = async () => {
    setError(null);
    setCloses(null);
    setPredicted(null);

    const symbol = ticker.trim().toUpperCase();
    if (!symbol) {
      setError("Enter a ticker symbol.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/stock?ticker=${encodeURIComponent(symbol)}`);
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `API error: ${res.status}`);
      }
      const json = await res.json();
      // json.expected: { historic: [{date, close}], source: ... }
      if (!json.historic || json.historic.length === 0) {
        throw new Error("No historical data returned.");
      }

      // Use most recent N days (e.g., 60) for regression
      const N = 60;
      const sorted = json.historic.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
      const recent = sorted.slice(-N);

      // Prepare points x=0..n-1, y=close
      const points: Point[] = recent.map((p: any, i: number) => ({ x: i, y: Number(p.close) }));
      const { slope, intercept } = linearRegression(points);
      const nextX = points.length; // predict next index
      const nextY = slope * nextX + intercept;

      setCloses(recent.map((r: any) => ({ date: r.date, close: Number(r.close) })));
      setPredicted(nextY);
    } catch (err: any) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  // Simple SVG line chart (without dependencies)
  const LineChartSVG = ({ data }: { data: { date: string; close: number }[] }) => {
    if (!data || data.length === 0) return null;
    const width = 700;
    const height = 200;
    const padding = 30;
    const vals = data.map((d) => d.close);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const xStep = (width - padding * 2) / (data.length - 1 || 1);

    const points = data.map((d, i) => {
      const x = padding + i * xStep;
      const y = padding + (1 - (d.close - min) / (max - min || 1)) * (height - padding * 2);
      return `${x},${y}`;
    });

    return (
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="mx-auto">
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth={2}
          points={points.join(" ")}
        />
        {/* circles */}
        {data.map((d, i) => {
          const x = padding + i * xStep;
          const y = padding + (1 - (d.close - min) / (max - min || 1)) * (height - padding * 2);
          return <circle key={i} cx={x} cy={y} r={2} fill="#1e40af" />;
        })}
      </svg>
    );
  };

  return (
    <section className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Predict Next Closing Price</h2>

      <div className="mb-4 flex gap-2">
        <input
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          className="border px-3 py-2 rounded w-40"
          placeholder="Ticker (e.g. AAPL)"
        />
        <button
          onClick={fetchAndPredict}
          disabled={loading}
          className="bg-sky-700 text-white px-4 py-2 rounded hover:bg-sky-800 disabled:opacity-60"
        >
          {loading ? "Loading..." : "Predict"}
        </button>
      </div>

      {error && <div className="mb-4 text-red-600">{error}</div>}

      {closes && (
        <div className="bg-white p-4 rounded shadow mb-4">
          <h3 className="font-semibold mb-2">Recent Closes (most recent last)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-600">
                  <th className="pr-4">Date</th>
                  <th>Close</th>
                </tr>
              </thead>
              <tbody>
                {closes.map((c) => (
                  <tr key={c.date}>
                    <td className="pr-4">{c.date}</td>
                    <td>{formatNumber(c.close)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4">
            <h4 className="font-semibold mb-2">Price trend</h4>
            <LineChartSVG data={closes} />
          </div>
        </div>
      )}

      {predicted !== null && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded shadow">
          <strong>Predicted next close:</strong>{" "}
          <span className="ml-2 text-xl">{formatNumber(predicted)}</span>
          <div className="text-sm text-gray-600 mt-1">
            (simple linear regression on last {closes?.length ?? 0} closes)
          </div>
        </div>
      )}
    </section>
  );
}
