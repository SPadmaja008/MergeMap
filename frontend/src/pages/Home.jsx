import React, { useState } from "react";
export default function Home({ onSearch, loading, error }) {
  const [user, setUser] = useState("");
  function submit(event) {
    event.preventDefault();
    onSearch(user);
  }
  return (
    <div className="home">
      <nav className="topnav wrap">
        <a className="brand" href="#top">
          <span className="brandmark">M</span> MergeMap
        </a>
      </nav>
      <main id="top">
        <section className="hero wrap">
          <div className="hero-copy">
            <div className="eyebrow">GITHUB CONTRIBUTOR DASHBOARD</div>
            <h1>
              Your GitHub work,
              <br />
              <em>at a glance.</em>
            </h1>
            <p className="lead">
              Review your public pull requests, repositories, and recent GitHub
              activity in one place.
            </p>
            <form className="searchbox" id="explore" onSubmit={submit}>
              <span className="gh-icon">⌕</span>
              <input
                value={user}
                onChange={(event) => setUser(event.target.value)}
                placeholder="GitHub username"
                aria-label="GitHub username"
              />
              <button disabled={loading}>
                {loading ? "Loading…" : "View profile"} <span>→</span>
              </button>
            </form>
            {error && <div className="error">{error}</div>}
            <div className="hint">
              Example:{" "}
              <button
                className="example"
                onClick={() => {
                  setUser("torvalds");
                  onSearch("torvalds");
                }}
              >
                torvalds
              </button>
            </div>
          </div>
        </section>
        <section className="home-bottom wrap" id="about">
          <span className="brandmark small">M</span>
          <p>Public GitHub data, shown in one place.</p>
          <span className="foot-note">MERGEMAP</span>
        </section>
      </main>
    </div>
  );
}
