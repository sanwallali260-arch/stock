export default function HomePage() {
  return (
    <section className="text-center py-16">
      <h2 className="text-3xl font-bold mb-4">Stock Price Predictor</h2>
      <p className="text-gray-700 max-w-2xl mx-auto mb-8">
        Enter a stock ticker, fetch historical daily closes, and see a simple
        linear-regression prediction for the next close. This is an educational demo — not financial advice.
      </p>
      <div className="inline-block text-left bg-white p-6 rounded shadow">
        <h3 className="font-semibold mb-2">Quick steps</h3>
        <ol className="list-decimal pl-5 text-gray-700">
          <li>Set environment variable `ALPHA_VANTAGE_KEY` on the server.</li>
          <li>Go to the Predict page, enter a ticker (e.g. AAPL, MSFT) and click Predict.</li>
          <li>See historical closes and the predicted next close (linear regression).</li>
        </ol>
      </div>
    </section>
  );
}
