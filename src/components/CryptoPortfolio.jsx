import React, { useEffect, useState } from "react";

// Default export React component
// Usage: drop this file into a React app (create-react-app, Vite, Next.js client component)
// Tailwind CSS assumed to be available in the project.

export default function CryptoPortfolio() {
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(true);
  const [queryError, setQueryError] = useState(null);
  const [engagements, setEngagements] = useState(5); // X default

  // Example portfolio (symbol, coinGecko id, amount owned)
  const portfolio = [
    { symbol: "BTC", id: "bitcoin", amount: 0.25 },
    { symbol: "ETH", id: "ethereum", amount: 1.5 },
    { symbol: "ADA", id: "cardano", amount: 500 },
  ];

  useEffect(() => {
    let mounted = true;
    async function fetchPrices() {
      setLoading(true);
      setQueryError(null);
      try {
        const ids = portfolio.map((p) => p.id).join(",");
        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
        );
        if (!res.ok) throw new Error(`API error ${res.status}`);
        const data = await res.json();
        if (mounted) {
          setPrices(data);
        }
      } catch (err) {
        console.error(err);
        if (mounted) setQueryError(err.message || "Unknown error");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchPrices();
    const interval = setInterval(fetchPrices, 60_000); // refresh every 60s
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const totalValue = portfolio.reduce((acc, p) => {
    const price = prices[p.id]?.usd ?? 0;
    return acc + price * p.amount;
  }, 0);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Crypto Portfolio</h1>
            <p className="text-sm text-slate-500 mt-1">Live prices from CoinGecko • Engagements shown as X</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs text-slate-500">Total value</div>
              <div className="text-lg font-medium">{loading ? "..." : `$${totalValue.toLocaleString(undefined, {maximumFractionDigits:2})}`}</div>
            </div>
            <div className="p-2 bg-white rounded-xl shadow">
              <label className="text-xs text-slate-500 block">Engagements (X)</label>
              <input
                type="number"
                value={engagements}
                min={0}
                onChange={(e) => setEngagements(Number(e.target.value || 0))}
                className="w-20 mt-1 px-2 py-1 border rounded-md text-sm"
              />
            </div>
          </div>
        </header>

        <main>
          <div className="bg-white rounded-2xl shadow p-4">
            <table className="w-full table-auto">
              <thead>
                <tr className="text-left text-sm text-slate-600">
                  <th className="pb-2">Coin</th>
                  <th className="pb-2">Holdings</th>
                  <th className="pb-2">Price (USD)</th>
                  <th className="pb-2">Value (USD)</th>
                  <th className="pb-2">24h %</th>
                  <th className="pb-2">Engagements</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.map((p) => {
                  const price = prices[p.id]?.usd ?? 0;
                  const change = prices[p.id]?.usd_24h_change ?? 0;
                  const value = price * p.amount;
                  return (
                    <tr key={p.id} className="border-t last:border-b">
                      <td className="py-3">
                        <div className="font-medium">{p.symbol}</div>
                        <div className="text-xs text-slate-500">{p.id}</div>
                      </td>
                      <td className="py-3">{p.amount}</td>
                      <td className="py-3">{loading ? '...' : `$${price.toLocaleString(undefined, {maximumFractionDigits:2})}`}</td>
                      <td className="py-3">{loading ? '...' : `$${value.toLocaleString(undefined, {maximumFractionDigits:2})}`}</td>
                      <td className={`py-3 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {loading ? '...' : `${change.toFixed(2)}%`}
                      </td>
                      <td className="py-3">
                        {/* X engagements shown here; you can change X using the input top-right. */}
                        <div className="inline-flex items-center gap-2">
                          <div className="px-3 py-1 rounded-full bg-slate-100 text-sm font-medium">{engagements}</div>
                          <EngageButtons engagements={engagements} onChange={(v) => setEngagements(v)} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {queryError && (
              <div className="mt-4 text-sm text-red-600">Error fetching prices: {queryError}</div>
            )}

            <div className="mt-6 flex items-center justify-between text-sm text-slate-600">
              <div>Last updated: {new Date().toLocaleString()}</div>
              <div className="italic">Tip: change the Engagements value to test UX interactions.</div>
            </div>
          </div>

          <section className="mt-6">
            <div className="bg-white rounded-2xl shadow p-4">
              <h2 className="font-semibold mb-2">Quick actions</h2>
              <div className="flex gap-3">
                <button
                  onClick={() => alert('Buy flow not implemented — this is a UI demo.')}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-white"
                >
                  Buy
                </button>
                <button
                  onClick={() => alert('Sell flow not implemented — this is a UI demo.')}
                  className="px-4 py-2 rounded-lg border"
                >
                  Sell
                </button>
                <button
                  onClick={() => { navigator.clipboard?.writeText(JSON.stringify({ portfolio, engagements }, null, 2)); alert('Portfolio copied to clipboard.') }}
                  className="px-4 py-2 rounded-lg border"
                >
                  Export
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function EngageButtons({ engagements, onChange }) {
  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onChange(Math.max(0, engagements - 1))}
        className="px-2 py-0.5 rounded-md border text-xs"
        aria-label="decrease engagements"
      >
        -
      </button>
      <button
        onClick={() => onChange(engagements + 1)}
        className="px-2 py-0.5 rounded-md border text-xs"
        aria-label="increase engagements"
      >
        +
      </button>
    </div>
  );
}
