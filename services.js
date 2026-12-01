/* Services page: built from content/services.json (editable on the admin page) */
(function () {
  const root = document.getElementById('services-page');     // services.html: all packages
  const detail = document.getElementById('service-detail');  // service.html?s=<slug>: one package
  if (!root && !detail) return;
  const esc = s => String(s ?? '').replace(/[&"<>]/g, c => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' }[c]));
  const ICONS = {
    play: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 14.5v-9l7 4.5-7 4.5z"/></svg>',
    layers: '<svg viewBox="0 0 24 24"><path d="M12 2 1.5 7.5 12 13l10.5-5.5L12 2zm-8.3 9.3L1.5 12.5 12 18l10.5-5.5-2.2-1.2L12 15.6l-8.3-4.3zm0 5L1.5 17.5 12 23l10.5-5.5-2.2-1.2L12 20.6l-8.3-4.3z"/></svg>',
    clipboard: '<svg viewBox="0 0 24 24"><path d="M16 3h-1.2a3 3 0 0 0-5.6 0H8a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-4-.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm-1.2 15.3-3.3-3.3 1.4-1.4 1.9 1.9 4.9-4.9 1.4 1.4-6.3 6.3z"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 6v2h2V9H7zm4 0v2h2V9h-2zm4 0v2h2V9h-2z"/></svg>',
    monitor: '<svg viewBox="0 0 24 24"><path d="M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7v2h3v2H7v-2h3v-2H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm7 3.5v6l5-3-5-3z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l5.6 5.6-1.4 1.4-5.6-5.6A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>',
    user: '<svg viewBox="0 0 24 24"><path d="M10 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 11c4.4 0 8 2.2 8 5v2H2v-2c0-2.8 3.6-5 8-5zm9-6h2v2h2v2h-2v2h-2v-2h-2v-2h2V8z"/></svg>',
  };

  Promise.all([
    fetch('content/services.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)),
    fetch('content/site-config.json').then(r => (r.ok ? r.json() : null)).catch(() => null),
  ]).then(([d, config]) => {
    if (config && typeof updateSiteWide === 'function') updateSiteWide(config);
    if (!d) return;
    if (detail) return renderDetail(d, config);
    const upwork = config && /^https:\/\//.test(config.upwork || '') ? config.upwork : '';
    const services = (d.services || []).filter(s => s && s.name);
    root.innerHTML = `
      <div class="container">
        <header class="sv-head">
          ${d.eyebrow ? `<span class="sv-eyebrow">${esc(d.eyebrow)}</span>` : ''}
          <h1 class="sv-title">${esc(d.title || 'Services')}</h1>
          ${d.intro ? `<p class="sv-intro">${esc(d.intro)}</p>` : ''}
        </header>
        <div class="sv-grid">
          ${services.map((s, i) => `
          <article class="sv-card fade-in-up${s.slug ? ' sv-card--link' : ''}" style="transition-delay:${i * 70}ms">
            <span class="sv-icon" aria-hidden="true">${ICONS[s.icon] || ICONS.layers}</span>
            <h2 class="sv-name">${s.slug ? `<a class="sv-card-link" href="service.html?s=${encodeURIComponent(s.slug)}">${esc(s.name)}</a>` : esc(s.name)}</h2>
            ${s.description ? `<p class="sv-desc">${esc(s.description)}</p>` : ''}
            <div class="sv-foot">
              <div class="sv-price"><span class="sv-from">Starting price</span><span class="sv-amount">${esc(s.price)}</span></div>
              ${s.slug ? `<span class="sv-quote" aria-hidden="true">What's included &rarr;</span>` : `<a class="sv-quote" href="contact.html">Get a quote &rarr;</a>`}
            </div>
          </article>`).join('')}
        </div>
        ${d.priceNote ? `<p class="sv-note">${esc(d.priceNote)}</p>` : ''}
        <div class="jr-cta sv-cta">
          <p>${esc(d.ctaTitle || "Let's work together")}</p>
          ${d.ctaText ? `<span class="sv-cta-text">${esc(d.ctaText)}</span>` : ''}
          <div class="sv-cta-actions">
            <a href="contact.html" class="btn btn-primary">Request a quote</a>
            ${upwork ? `<a href="${esc(upwork)}" class="btn btn-outline" target="_blank" rel="noopener noreferrer">Hire me on Upwork</a>` : ''}
          </div>
        </div>
      </div>`;
    root.hidden = false;
    document.querySelector('.navbar-nav a[href="services.html"]')?.classList.add('active');
    // fade the cards in as they scroll into view
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    root.querySelectorAll('.fade-in-up').forEach(el => io.observe(el));
  });

  function renderDetail(d, config) {
    const slug = new URLSearchParams(location.search).get('s') || '';
    const all = (d.services || []).filter(x => x && x.name && x.slug);
    const s = all.find(x => x.slug === slug);
    const upwork = config && /^https:\/\//.test(config.upwork || '') ? config.upwork : '';
    if (!s) {
      detail.innerHTML = `<div class="container"><a class="jr-back" href="services.html">&larr; All services</a>
        <p class="sv-missing">Sorry, that service couldn't be found.</p></div>`;
      detail.hidden = false;
      return;
    }
    const check = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
    detail.innerHTML = `
      <div class="container">
        <a class="jr-back" href="services.html">&larr; All services</a>
        <header class="sd-head">
          <span class="sv-icon sd-icon" aria-hidden="true">${ICONS[s.icon] || ICONS.layers}</span>
          <div class="sd-head-text">
            <h1 class="sd-title">${esc(s.name)}</h1>
            ${s.description ? `<p class="sd-lead">${esc(s.description)}</p>` : ''}
          </div>
          <div class="sd-price-card">
            <span class="sv-from">Starting price</span>
            <span class="sd-amount">${esc(s.price)}</span>
            <a href="contact.html" class="btn btn-primary sd-btn">Request a quote</a>
            ${upwork ? `<a href="${esc(upwork)}" class="sd-upwork" target="_blank" rel="noopener noreferrer">or hire me on Upwork &rarr;</a>` : ''}
          </div>
        </header>

        <div class="sd-columns">
          ${(s.deliverables || []).length ? `<section class="sd-block sd-get">
            <h2 class="cs-h2">What you'll get</h2>
            <ul class="sd-checks">${s.deliverables.map(x => `<li><span class="sd-check">${check}</span>${esc(x)}</li>`).join('')}</ul>
          </section>` : ''}
          ${(s.needs || []).length ? `<aside class="sd-block sd-needs">
            <h2 class="sd-h3">What I'll need from you</h2>
            <ul>${s.needs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </aside>` : ''}
        </div>

        ${(s.process || []).length ? `<section class="sd-block">
          <h2 class="cs-h2">How I'll deliver it</h2>
          <ol class="sd-steps">${s.process.map((p, i) => `
            <li><span class="sd-step-num">${i + 1}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div></li>`).join('')}
          </ol>
        </section>` : ''}

        ${d.priceNote ? `<p class="sv-note">${esc(d.priceNote)}</p>` : ''}

        <div class="jr-cta sv-cta">
          <p>Ready to get started?</p>
          <span class="sv-cta-text">Tell me about your project and I'll send a fixed quote.</span>
          <div class="sv-cta-actions">
            <a href="contact.html" class="btn btn-primary">Request a quote</a>
            ${upwork ? `<a href="${esc(upwork)}" class="btn btn-outline" target="_blank" rel="noopener noreferrer">Hire me on Upwork</a>` : ''}
          </div>
        </div>

        ${all.length > 1 ? `<nav class="sd-others" aria-label="Other services">
          <h2 class="sd-h3">Other services</h2>
          <div>${all.filter(x => x !== s).map(x => `<a href="service.html?s=${encodeURIComponent(x.slug)}">${esc(x.name)}</a>`).join('')}</div>
        </nav>` : ''}
      </div>`;
    document.title = `${s.name} | Services | Zainab Noor`;
    document.querySelector('.navbar-nav a[href="services.html"]')?.classList.add('active');
    detail.hidden = false;
  }
})();
