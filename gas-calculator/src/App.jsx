import { useState, useMemo, createContext, useContext } from "react";
import { Analytics } from "@vercel/analytics/react";

const DarkCtx = createContext();
const useDark = () => useContext(DarkCtx);

const t = {
  light: {
    bg: "#f2f2f7", card: "#fff", text: "#1c1c1e", sub: "#8e8e93",
    input: "#f2f2f7", border: "#e5e5ea", winBg: "#f0fdf4",
    shadow: "0 0.5px 0 rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.06)",
    toggleBg: "#e5e5ea", toggleKnob: "#fff",
  },
  dark: {
    bg: "#1c1c1e", card: "#2c2c2e", text: "#f2f2f7", sub: "#8e8e93",
    input: "#3a3a3c", border: "#3a3a3c", winBg: "#1a2e1a",
    shadow: "0 1px 3px rgba(0,0,0,0.3)",
    toggleBg: "#3a3a3c", toggleKnob: "#f2f2f7",
  },
};

const defaults = { mpg: 25, gallons: 12, dist1: 2, price1: 3.29, dist2: 8, price2: 3.09 };

export default function GasCalc() {
  const [dark, setDark] = useState(false);
  const c = dark ? t.dark : t.light;

  const [v, setV] = useState(defaults);
  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }));

  const result = useMemo(() => {
    const { mpg, gallons, dist1, price1, dist2, price2 } = Object.fromEntries(
      Object.entries(v).map(([k, val]) => [k, parseFloat(val)])
    );
    if ([mpg, gallons, dist1, price1, dist2, price2].some((n) => isNaN(n) || n <= 0)) return null;

    const tripCost1 = (dist1 * 2) / mpg * price1;
    const tripCost2 = (dist2 * 2) / mpg * price2;
    const total1 = gallons * price1 + tripCost1;
    const total2 = gallons * price2 + tripCost2;
    const saved = total1 - total2;
    const winner = saved > 0.01 ? 2 : saved < -0.01 ? 1 : 0;

    return { tripCost1, tripCost2, total1, total2, saved, winner, price1, price2, gallons };
  }, [v]);

  const $ = (n) => "$" + n.toFixed(2);

  const card = {
    background: c.card, borderRadius: 14, padding: "16px 18px",
    marginBottom: 14, boxShadow: c.shadow,
  };

  return (
    <DarkCtx.Provider value={c}>
      <div style={{
        minHeight: "100vh", background: c.bg,
        fontFamily: "-apple-system, 'SF Pro Display', 'Helvetica Neue', sans-serif",
        padding: "20px 16px", boxSizing: "border-box",
        transition: "background 0.3s, color 0.3s",
      }}>
        <div style={{ maxWidth: 460, margin: "0 auto" }}>

          <h1 style={{ fontSize: 32, fontWeight: 700, textAlign: "center", color: c.text, margin: "0 0 4px", letterSpacing: -0.5 }}>
            ⛽ Worth the Drive?
          </h1>
          <p style={{ textAlign: "center", color: c.sub, fontSize: 16, margin: "0 0 24px" }}>
            See if the cheaper station actually saves money.
          </p>

          {/* Vehicle info */}
          <div style={card}>
            <div style={{ fontSize: 14, fontWeight: 600, color: c.sub, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12 }}>
              Your Vehicle
            </div>
            <IOSField label="Fuel economy" value={v.mpg} onChange={set("mpg")} suffix="mpg" />
            <IOSField label="Gallons to buy" value={v.gallons} onChange={set("gallons")} suffix="gal" last />
          </div>

          {/* Stations */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <StationCard n={1} dist={v.dist1} price={v.price1} onDist={set("dist1")} onPrice={set("price1")} color="#34c759" />
            <StationCard n={2} dist={v.dist2} price={v.price2} onDist={set("dist2")} onPrice={set("price2")} color="#007aff" />
          </div>

          {/* Helper text */}
          <p style={{
            textAlign: "center", color: c.sub, fontSize: 13, margin: "10px 0 0",
            fontStyle: "italic", lineHeight: 1.4,
          }}>
            Travel cost includes the round trip to each station and back.
          </p>

          {/* Results */}
          {result && (
            <div style={{ ...card, marginTop: 14, padding: 0, overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                <CostBreakdown label="Station 1" color="#34c759" pumpCost={result.gallons * result.price1} travelCost={result.tripCost1} total={result.total1} winner={result.winner === 1} />
                <CostBreakdown label="Station 2" color="#007aff" pumpCost={result.gallons * result.price2} travelCost={result.tripCost2} total={result.total2} winner={result.winner === 2} border />
              </div>

              <div style={{
                textAlign: "center", padding: "18px 16px",
                borderTop: `1px solid ${c.border}`,
                background: result.winner ? c.winBg : c.card,
                transition: "background 0.3s",
              }}>
                {result.winner ? (
                  <>
                    <div style={{ fontSize: 15, color: c.sub, marginBottom: 2 }}>Station {result.winner} saves you</div>
                    <div style={{ fontSize: 34, fontWeight: 700, color: "#34c759", letterSpacing: -1 }}>{$(Math.abs(result.saved))}</div>
                  </>
                ) : (
                  <div style={{ fontSize: 16, color: c.sub }}>Costs are essentially equal.</div>
                )}
              </div>
            </div>
          )}

          {/* Dark mode toggle */}
          <div style={{ textAlign: "center", marginTop: 24, marginBottom: 12 }}>
            <button onClick={() => setDark(!dark)} style={{
              background: "none", border: `1px solid ${c.border}`, borderRadius: 10, cursor: "pointer",
              fontSize: 15, color: c.sub, fontFamily: "inherit", fontWeight: 500,
              padding: "8px 20px",
            }}>
              {dark ? "Light" : "Dark"}
            </button>
          </div>
        </div>
      </div>
      <Analytics />
    </DarkCtx.Provider>
  );
}

function IOSField({ label, value, onChange, suffix, last }) {
  const c = useDark();
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "13px 0",
      borderBottom: last ? "none" : `1px solid ${c.border}`,
    }}>
      <label style={{ fontSize: 17, color: c.text }}>{label}</label>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input value={value} onChange={onChange} type="number" step="any"
          style={{
            width: 70, padding: "8px 10px", background: c.input, border: "none",
            borderRadius: 10, color: c.text, fontSize: 17, textAlign: "right", outline: "none",
            transition: "background 0.3s, color 0.3s",
          }} />
        <span style={{ color: c.sub, fontSize: 15, minWidth: 30 }}>{suffix}</span>
      </div>
    </div>
  );
}

function StationCard({ n, dist, price, onDist, onPrice, color }) {
  const c = useDark();
  return (
    <div style={{
      background: c.card, borderRadius: 14, padding: "14px 16px",
      boxShadow: c.shadow, transition: "background 0.3s",
    }}>
      <div style={{ fontSize: 16, fontWeight: 700, color, marginBottom: 14 }}>Station {n}</div>

      <label style={{ fontSize: 13, color: c.sub, display: "block", marginBottom: 5 }}>Distance, one-way (mi)</label>
      <input value={dist} onChange={onDist} type="number" step="any"
        style={{
          width: "100%", padding: "10px 12px", background: c.input, border: "none",
          borderRadius: 10, color: c.text, fontSize: 17, marginBottom: 12, outline: "none",
          boxSizing: "border-box", transition: "background 0.3s, color 0.3s",
        }} />

      <label style={{ fontSize: 13, color: c.sub, display: "block", marginBottom: 5 }}>Price ($/gal)</label>
      <input value={price} onChange={onPrice} type="number" step="any"
        style={{
          width: "100%", padding: "10px 12px", background: c.input, border: "none",
          borderRadius: 10, color: c.text, fontSize: 17, outline: "none",
          boxSizing: "border-box", transition: "background 0.3s, color 0.3s",
        }} />
    </div>
  );
}

function CostBreakdown({ label, color, pumpCost, travelCost, total, winner, border }) {
  const c = useDark();
  const $ = (n) => "$" + n.toFixed(2);
  return (
    <div style={{
      textAlign: "center", padding: "18px 12px",
      borderLeft: border ? `1px solid ${c.border}` : "none",
    }}>
      <div style={{ fontSize: 14, fontWeight: 600, color, marginBottom: 10 }}>{label}</div>
      <div style={{ fontSize: 14, color: c.sub }}>Pump: {$(pumpCost)}</div>
      <div style={{ fontSize: 14, color: c.sub, marginBottom: 8 }}>Travel: +{$(travelCost)}</div>
      <div style={{
        fontSize: 22, fontWeight: 700,
        color: winner ? "#34c759" : c.text,
      }}>{$(total)}{winner && " ✓"}</div>
    </div>
  );
}
