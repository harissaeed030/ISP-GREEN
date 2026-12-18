export default function Home() {
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="mark">G</span><span>ISP-GREEN</span></div>
        <span className="environment">DEVELOPMENT</span>
      </header>
      <section className="hero">
        <p className="eyebrow">ISP OPERATIONS PLATFORM</p>
        <h1>Your network.<br /><span>Under control.</span></h1>
        <p className="intro">A single workspace for subscribers, billing, network services and customer support.</p>
        <div className="status"><span className="dot" /> Web application is running</div>
      </section>
      <section className="grid">
        <article className="tile"><span className="number">01</span><h2>Customers</h2><p>Subscriber records and service profiles.</p><small>COMING NEXT</small></article>
        <article className="tile"><span className="number">02</span><h2>Billing</h2><p>Plans, invoices, payments and reminders.</p><small>COMING NEXT</small></article>
        <article className="tile"><span className="number">03</span><h2>Network</h2><p>MikroTik, RADIUS, OLT and ONT integrations.</p><small>PLANNED</small></article>
      </section>
      <footer>ISP-GREEN · Foundation release 0.1.0</footer>
    </main>
  );
}
