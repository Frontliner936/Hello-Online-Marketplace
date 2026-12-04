"use client";

import { useMemo, useState } from "react";

type Order = { id: string; customer: string; service: string; date: string; amount: number; status: "Pending" | "In progress" | "Completed" };
type Tab = "Overview" | "Orders" | "Services" | "Customers";

const initialOrders: Order[] = [
  { id: "HOM-1048", customer: "Amina Joseph", service: "ATS CV", date: "04 Dec 2026", amount: 35000, status: "Pending" },
  { id: "HOM-1047", customer: "Daniel Peter", service: "Business Profile", date: "03 Dec 2026", amount: 80000, status: "In progress" },
  { id: "HOM-1046", customer: "Neema Michael", service: "Cover Letter", date: "03 Dec 2026", amount: 20000, status: "Completed" },
  { id: "HOM-1045", customer: "Baraka Hassan", service: "Graphic Design", date: "02 Dec 2026", amount: 50000, status: "In progress" },
  { id: "HOM-1044", customer: "Grace Emmanuel", service: "Document Typing", date: "01 Dec 2026", amount: 15000, status: "Pending" },
];

const services = [
  { name: "ATS CV", category: "Career", price: "TZS 35,000", availability: "Active" },
  { name: "Cover Letter", category: "Career", price: "TZS 20,000", availability: "Active" },
  { name: "Job Application Assistance", category: "Career", price: "Set price", availability: "Active" },
  { name: "Graphic Design", category: "Creative", price: "TZS 50,000", availability: "Active" },
  { name: "NIDA Assistance", category: "Document Support", price: "Set price", availability: "Active" },
  { name: "Business Profile", category: "Business", price: "TZS 80,000", availability: "Active" },
];

const customers = [
  { name: "Amina Joseph", email: "amina@example.com", orders: 3, joined: "Nov 28, 2026" },
  { name: "Daniel Peter", email: "daniel@example.com", orders: 2, joined: "Nov 25, 2026" },
  { name: "Neema Michael", email: "neema@example.com", orders: 4, joined: "Nov 20, 2026" },
  { name: "Baraka Hassan", email: "baraka@example.com", orders: 1, joined: "Nov 18, 2026" },
];

const money = (amount: number) => new Intl.NumberFormat("en-TZ", { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(amount);

export default function AdminPage({ adminEmail }: { adminEmail: string }) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const filteredOrders = useMemo(() => orders.filter((order) => `${order.id} ${order.customer} ${order.service} ${order.status}`.toLowerCase().includes(search.toLowerCase())), [orders, search]);

  const changeStatus = (id: string, status: Order["status"]) => setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order));

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/"><span className="brand-mark">K</span><span>KALO <b>ADMIN</b></span></a>
        <div className="admin-side-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {(["Overview", "Orders", "Services", "Customers"] as Tab[]).map((item, index) => (
            <button key={item} className={tab === item ? "selected" : ""} onClick={() => { setTab(item); setSearch(""); }}>
              <span>{["▦", "▤", "◇", "♙"][index]}</span>{item}
              {item === "Orders" && <small>{orders.filter((order) => order.status === "Pending").length}</small>}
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
            <div><div className="admin-eyebrow">KALO ONLINE EXPERTS</div><h1>{tab === "Overview" ? "Good day, Admin" : tab}</h1><p>{tab === "Overview" ? "Here’s what’s happening with your marketplace." : `Manage your marketplace ${tab.toLowerCase()} in one place.`}</p></div>
            <span className="admin-date">04 December 2026</span>
          </div>

          {tab === "Overview" && <>
            <div className="admin-stats">
              <article><span className="stat-icon green">▤</span><span className="stat-label">Total orders</span><strong>128</strong><small>Across all services</small></article>
              <article><span className="stat-icon amber">◷</span><span className="stat-label">Pending orders</span><strong>{orders.filter((order) => order.status === "Pending").length + 9}</strong><small>Need attention</small></article>
              <article><span className="stat-icon blue">♙</span><span className="stat-label">Customers</span><strong>86</strong><small>Registered customers</small></article>
              <article><span className="stat-icon violet">↗</span><span className="stat-label">Revenue</span><strong>TZS 2.4M</strong><small>Sample dashboard figure</small></article>
            </div>
            <div className="admin-panel">
              <div className="admin-panel-head"><div><h2>Recent orders</h2><p>Keep track of the latest customer requests.</p></div><button className="admin-outline-btn" onClick={() => setTab("Orders")}>View all orders →</button></div>
              <OrdersTable orders={orders.slice(0, 4)} onStatusChange={changeStatus} />
            </div>
            <div className="admin-bottom-grid">
              <div className="admin-panel"><div className="admin-panel-head"><div><h2>Popular services</h2><p>Frequently requested services.</p></div></div>{[["ATS CV","32 requests"],["Graphic Design","24 requests"],["Cover Letter","19 requests"]].map(([name, count]) => <div className="popular-row" key={name}><span className="popular-dot"/><strong>{name}</strong><span>{count}</span></div>)}</div>
              <div className="admin-panel admin-notice"><span className="notice-icon">i</span><h2>Admin setup checklist</h2><p>Connect a database, implement administrator sign-in, and configure payment verification before using this dashboard with real customer information.</p><button className="admin-outline-btn" onClick={() => setTab("Services")}>Review services →</button></div>
            </div>
          </>}

          {tab === "Orders" && <div className="admin-panel"><div className="admin-panel-head"><div><h2>All orders</h2><p>Update the status of customer requests.</p></div><input className="admin-search" placeholder="Search orders..." value={search} onChange={(event) => setSearch(event.target.value)} /></div><OrdersTable orders={filteredOrders} onStatusChange={changeStatus} /></div>}

          {tab === "Services" && <div className="admin-panel"><div className="admin-panel-head"><div><h2>Service catalogue</h2><p>Current marketplace service examples and pricing.</p></div><span className="admin-count">{services.length} services</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Service</th><th>Category</th><th>Price</th><th>Status</th></tr></thead><tbody>{services.map((service) => <tr key={service.name}><td><strong>{service.name}</strong></td><td>{service.category}</td><td>{service.price}</td><td><span className="status-pill completed">{service.availability}</span></td></tr>)}</tbody></table></div><p className="admin-footnote">Service editing and saving will be enabled when the database is connected.</p></div>}

          {tab === "Customers" && <div className="admin-panel"><div className="admin-panel-head"><div><h2>Customers</h2><p>Example customer directory.</p></div><span className="admin-count">{customers.length} shown</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Email</th><th>Orders</th><th>Joined</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.email}><td><strong>{customer.name}</strong></td><td>{customer.email}</td><td>{customer.orders}</td><td>{customer.joined}</td></tr>)}</tbody></table></div><p className="admin-footnote">These are placeholder records, not real registered users.</p></div>}
          <footer className="admin-footer">© 2026 KALO ONLINE EXPERTS · Admin workspace <span>Demo interface · Not connected to live data</span></footer>
        </div>
      </section>
    </main>
  );
}

function OrdersTable({ orders, onStatusChange }: { orders: Order[]; onStatusChange: (id: string, status: Order["status"]) => void }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order ID</th><th>Customer</th><th>Service</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong>{order.id}</strong></td><td>{order.customer}</td><td>{order.service}</td><td>{order.date}</td><td>{money(order.amount)}</td><td><select className={`status-select ${order.status.toLowerCase().replace(" ", "-")}`} value={order.status} onChange={(event) => onStatusChange(order.id, event.target.value as Order["status"])} aria-label={`Status for ${order.id}`}><option>Pending</option><option>In progress</option><option>Completed</option></select></td></tr>)}</tbody></table>{orders.length === 0 && <p className="admin-empty">No matching orders found.</p>}</div>;
}
