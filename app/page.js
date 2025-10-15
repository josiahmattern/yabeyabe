"use client";
import { useState } from "react";

export default function Home() {
  const [q, setQ] = useState("thinkpad t480");
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  async function runSearch() {
    setLoading(true);
    setErr(null);
    setItems([]);

    const params = new URLSearchParams({
      q,
      limit: "12",
      fieldgroups: "PRICE,REFINEMENTS,EXTENDED",
      filter: "price:[100..400],buyingOptions:{AUCTION|FIXED_PRICE}",
      sort: "price", // try endingSoonest too
    });

    const res = await fetch(`/api/ebay/search?${params}`, { cache: "no-store" });
    const json = await res.json();

    if (!res.ok) {
      setErr(json?.errors?.[0]?.message || json?.error || `HTTP ${res.status}`);
      setLoading(false);
      return;
    }

    setItems(json.itemSummaries ?? []);
    setLoading(false);
  }

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1>eBay Price Check</h1>

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <input value={q} onChange={e=>setQ(e.target.value)} />
        <button onClick={runSearch} disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {err && (
        <div style={{ marginTop: 12, color: "crimson" }}>
          <strong>Error:</strong> {err}
        </div>
      )}

      <ul style={{ marginTop: 16, display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(260px,1fr))" }}>
        {items.map((it) => (
          <li key={it.itemId} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 12 }}>
            <a href={it.itemWebUrl} target="_blank" rel="noreferrer">
              <strong>{it.title}</strong>
            </a>
            <div style={{ marginTop: 6 }}>
              {it.price ? `${it.price.value} ${it.price.currency}` : "—"}
              {it.buyingOptions?.length ? ` • ${it.buyingOptions.join(", ")}` : ""}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
