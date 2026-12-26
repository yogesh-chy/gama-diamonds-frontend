"use client";

import { useEffect, useState } from "react";
import { RefreshCw, TrendingUp, Save, Sparkles, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { adminApi, MetalRatesData } from "@/lib/api/admin";

export default function AdminMetalRatesPage() {
  const [rates, setRates] = useState<MetalRatesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Editable form state
  const [gold24k, setGold24k] = useState("");
  const [platinum950, setPlatinum950] = useState("");
  const [silver925, setSilver925] = useState("");
  const [markupPercent, setMarkupPercent] = useState("0");
  const [autoSync, setAutoSync] = useState(true);
  const [syncInterval, setSyncInterval] = useState("30");

  const applyData = (data: MetalRatesData) => {
    setRates(data);
    setGold24k(String(data.gold_per_gram?.["24K"] ?? "85.00"));
    setPlatinum950(String(data.platinum_950_per_gram ?? "32.00"));
    setSilver925(String(data.silver_925_per_gram ?? "1.10"));
    setMarkupPercent(String(data.gold_markup_percent ?? "0"));
    setAutoSync(Boolean(data.auto_sync_enabled));
    setSyncInterval(String(data.sync_interval_minutes ?? "30"));
  };

  const loadRates = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getMetalRates(false);
      applyData(res.data);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load metal rates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  const handleSyncNow = async () => {
    try {
      setSyncing(true);
      const res = await adminApi.syncMetalRates();
      applyData(res.data);
      const updated = res.data.recalculated_variants ?? 0;
      toast.success(`Synced live market rates! ${updated} dynamic variant(s) updated.`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || err?.message || "Failed to sync live market rates");
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await adminApi.updateMetalRates({
        gold_24k_per_gram: gold24k,
        platinum_950_per_gram: platinum950,
        silver_925_per_gram: silver925,
        gold_markup_percent: markupPercent,
        auto_sync_enabled: autoSync,
        sync_interval_minutes: parseInt(syncInterval, 10) || 30,
      });
      applyData(res.data);
      const updated = res.data.recalculated_variants ?? 0;
      toast.success(`Metal rates saved! ${updated} dynamic variant(s) recalculated.`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || err?.message || "Failed to save metal rates");
    } finally {
      setSaving(false);
    }
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: "#0c0c0c",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "4px",
    padding: "20px",
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    backgroundColor: "#050505",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    color: "#ffffff",
    fontSize: "13px",
    outline: "none",
    borderRadius: "2px",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "10px",
    fontWeight: 600,
    color: "#aaaaaa",
    textTransform: "uppercase",
    letterSpacing: "1px",
    marginBottom: "6px",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "1100px" }}>
      {/* Header */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", paddingBottom: "14px", borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 600, color: "#ffffff", margin: 0 }}>
            Live Metal Rates & Dynamic Pricing
          </h1>
        </div>

        <button
          onClick={handleSyncNow}
          disabled={syncing || loading}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 18px",
            backgroundColor: "#c6a45f",
            color: "#000000",
            border: "none",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "1px",
            textTransform: "uppercase",
            cursor: syncing ? "wait" : "pointer",
          }}
        >
          <RefreshCw style={{ width: 14, height: 14, animation: syncing ? "spin 1s linear infinite" : "none" }} />
          <span>{syncing ? "Syncing Market..." : "Sync Live Rate Now"}</span>
        </button>
      </div>

      {loading ? (
        <div style={{ padding: "40px", textAlign: "center", color: "#888888", fontSize: "12px" }}>
          Loading live metal rates...
        </div>
      ) : (
        <>
          {/* Live Karat Breakdown Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px" }}>
            {["24K", "22K", "18K", "14K", "9K"].map((karat) => (
              <div key={karat} style={{ ...cardStyle, padding: "14px 16px", borderColor: karat === "18K" ? "rgba(198, 164, 95, 0.4)" : "rgba(255,255,255,0.1)" }}>
                <div style={{ fontSize: "10px", color: "#c6a45f", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" }}>
                  {karat} Gold / gram
                </div>
                <div style={{ fontSize: "20px", fontWeight: 700, color: "#ffffff", marginTop: "6px", fontFamily: "'Playfair Display', serif" }}>
                  ${Number(rates?.gold_per_gram?.[karat] ?? 0).toFixed(2)}
                </div>
              </div>
            ))}
            <div style={{ ...cardStyle, padding: "14px 16px" }}>
              <div style={{ fontSize: "10px", color: "#a0a0a0", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" }}>
                950 Platinum / g
              </div>
              <div style={{ fontSize: "20px", fontWeight: 700, color: "#ffffff", marginTop: "6px", fontFamily: "'Playfair Display', serif" }}>
                ${Number(rates?.platinum_950_per_gram ?? 0).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Status Banner */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "12px 16px", backgroundColor: "rgba(198, 164, 95, 0.06)", border: "1px solid rgba(198, 164, 95, 0.25)", borderRadius: "4px", fontSize: "11px", color: "#dddddd" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <CheckCircle2 style={{ width: 15, height: 15, color: "#10b981" }} />
              <span>
                Active Dynamic Variants: <strong style={{ color: "#c6a45f" }}>{rates?.dynamic_variants_count ?? 0}</strong>
              </span>
              <span style={{ color: "#555" }}>|</span>
              <span>
                Source: <strong style={{ color: "#ffffff", textTransform: "uppercase" }}>{rates?.last_sync_source || "default"}</strong>
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#aaaaaa" }}>
              <Clock style={{ width: 13, height: 13 }} />
              <span>
                Last synced: {rates?.last_synced_at ? new Date(rates.last_synced_at).toLocaleString() : "Not synced yet"}
              </span>
            </div>
          </div>

          {/* Configuration Form */}
          <form onSubmit={handleSaveConfig} style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "10px" }}>
              <Sparkles style={{ width: 15, height: 15, color: "#c6a45f" }} />
              <h2 style={{ fontSize: "13px", fontWeight: 600, color: "#ffffff", margin: 0, textTransform: "uppercase", letterSpacing: "1px" }}>
                Rate & Auto-Sync Settings (Base USD / Gram)
              </h2>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "16px" }}>
              <div>
                <label style={labelStyle}>24K Gold Rate ($/g)</label>
                <input type="number" step="0.01" value={gold24k} onChange={(e) => setGold24k(e.target.value)} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>950 Platinum Rate ($/g)</label>
                <input type="number" step="0.01" value={platinum950} onChange={(e) => setPlatinum950(e.target.value)} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>925 Silver Rate ($/g)</label>
                <input type="number" step="0.01" value={silver925} onChange={(e) => setSilver925(e.target.value)} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Market Buffer / Markup (%)</label>
                <input type="number" step="0.01" value={markupPercent} onChange={(e) => setMarkupPercent(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Auto-Sync Interval (Minutes)</label>
                <input type="number" min="1" value={syncInterval} onChange={(e) => setSyncInterval(e.target.value)} style={inputStyle} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", paddingTop: "18px" }}>
                <input
                  id="autoSyncToggle"
                  type="checkbox"
                  checked={autoSync}
                  onChange={(e) => setAutoSync(e.target.checked)}
                  style={{ width: 16, height: 16, accentColor: "#c6a45f", cursor: "pointer" }}
                />
                <label htmlFor="autoSyncToggle" style={{ fontSize: "12px", color: "#ffffff", cursor: "pointer" }}>
                  Enable Automatic Live Spot Sync
                </label>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: "8px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 22px",
                  backgroundColor: "#c6a45f",
                  color: "#000000",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  cursor: saving ? "wait" : "pointer",
                }}
              >
                <Save style={{ width: 14, height: 14 }} />
                <span>{saving ? "Saving & Recalculating..." : "Save Rates & Recalculate Variants"}</span>
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
