import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
const pages = [
  "Overview",
  "Pull requests",
  "Repositories",
  "Activity",
  "Bottlenecks",
];
const icons = ["▦", "↗", "◫", "⌁", "⚑"];
const colors = ["#8b7cff", "#58d6c4", "#ffc46b", "#f27e9c", "#7eb8ff"];
const date = (s) =>
  s
    ? new Date(s).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";
const ago = (s) => {
  let d = Math.floor((Date.now() - new Date(s)) / 86400000);
  return Number.isFinite(d) ? `${d}d ago` : "—";
};
function Stat({ label, value, note, icon }) {
  return (
    <div className="stat">
      <div className="stat-top">
        <span>{label}</span>
        <i>{icon}</i>
      </div>
      <b>{value}</b>
      <small>{note}</small>
    </div>
  );
}
function Badge({ status }) {
  return (
    <span className={`badge ${status}`}>
      {status === "merged"
        ? "● Merged"
        : status === "open"
          ? "◉ Open"
          : status === "draft"
            ? "◌ Draft"
            : "● Closed"}
    </span>
  );
}
export default function Dashboard({ data, onSearch, loading }) {
  const [page, setPage] = useState("Overview"),
    [filter, setFilter] = useState("All statuses"),
    [repo, setRepo] = useState("All repositories"),
    [query, setQuery] = useState("");
  const {
    profile: p,
    prs,
    repositories: r,
    activity: a,
    analytics: n,
    bottlenecks: b,
  } = data;
  const name = p.name || p.login;
  const filtered = useMemo(
    () =>
      prs.filter(
        (x) =>
          (filter === "All statuses" || x.status === filter.toLowerCase()) &&
          (repo === "All repositories" || x.repository === repo) &&
          x.title.toLowerCase().includes(query.toLowerCase()),
      ),
    [prs, filter, repo, query],
  );
  const lang = Object.entries(
    r.reduce((o, x) => {
      if (x.language) o[x.language] = (o[x.language] || 0) + 1;
      return o;
    }, {}),
  ).map(([name, value]) => ({ name, value }));
  const month = Object.groupBy
    ? Object.groupBy(a, (x) =>
        new Date(x.createdAt).toLocaleString(undefined, { month: "short" }),
      )
    : a.reduce((o, x) => {
        const k = new Date(x.createdAt).toLocaleString(undefined, {
          month: "short",
        });
        (o[k] ??= []).push(x);
        return o;
      }, {});
  const monthly = Object.entries(month)
    .map(([month, items]) => ({ month, count: items.length }))
    .slice(-6);
  const oldest = [...prs]
    .filter((x) => x.status === "open")
    .sort((x, y) => new Date(x.createdAt) - new Date(y.createdAt))
    .slice(0, 4);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.location.href = "/";
          }}
        >
          <span className="brandmark">M</span> MergeMap
        </a>
        <div className="side-caption">WORKSPACE</div>
        <div className="side-user">
          <img src={p.avatar_url} />
          <span>
            <b>{p.login}</b>
            <small>GitHub contributor</small>
          </span>
          <i>⌄</i>
        </div>
        <div className="side-caption nav-caption">ANALYTICS</div>
        {pages.map((x, i) => (
          <button
            key={x}
            className={`side-link ${page === x ? "active" : ""}`}
            onClick={() => setPage(x)}
          >
            <span>{icons[i]}</span>
            {x}
            {x === "Bottlenecks" && b.length > 0 && <em>{b.length}</em>}
          </button>
        ))}
        <div className="side-bottom">
          <div className="side-note">
            <span>✳</span>
            <b>Keep contributing</b>
            <p>Every merged PR moves open source forward.</p>
          </div>
          <small>MERGEMAP · PUBLIC DATA</small>
        </div>
      </aside>
      <main className="dash-main">
        <header className="dash-top">
          <div className="mobile-brand">
            <span className="brandmark">M</span> MergeMap
          </div>
          <div className="breadcrumb">
            Contributor <span>/</span> <b>{p.login}</b>
          </div>
          <div className="top-right">
            <span className="live-dot" /> Public profile data{" "}
            <span className="top-avatar">
              <img src={p.avatar_url} />
            </span>
          </div>
        </header>
        <div className="dash-content">
          {page === "Overview" && (
            <>
              <div className="welcome">
                <div>
                  <div className="eyebrow">PUBLIC GITHUB ACTIVITY</div>
                  <h1>Welcome, {name.split(" ")[0]}</h1>
                  <p>Here is a summary of your public GitHub activity.</p>
                </div>
                <a
                  className="outline-btn"
                  href={p.html_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  View GitHub profile ↗
                </a>
              </div>
              <section className="profile-strip">
                <img src={p.avatar_url} />
                <div className="profile-name">
                  <b>{name}</b>
                  <span>@{p.login}</span>
                  {p.bio && <p>{p.bio}</p>}
                </div>
                <div className="profile-meta">
                  <span>⌖ {p.location || "Location not set"}</span>
                  <span>◈ {p.company || "No company listed"}</span>
                </div>
                <div className="profile-social">
                  <b>
                    {p.followers}
                    <small>Followers</small>
                  </b>
                  <b>
                    {p.following}
                    <small>Following</small>
                  </b>
                </div>
              </section>
              <section className="stats-grid">
                <Stat
                  label="Pull requests"
                  value={n.totalPullRequests}
                  note="Found in GitHub search"
                  icon="↗"
                />
                <Stat
                  label="Merged"
                  value={n.mergedPullRequests}
                  note={`${n.mergePercentage}% merge rate`}
                  icon="✓"
                />
                <Stat
                  label="Open PRs"
                  value={n.openPullRequests}
                  note="Awaiting resolution"
                  icon="◉"
                />
                <Stat
                  label="Repositories"
                  value={p.public_repos}
                  note="Public repositories"
                  icon="◫"
                />
              </section>
              <div className="overview-grid">
                <section className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Activity pulse</h2>
                      <p>Public GitHub events · recent window</p>
                    </div>
                    <button
                      className="text-btn"
                      onClick={() => setPage("Activity")}
                    >
                      View activity ↗
                    </button>
                  </div>
                  <div className="chart-wrap">
                    {monthly.length ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={monthly} barSize={28}>
                          <CartesianGrid stroke="#282c36" vertical={false} />
                          <XAxis
                            dataKey="month"
                            stroke="#737b8b"
                            tickLine={false}
                            axisLine={false}
                          />
                          <YAxis
                            stroke="#737b8b"
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                          />
                          <Tooltip
                            contentStyle={{
                              background: "#222630",
                              border: "1px solid #343a48",
                              borderRadius: 8,
                            }}
                          />
                          <Bar
                            dataKey="count"
                            fill="#8b7cff"
                            radius={[5, 5, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="empty small-empty">
                        No recent public events returned by GitHub.
                      </div>
                    )}
                  </div>
                </section>
                <section className="panel language-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Language mix</h2>
                      <p>By public repository count</p>
                    </div>
                    <span className="small-count">{lang.length} LANGUAGES</span>
                  </div>
                  {lang.length ? (
                    <div className="pie-area">
                      <ResponsiveContainer width="55%" height="100%">
                        <PieChart>
                          <Pie
                            data={lang}
                            dataKey="value"
                            innerRadius={44}
                            outerRadius={66}
                            paddingAngle={4}
                          >
                            {lang.map((_, i) => (
                              <Cell key={i} fill={colors[i % colors.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="legend">
                        {lang.slice(0, 5).map((x, i) => (
                          <div key={x.name}>
                            <i
                              style={{ background: colors[i % colors.length] }}
                            />
                            {x.name}
                            <b>{x.value}</b>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="empty">
                      No language data in public repositories.
                    </div>
                  )}
                </section>
              </div>
              <div className="overview-grid lower-grid">
                <section className="panel recent-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Recent pull requests</h2>
                      <p>Recent pull requests</p>
                    </div>
                    <button
                      className="text-btn"
                      onClick={() => setPage("Pull requests")}
                    >
                      All pull requests ↗
                    </button>
                  </div>
                  <PRTable list={prs.slice(0, 5)} />
                </section>
                <section className="panel repos-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Top repositories</h2>
                      <p>Sorted by stars</p>
                    </div>
                    <button
                      className="text-btn"
                      onClick={() => setPage("Repositories")}
                    >
                      See all ↗
                    </button>
                  </div>
                  {[...r]
                    .sort((x, y) => y.stars - x.stars)
                    .slice(0, 4)
                    .map((x) => (
                      <div className="repo-line" key={x.fullName}>
                        <div>
                          <b>{x.name}</b>
                          <small>
                            {x.language || "Language not specified"}
                          </small>
                        </div>
                        <span>★ {x.stars}</span>
                      </div>
                    ))}
                </section>
              </div>
            </>
          )}
          {page === "Pull requests" && (
            <>
              <Title
                eyebrow="CONTRIBUTION DETAIL"
                title="Pull requests"
                subtitle="Explore authored PRs returned by GitHub Search. Results are capped at 1,000 by GitHub."
              />
              <div className="stats-grid">
                <Stat
                  label="Pull requests"
                  value={n.totalPullRequests}
                  note="Search API results"
                  icon="↗"
                />
                <Stat
                  label="Merged"
                  value={n.mergedPullRequests}
                  note="Merged pull requests"
                  icon="✓"
                />
                <Stat
                  label="OPEN"
                  value={n.openPullRequests}
                  note="Currently open"
                  icon="◉"
                />
                <Stat
                  label="Closed unmerged"
                  value={n.closedWithoutMerge}
                  note="Closed without merge"
                  icon="×"
                />
              </div>
              <section className="panel full-panel">
                <div className="filters">
                  <input
                    placeholder="Search PR title…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    {["All statuses", "Open", "Merged", "Closed", "Draft"].map(
                      (x) => (
                        <option key={x}>{x}</option>
                      ),
                    )}
                  </select>
                  <select
                    value={repo}
                    onChange={(e) => setRepo(e.target.value)}
                  >
                    <option>All repositories</option>
                    {[...new Set(prs.map((x) => x.repository))].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>
                <PRTable list={filtered} />
                {filtered.length === 0 && (
                  <div className="empty">
                    No pull requests match these filters.
                  </div>
                )}
              </section>
            </>
          )}
          {page === "Repositories" && (
            <>
              <Title
                eyebrow="YOUR OPEN SOURCE LANDSCAPE"
                title="Repositories"
                subtitle={`${p.public_repos} public repositories on this profile. GitHub returns up to 100 repositories here.`}
              />
              <div className="repo-grid">
                {r.map((x) => (
                  <a
                    className="repo-card"
                    key={x.fullName}
                    href={x.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="repo-card-top">
                      <span className="repo-symbol">◫</span>
                      <span>↗</span>
                    </div>
                    <h3>{x.name}</h3>
                    <p>{x.description || "No description provided."}</p>
                    <div className="repo-tags">
                      <span>{x.language || "Unspecified language"}</span>
                      <b>★ {x.stars}</b>
                      <b>⑂ {x.forks}</b>
                    </div>
                    <small>Updated {ago(x.updatedAt)}</small>
                  </a>
                ))}
              </div>
              {r.length === 0 && (
                <div className="panel empty">No public repositories found.</div>
              )}
            </>
          )}
          {page === "Activity" && (
            <>
              <Title
                eyebrow="RECENT PUBLIC EVENTS"
                title="Contribution activity"
                subtitle="Public GitHub events are a recent activity sample, not a complete historical contribution count."
              />
              <section className="panel full-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Event timeline</h2>
                    <p>{a.length} events returned by the public events API</p>
                  </div>
                </div>
                {a.length ? (
                  a.map((x, i) => (
                    <div className="event-line" key={i}>
                      <span className="event-icon">
                        {x.type.includes("PullRequest")
                          ? "↗"
                          : x.type.includes("Issue")
                            ? "◎"
                            : x.type.includes("Push")
                              ? "⌘"
                              : "✳"}
                      </span>
                      <div>
                        <b>{x.description}</b>
                        <small>{x.repository || "Public activity"}</small>
                      </div>
                      <time>{date(x.createdAt)}</time>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    No public events are currently available for this user.
                  </div>
                )}
              </section>
            </>
          )}
          {page === "Bottlenecks" && (
            <>
              <Title
                eyebrow="RULE BASED SIGNALS"
                title="Bottleneck analysis"
                subtitle="These are observable signals from public PR metadata. They do not prove that a pull request is blocked."
              />
              <div className="callout">
                ⓘ Review requests and waiting status are not inferred: GitHub
                Search results do not provide reliable per-PR review-request
                details here.
              </div>
              <section className="panel full-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Follow-up signals</h2>
                    <p>{b.length} open or draft PRs matched the rules below</p>
                  </div>
                </div>
                {b.length ? (
                  b.map((x) => (
                    <div className="warning-line" key={x.url}>
                      <span className="warning-icon">!</span>
                      <div>
                        <b>{x.title}</b>
                        <small>
                          {x.repository} · #{x.number} · Updated{" "}
                          {ago(x.updatedAt)}
                        </small>
                        <p>{x.explanation}</p>
                      </div>
                      <a href={x.url} target="_blank" rel="noreferrer">
                        Open PR ↗
                      </a>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    No draft PRs or open PRs idle for more than 7 days were
                    returned.
                  </div>
                )}
              </section>
              <section className="panel old-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Oldest open PRs</h2>
                    <p>Sorted by creation date</p>
                  </div>
                </div>
                {oldest.length ? (
                  oldest.map((x) => (
                    <div className="repo-line" key={x.url}>
                      <div>
                        <a href={x.url} target="_blank" rel="noreferrer">
                          <b>{x.title}</b>
                        </a>
                        <small>
                          {x.repository} · created {date(x.createdAt)}
                        </small>
                      </div>
                      <Badge status={x.status} />
                    </div>
                  ))
                ) : (
                  <div className="empty">No open pull requests found.</div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
function Title({ eyebrow, title, subtitle }) {
  return (
    <div className="page-title">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  );
}
function PRTable({ list }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>PULL REQUEST</th>
            <th>REPOSITORY</th>
            <th>STATUS</th>
            <th>CREATED</th>
            <th>UPDATED</th>
          </tr>
        </thead>
        <tbody>
          {list.map((x) => (
            <tr key={x.url}>
              <td>
                <a
                  className="pr-title"
                  href={x.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {x.title}
                </a>
                <small>
                  #{x.number}
                  {x.labels?.length ? ` · ${x.labels.join(", ")}` : ""}
                </small>
              </td>
              <td>{x.repository.split("/").pop()}</td>
              <td>
                <Badge status={x.status} />
              </td>
              <td>{date(x.createdAt)}</td>
              <td>{ago(x.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
