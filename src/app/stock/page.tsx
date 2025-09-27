import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const ticker = url.searchParams.get("ticker");
  if (!ticker) return NextResponse.json({ error: "ticker required" }, { status: 400 });

  const key = process.env.ALPHA_VANTAGE_KEY;
  if (!key) return NextResponse.json({ error: "server: missing ALPHA_VANTAGE_KEY" }, { status: 500 });

  // Alpha Vantage TIME_SERIES_DAILY_ADJUSTED
  const apiUrl = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY_ADJUSTED&symbol=${encodeURIComponent(
    ticker
  )}&outputsize=compact&apikey=${encodeURIComponent(key)}`;

  try {
    const r = await fetch(apiUrl);
    if (!r.ok) return NextResponse.json({ error: "fetch error" }, { status: 502 });
    const json = await r.json();

    // handle API error messages
    if (json["Error Message"] || json["Note"]) {
      return NextResponse.json({ error: json["Error Message"] || json["Note"] || "API error" }, { status: 502 });
    }

    const timeSeries = json["Time Series (Daily)"];
    if (!timeSeries) {
      return NextResponse.json({ error: "no time series returned" }, { status: 502 });
    }

    // convert to array of {date, close}
    const historic = Object.keys(timeSeries).map((date) => ({
      date,
      close: timeSeries[date]["4. close"],
    }));

    // return
    return NextResponse.json({ symbol: ticker.toUpperCase(), historic });
  } catch (err: any) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
