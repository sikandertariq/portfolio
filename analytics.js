/* Visitor statistics (Microsoft Clarity) with a cookie notice.
   - Nothing loads and nothing is recorded until a visitor presses "Allow".
   - CLARITY_ID is the project ID from clarity.microsoft.com (not a secret).
     While it is empty, the live site shows no notice and records nothing.
   - On localhost the notice shows for previewing, but Clarity never loads. */
(function () {
  const CLARITY_ID = 'zu1u8kvg70';

  const KEY = 'zn-analytics-choice';
  const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
  const validId = /^[a-z0-9]{6,20}$/i.test(CLARITY_ID);
  if (window.top !== window.self || (!validId && !isLocal)) return;

  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = v => { try { localStorage.setItem(KEY, v); } catch { /* private window */ } };
  let loaded = false, notice = null;

  function loadClarity() {
    if (loaded || isLocal || !validId) return;
    loaded = true;
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.clarity.ms/tag/' + CLARITY_ID;
    document.head.appendChild(s);
  }

  function choose(v) {
    save(v);
    notice?.remove();
    notice = null;
    if (v === 'yes') return loadClarity();
    if (loaded) {
      window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
      location.reload();
    }
  }

  function showNotice() {
    if (notice) return;
    notice = document.createElement('section');
    notice.className = 'ck-notice';
    notice.setAttribute('aria-label', 'Cookie notice');
    notice.innerHTML = `
      <p>May I use cookies to see how visitors use this site? Microsoft Clarity records page views, clicks and scrolling, which helps me improve my portfolio.
        <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">Microsoft's privacy statement</a></p>
      <div class="ck-buttons"><button type="button" data-v="no">No thanks</button><button type="button" data-v="yes">Allow</button></div>`;
    notice.addEventListener('click', e => { const v = e.target.dataset?.v; if (v) choose(v); });
    document.body.appendChild(notice);
  }

  const css = document.createElement('style');
  css.textContent = `
    .ck-notice { position: fixed; left: 16px; bottom: 16px; z-index: 900; box-sizing: border-box;
      width: min(400px, calc(100vw - 32px)); padding: 18px 20px; background: #fff; color: #343936;
      border-top: 3px solid #D9B25F; border-radius: 12px; box-shadow: 0 8px 40px rgba(26, 58, 58, 0.22);
      font: 400 0.9rem/1.5 Inter, -apple-system, sans-serif; }
    .ck-notice p { margin: 0 0 14px; }
    .ck-notice a { color: #7B1E2E; text-decoration: underline; }
    .ck-buttons { display: flex; gap: 10px; }
    .ck-buttons button { flex: 1; min-height: 44px; border: 2px solid #7B1E2E; border-radius: 50px;
      background: #fff; color: #7B1E2E; font: 600 0.9rem Inter, -apple-system, sans-serif; cursor: pointer; }
    .ck-buttons button:hover { background: #7B1E2E; color: #fff; }
    .ck-notice :focus-visible { outline: 3px solid #D9B25F; outline-offset: 2px; }
    .ck-change { display: block; margin: 16px auto 0; padding: 8px; background: none; border: 0; color: inherit;
      opacity: 0.8; font: 400 0.8rem Inter, -apple-system, sans-serif; text-decoration: underline; cursor: pointer; }`;
  document.head.appendChild(css);

  // lets visitors change their mind later
  const footer = document.querySelector('.footer .container');
  if (footer) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ck-change';
    b.textContent = 'Cookie choices';
    b.addEventListener('click', showNotice);
    footer.after(b);
  }

  const choice = read();
  if (choice === 'yes') loadClarity();
  else if (choice !== 'no') showNotice();
})();
