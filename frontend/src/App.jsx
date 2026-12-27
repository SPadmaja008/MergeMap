import React, { useState } from "react";
import { loadContributor, errorText } from "./services/api";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
export default function App() {
  const [data, setData] = useState(null),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  async function search(name) {
    const u = name.trim();
    if (!u) return;
    setLoading(true);
    setError("");
    try {
      setData(await loadContributor(u));
      window.history.pushState({}, "", `?user=${encodeURIComponent(u)}`);
    } catch (e) {
      setError(errorText(e));
      setData(null);
    } finally {
      setLoading(false);
    }
  }
  return data ? (
    <Dashboard data={data} onSearch={search} loading={loading} />
  ) : (
    <Home onSearch={search} loading={loading} error={error} />
  );
}
