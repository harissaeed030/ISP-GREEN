const cards = [
  ["Customers", "Customer records, packages and service lifecycle"],
  ["Billing", "Invoices, collections, dues and receipts"],
  ["MikroTik + RADIUS", "Router inventory, PPPoE and session management"],
  ["Network monitoring", "Device health, traffic, latency and alerts"],
  ["Customer portal", "Private customer access to their own account"],
  ["ACS + WhatsApp + AI", "Device management, notifications and support assistance"]
];
export default function Home() {
  return <main className="wrap">
    <header><div className="logo">N</div><div><b>NEXUS</b><small>ISP OPERATIONS PLATFORM</small></div><span className="pill">DEVELOPMENT</span></header>
    <section className="hero"><p>ISP CONTROL CENTER</p><h1>Your network. One control center.</h1><div>Build a secure operating platform for customers, billing and network operations.</div></section>
    <section className="heading"><h2>Operations overview</h2><p>Live metrics will appear after secure database and service integrations are configured.</p></section>
    <div className="metrics">{["Total customers","Online sessions","Monthly collections","Network devices"].map(x=><article key={x}><small>{x}</small><strong>—</strong><em>Awaiting integration</em></article>)}</div>
    <section className="heading"><h2>Platform modules</h2><p>Core development workstreams</p></section>
    <div className="modules">{cards.map(([name,desc],i)=><article key={name}><span>0{i+1}</span><h3>{name}</h3><p>{desc}</p><label>Planned / in foundation</label></article>)}</div>
    <aside><b>Integration status</b><p>This starter intentionally uses placeholders, not fabricated ISP data. Authentication, database, MikroTik, RADIUS, WhatsApp and ACS connections must be implemented and tested before production.</p></aside>
    <footer>NEXUS · ISP-GREEN · Secure by design</footer>
  </main>;
}
