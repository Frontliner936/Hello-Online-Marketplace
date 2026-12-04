"use client";

import { useState } from "react";

type Tab = "Overview" | "Orders" | "Services" | "Customers";

const tabs: Tab[] = ["Overview", "Orders", "Services", "Customers"];
const icons = ["▦", "▤", "◇", "♙"];
const today = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Dar_es_Salaam",
}).format(new Date());

export default function AdminPage({ adminEmail }: { adminEmail: string }) {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/"><span className="brand-mark">K</span><span>KALO <b>ADMIN</b></span></a>
        <div className="admin-side-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {tabs.map((item, index) => (
            <button key={item} className={tab === item ? "selected" : ""} onClick={() => setTab(item)}>
              <span>{icons[index]}</span>{item}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-avatar">A</div><div><strong>{adminEmail}</strong><span>Administrator</span></div>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-breadcrumb">Workspace /</span> <strong>{tab}</strong></div>
          <a href="/" className="admin-view-site">View marketplace ↗</a>
        </header>
        <div className="admin-content">
          <div className="admin-heading">
            <div><div className="admin-eyebrow">KALO ONLINE EXPERTS</div><h1>{tab === "Overview" ? "Good day, Admin" : tab}</h1><p>{tab === "Overview" ? "Live marketplace reporting will appear here when connected." : `Manage marketplace ${tab.toLowerCase()} here.`}</p></div>
            <span className="admin-date">{today}</span>
          </div>

          {tab === "Overview" && <>
            <div className="admin-stats">
              <article><span className="stat-icon green">▤</span><span className="stat-label">Total orders</span><strong>—</strong><small>Live order data unavailable</small></article>
              <article><span className="stat-icon amber">◷</span><span className="stat-label">Pending orders</span><strong>—</strong><small>Live order data unavailable</small></article>
              <article><span className="stat-icon blue">♙</span><span className="stat-label">Customers</span><strong>—</strong><small>Live customer data unavailable</small></article>
              <article><span className="stat-icon violet">↗</span><span className="stat-label">Revenue</span><strong>—</strong><small>Live payment data unavailable</small></article>
            </div>
            <div className="admin-panel">
              <div className="admin-panel-head"><div><h2>Recent orders</h2><p>Latest customer requests will appear here when order data is connected.</p></div><button className="admin-outline-btn" onClick={() => setTab("Orders")}>View orders →</button></div>
              <p className="admin-empty">No live order data is connected. No sample orders are shown.</p>
            </div>
            <div className="admin-bottom-grid">
              <div className="admin-panel"><div className="admin-panel-head"><div><h2>Popular services</h2><p>Service activity will appear when live order data is connected.</p></div></div><p className="admin-empty">No live service activity is available.</p></div>
              <div className="admin-panel admin-notice"><span className="notice-icon">i</span><h2>Live data setup</h2><p>This dashboard currently has no connected order, service catalogue, customer, or payment reporting data. It will not display sample records or made-up totals.</p></div>
            </div>
          </>}

          {tab === "Orders" && <div className="admin-panel"><div className="admin-panel-head"><div><h2>Orders</h2><p>Order records will appear here when connected.</p></div></div><p className="admin-empty">No live order data is connected. No sample orders are shown.</p></div>}

          {tab === "Services" && <div className="admin-panel"><div className="admin-panel-head"><div><h2>Service catalogue</h2><p>Live expert service offers will appear here when connected.</p></div></div><p className="admin-empty">No live service catalogue data is connected. No example services are shown.</p></div>}

          {tab === "Customers" && <div className="admin-panel"><div className="admin-panel-head"><div><h2>Customers</h2><p>Registered customer records will appear here when connected.</p></div></div><p className="admin-empty">No live customer data is connected. No placeholder customers are shown.</p></div>}

          <footer className="admin-footer">© {new Date().getFullYear()} KALO ONLINE EXPERTS · Admin workspace <span>Live data source not connected</span></footer>
        </div>
      </section>
    </main>
  );
}
