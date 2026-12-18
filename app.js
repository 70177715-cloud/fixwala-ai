/* FIXWALA AI — Application Controller & All 11 Bilingual Screens */

(() => {
  const { LAHORE_AREAS, REVIEWS, FAQS, SCREENS, I18N, loadState, saveState } = window.FIXWALA_DATA;
  const { analyzeProblem, askAdvisorChat, drawPhotoAnnotations, startVoiceInput } = window.FIXWALA_AI;

  let state = loadState();
  let adminTab = 'verify';
  let toastTimer = null;

  // Thin-line crisp SVG icon helper
  const icons = {
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    bolt: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    wood: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    mic: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>',
    alert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>',
    pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    sparkle: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
    star: '<svg width="15" height="15" viewBox="0 0 24 24" fill="#C9972B" stroke="#C9972B" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatPkr(n) {
    return `Rs. ${Number(n || 0).toLocaleString()}`;
  }

  function getAreaLabel(areaId) {
    const a = LAHORE_AREAS.find((x) => x.id === areaId) || LAHORE_AREAS[0];
    return state.lang === 'ur' ? a.ur : a.en;
  }

  function getSelectedProvider() {
    return state.providers.find((p) => p.id === state.selectedProviderId) || state.providers[0];
  }

  function showToast(msg) {
    const existing = document.getElementById('toast-box');
    if (existing) existing.innerHTML = `<div class="toast">${esc(msg)}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (existing) existing.innerHTML = '';
    }, 3200);
  }

  function syncDocumentAttributes() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('data-theme', state.theme);
  }

  function navigate(screen, opts = {}) {
    state.screen = screen;
    if (opts.providerId) state.selectedProviderId = opts.providerId;
    saveState(state);
    if (window.location.hash !== `#${screen}`) {
      history.replaceState(null, '', `#${screen}`);
    }
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function runAdvisorScan() {
    const report = await analyzeProblem({
      category: state.job.category,
      description: state.job.description,
      imageSrc: state.job.imageSrc,
      areaId: state.job.areaId,
      priceTable: state.priceTable,
      lang: state.lang
    });
    state.advisorReport = report;
    state.aiLogs.unshift({
      id: `LOG-${Date.now().toString().slice(-5)}`,
      at: new Date().toLocaleTimeString(),
      category: state.job.category,
      areaId: state.job.areaId,
      snippet: (state.job.description || '').slice(0, 75),
      report,
      flagged: false
    });
    if (state.aiLogs.length > 25) state.aiLogs.length = 25;
    saveState(state);
    return report;
  }

  // ---------- Screen Renderers ----------

  function renderHome() {
    const isUr = state.lang === 'ur';
    const featured = state.providers.slice(0, 3);
    return `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <span class="badge badge-gold">${icons.pin} ${esc(t('heroBadge'))}</span>
            <h1 class="hero-title">${esc(t('heroTitle'))}</h1>
            <p class="muted" style="font-size:1.06rem;max-width:54ch">${esc(t('heroSub'))}</p>
            <div class="flex wrap" style="margin-top:1.25rem">
              <button class="btn btn-gold" data-nav="post">${icons.sparkle} ${esc(t('ctaPost'))}</button>
              <button class="btn btn-outline" data-action="join-provider">${icons.shield} ${esc(t('ctaJoin'))}</button>
            </div>
            <div class="trust-strip">
              <span class="badge badge-ok">${icons.shield} ${esc(t('trust1'))}</span>
              <span class="badge">${esc(t('trust2'))}</span>
              <span class="badge badge-gold">${esc(t('trust3'))}</span>
              <span class="badge">${esc(t('trust4'))}</span>
            </div>
          </div>

          <div class="hero-media">
            <img src="assets/fixwala-hero.jpg" alt="Lahore certified electrician inspecting DB panel" />
            <div class="hero-float">
              <div>
                <div style="font-weight:700;color:#E5B94E">${esc(t('heroFloatTitle'))}</div>
                <div class="tiny" style="opacity:0.88">${esc(t('heroFloatSub'))}</div>
              </div>
              <button class="btn btn-gold btn-sm" data-nav="advisor">${esc(t('tryAiBtn'))}</button>
            </div>
          </div>
        </div>
      </section>

      <hr class="gold-divider container" />

      <section class="section">
        <div class="container">
          <div class="flex-between" style="margin-bottom:1.25rem">
            <h2>${esc(t('stepsHeading'))}</h2>
          </div>
          <div class="grid-4">
            <div class="card card-hover"><h4>${esc(t('step1T'))}</h4><p class="small muted">${esc(t('step1D'))}</p></div>
            <div class="card card-hover"><h4>${esc(t('step2T'))}</h4><p class="small muted">${esc(t('step2D'))}</p></div>
            <div class="card card-hover"><h4>${esc(t('step3T'))}</h4><p class="small muted">${esc(t('step3D'))}</p></div>
            <div class="card card-hover"><h4>${esc(t('step4T'))}</h4><p class="small muted">${esc(t('step4D'))}</p></div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <h2>${esc(t('servicesHeading'))}</h2>
          <p class="muted" style="margin-bottom:1.25rem">${esc(t('servicesSub'))}</p>
          <div class="grid-2">
            <div class="card card-hover" style="display:grid;grid-template-columns:130px 1fr;gap:1rem;align-items:center">
              <img src="assets/fixwala-electrical.jpg" alt="Lahore DB breaker electrical work" style="border-radius:12px;height:115px;width:100%;object-fit:cover" />
              <div>
                <div class="badge badge-gold" style="margin-bottom:0.45rem">${icons.bolt} Lahore Primary</div>
                <h3>${esc(t('elecTitle'))}</h3>
                <p class="small muted">${esc(t('elecDesc'))}</p>
                <button class="btn btn-primary btn-sm" data-quick-cat="electrical">${esc(t('ctaPost'))}</button>
              </div>
            </div>
            <div class="card card-hover" style="display:grid;grid-template-columns:130px 1fr;gap:1rem;align-items:center">
              <img src="assets/fixwala-wood.jpg" alt="Pakistani sheesham joinery woodworking" style="border-radius:12px;height:115px;width:100%;object-fit:cover" />
              <div>
                <div class="badge badge-gold" style="margin-bottom:0.45rem">${icons.wood} Lahore Primary</div>
                <h3>${esc(t('woodTitle'))}</h3>
                <p class="small muted">${esc(t('woodDesc'))}</p>
                <button class="btn btn-primary btn-sm" data-quick-cat="carpenter">${esc(t('ctaPost'))}</button>
              </div>
            </div>
          </div>
          <div class="card card-ivory flex-between" style="margin-top:1rem;padding:0.9rem 1.2rem">
            <strong>${esc(t('comingSoonTitle'))}:</strong>
            <span class="muted small">${esc(t('comingSoonList'))}</span>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="card card-navy grid-2" style="align-items:center">
            <div>
              <span class="badge badge-gold">${icons.sparkle} FIXWALA AI ADVISOR</span>
              <h2 style="margin-top:0.7rem">${esc(t('aiHighlightTitle'))}</h2>
              <p class="muted">${esc(t('aiHighlightDesc'))}</p>
              <div class="disclaimer-box" style="background:rgba(201,151,43,0.16);color:#FAF8F4;margin:1rem 0">
                ${icons.alert} <span>${esc(t('disclaimerText'))}</span>
              </div>
              <button class="btn btn-gold" data-nav="advisor">${esc(t('tryAiBtn'))}</button>
            </div>
            <div class="annotated-frame">
              <img src="assets/fixwala-electrical.jpg" alt="AI Advisor scan sample" style="max-height:280px;width:100%;object-fit:cover" />
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="flex-between" style="margin-bottom:1.1rem">
            <h2>${esc(t('featuredHeading'))}</h2>
            <button class="btn btn-outline btn-sm" data-nav="offers">${esc(t('navOffers'))}</button>
          </div>
          <div class="grid-3">
            ${featured.map((p) => `
              <div class="card card-hover">
                <div class="flex" style="margin-bottom:0.8rem">
                  <img class="avatar" src="${esc(p.avatar)}" alt="${esc(isUr ? p.nameUr : p.nameEn)}" />
                  <div>
                    <h4>${esc(isUr ? p.nameUr : p.nameEn)}</h4>
                    <div class="small muted">${esc(isUr ? p.roleUr : p.roleEn)}</div>
                    <div class="tiny muted">${esc(isUr ? p.areaUr : p.areaEn)}</div>
                  </div>
                </div>
                <div class="flex wrap" style="margin-bottom:0.7rem">
                  <span class="badge badge-ok">${icons.shield} ${esc(t('verifiedBadge'))}</span>
                  <span class="badge">${icons.star} ${p.rating} (${p.jobsDone})</span>
                </div>
                <p class="small muted">${esc(isUr ? p.bioUr : p.bioEn)}</p>
                <div class="flex-between">
                  <span class="small" style="font-weight:700">${formatPkr(p.offerPkr)}</span>
                  <button class="btn btn-outline btn-sm" data-view-profile="${p.id}">${esc(t('viewProfile'))}</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container grid-2">
          <div>
            <h2 style="margin-bottom:1rem">${esc(t('reviewsHeading'))}</h2>
            <div style="display:grid;gap:0.9rem">
              ${REVIEWS.map((r) => `
                <div class="card">
                  <div class="flex-between" style="margin-bottom:0.35rem">
                    <strong>${esc(isUr ? r.nameUr : r.nameEn)}</strong>
                    <span class="badge badge-gold">${icons.star} ${r.rating}.0</span>
                  </div>
                  <div class="tiny muted" style="margin-bottom:0.45rem">${esc(isUr ? r.areaUr : r.areaEn)}</div>
                  <p class="small muted" style="margin:0">${esc(isUr ? r.textUr : r.textEn)}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div>
            <h2 style="margin-bottom:1rem">${esc(t('areasHeading'))}</h2>
            <div class="card" style="margin-bottom:1.25rem">
              <div class="chip-group">
                ${LAHORE_AREAS.map((a) => `<span class="badge">${icons.pin} ${esc(isUr ? a.ur : a.en)}</span>`).join('')}
              </div>
            </div>

            <h2 style="margin-bottom:0.85rem">${esc(t('faqHeading'))}</h2>
            <div style="display:grid;gap:0.65rem">
              ${FAQS.map((f) => `
                <details class="card" style="padding:0.9rem 1.1rem">
                  <summary style="font-weight:600;cursor:pointer">${esc(isUr ? f.qUr : f.qEn)}</summary>
                  <p class="small muted" style="margin:0.55rem 0 0">${esc(isUr ? f.aUr : f.aEn)}</p>
                </details>
              `).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderAuth() {
    const isCustomer = state.user.role === 'customer';
    return `
      <section class="section">
        <div class="container" style="max-width:620px">
          <div class="card">
            <span class="badge badge-gold">${icons.shield} +92 Lahore OTP</span>
            <h2 style="margin-top:0.65rem">${esc(t('authTitle'))}</h2>
            <p class="muted small">${esc(t('authSub'))}</p>

            <div class="field" style="margin-top:1rem">
              <label class="label">${esc(t('roleLabel'))}</label>
              <div class="grid-2">
                <button class="chip ${isCustomer ? 'selected' : ''}" data-role="customer">${esc(t('roleCustomer'))}</button>
                <button class="chip ${!isCustomer ? 'selected' : ''}" data-role="provider">${esc(t('roleProvider'))}</button>
              </div>
            </div>

            <div class="field">
              <label class="label" for="auth-phone">${esc(t('phoneLabel'))}</label>
              <input id="auth-phone" class="input" value="${esc(state.user.phone)}" placeholder="+92 300 1234567" />
            </div>

            <label class="flex small" style="margin-bottom:1rem;cursor:pointer">
              <input type="checkbox" id="auth-wa" ${state.user.whatsapp ? 'checked' : ''} />
              <span>${esc(t('whatsappOpt'))}</span>
            </label>

            <div class="grid-2" style="align-items:end">
              <div class="field" style="margin:0">
                <label class="label" for="auth-otp">${esc(t('otpLabel'))}</label>
                <input id="auth-otp" class="input" value="4821" maxlength="4" />
              </div>
              <button class="btn btn-outline" id="btn-send-otp">${esc(t('sendOtp'))}</button>
            </div>

            <button class="btn btn-primary btn-block" id="btn-verify-auth" style="margin-top:1.1rem">${esc(t('verifyBtn'))}</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderPost() {
    const isUr = state.lang === 'ur';
    const isElec = state.job.category === 'electrical';
    return `
      <section class="section">
        <div class="container" style="max-width:780px">
          <div class="card">
            <div class="flex-between" style="margin-bottom:0.5rem">
              <h2>${esc(t('postTitle'))}</h2>
              <span class="badge badge-gold">≤ 3 Taps</span>
            </div>
            <p class="small muted">${esc(t('postSub'))}</p>

            <div class="field" style="margin-top:1rem">
              <label class="label">${esc(t('tap1'))}</label>
              <div class="grid-2">
                <button class="chip ${isElec ? 'selected' : ''}" data-job-cat="electrical">${icons.bolt} ${esc(t('elecShort'))}</button>
                <button class="chip ${!isElec ? 'selected' : ''}" data-job-cat="carpenter">${icons.wood} ${esc(t('woodShort'))}</button>
              </div>
            </div>

            <div class="grid-2">
              <div class="field">
                <label class="label" for="job-area">${esc(t('tap2'))} — ${esc(t('areaLabel'))}</label>
                <select id="job-area" class="select">
                  ${LAHORE_AREAS.map((a) => `<option value="${a.id}" ${state.job.areaId === a.id ? 'selected' : ''}>${esc(isUr ? a.ur : a.en)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label class="label">${esc(t('urgencyLabel'))}</label>
                <div class="chip-group">
                  <button class="chip ${state.job.urgency === 'today' ? 'selected' : ''}" data-urg="today">${esc(t('urgToday'))}</button>
                  <button class="chip ${state.job.urgency === 'urgent' ? 'selected' : ''}" data-urg="urgent">${esc(t('urgEmergency'))}</button>
                  <button class="chip ${state.job.urgency === 'flex' ? 'selected' : ''}" data-urg="flex">${esc(t('urgFlex'))}</button>
                </div>
              </div>
            </div>

            <div class="field">
              <label class="label" for="job-desc">${esc(t('tap3'))}</label>
              <textarea id="job-desc" class="textarea" placeholder="${esc(t('descPlaceholder'))}">${esc(state.job.description)}</textarea>
              <div class="flex wrap" style="margin-top:0.55rem">
                <button class="btn btn-outline btn-sm" id="btn-voice">${icons.mic} ${esc(t('voiceBtn'))}</button>
                <button class="btn btn-outline btn-sm" id="btn-sample-elec">${esc(t('useSampleElec'))}</button>
                <button class="btn btn-outline btn-sm" id="btn-sample-wood">${esc(t('useSampleWood'))}</button>
              </div>
            </div>

            <div class="grid-2">
              <div class="field">
                <label class="label" for="job-photo">${esc(t('uploadLabel'))}</label>
                <input id="job-photo" type="file" accept="image/*" class="input" style="padding-top:0.55rem" />
              </div>
              <div class="field">
                <label class="label" for="job-budget">${esc(t('budgetLabel'))}</label>
                <input id="job-budget" type="number" class="input" value="${esc(state.job.budgetPkr)}" placeholder="2500" />
              </div>
            </div>

            ${state.job.imageSrc ? `
              <div style="margin-bottom:1rem">
                <img src="${esc(state.job.imageSrc)}" alt="Problem preview" style="max-height:190px;border-radius:12px;border:1px solid var(--border)" />
              </div>
            ` : ''}

            <button class="btn btn-gold btn-block" id="btn-run-advisor">${icons.sparkle} ${esc(t('submitPost'))}</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderAdvisor() {
    const r = state.advisorReport;
    const isHighElectrical = r && state.job.category === 'electrical' && r.severity === 'High';
    const isLowConf = r && r.confidence < 0.55;
    return `
      <section class="section">
        <div class="container">
          <div class="flex-between" style="margin-bottom:1rem">
            <div>
              <h2>${esc(t('advisorTitle'))}</h2>
              <p class="small muted" style="margin:0">${esc(t('advisorSub'))}</p>
            </div>
            <div class="flex">
              <button class="btn btn-outline btn-sm" data-nav="post">${esc(t('btnEditJob'))}</button>
              <button class="btn btn-gold btn-sm" id="btn-rescan">${icons.sparkle} Re-Scan</button>
            </div>
          </div>

          ${isHighElectrical ? `
            <div class="safety-banner" role="alert">
              ${icons.alert}
              <div>
                <strong>${esc(r.safety_warning || t('safetyRedBanner'))}</strong>
                <div class="tiny" style="opacity:0.92;margin-top:0.2rem">${esc(t('safetyRedBanner'))}</div>
              </div>
            </div>
          ` : ''}

          <div class="disclaimer-box" style="margin-bottom:1.1rem">
            ${icons.shield} <strong>${esc(r ? r.disclaimer : t('disclaimerText'))}</strong>
          </div>

          ${isLowConf ? `
            <div class="card" style="border-color:var(--gold);background:var(--gold-bg);margin-bottom:1rem">
              <strong>${esc(t('lowConfNote'))}</strong>
            </div>
          ` : ''}

          <div class="grid-2">
            <div>
              <div class="card" style="margin-bottom:1rem">
                <div class="annotated-frame">
                  <canvas id="advisor-canvas"></canvas>
                </div>
                <div class="flex-between" style="margin-top:0.85rem">
                  <span class="badge badge-navy">${esc(getAreaLabel(state.job.areaId))}</span>
                  <span class="badge ${r?.severity === 'High' ? 'badge-warn' : 'badge-gold'}">Severity: ${esc(r?.severity || 'Medium')}</span>
                  <span class="badge">${esc(t('confidenceLabel'))}: ${Math.round((r?.confidence || 0.8) * 100)}%</span>
                </div>
              </div>

              <div class="card">
                <h4>${esc(t('aiChatTitle'))}</h4>
                <div class="chat-feed" id="ai-chat-feed" style="max-height:210px;margin:0.65rem 0">
                  ${state.aiChatHistory.length === 0 ? `<div class="small muted">${esc(t('aiChatPlaceholder'))}</div>` : state.aiChatHistory.map((m) => `
                    <div class="bubble ${m.from === 'user' ? 'customer' : 'provider'}">${esc(m.text)}</div>
                  `).join('')}
                </div>
                <div class="flex">
                  <input id="ai-chat-input" class="input" placeholder="${esc(t('aiChatPlaceholder'))}" />
                  <button class="btn btn-primary" id="btn-ask-ai">${esc(t('sendChat'))}</button>
                </div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;align-content:start">
              <div class="card">
                <div class="grid-2">
                  <div>
                    <div class="tiny muted">${esc(t('estCostLabel'))}</div>
                    <div style="font-size:1.35rem;font-weight:700;color:var(--navy)" class="serif">
                      ${formatPkr(r?.cost_min_pkr || 1500)} – ${formatPkr(r?.cost_max_pkr || 4000)}
                    </div>
                  </div>
                  <div>
                    <div class="tiny muted">${esc(t('estTimeLabel'))}</div>
                    <div style="font-size:1.1rem;font-weight:700">${esc(r?.est_hours || '1–2 hrs')}</div>
                  </div>
                </div>
                <hr class="gold-divider" style="margin:0.9rem 0" />
                <div class="field" style="margin-bottom:0.75rem">
                  <span class="badge ${r?.needs_professional ? 'badge-warn' : 'badge-ok'}">
                    ${esc(r?.needs_professional ? t('proOnly') : t('diySafe'))}
                  </span>
                </div>
                <h4>${esc(t('faultsLabel'))}</h4>
                <ul style="margin:0.35rem 0 0.9rem;padding-inline-start:1.25rem">
                  ${(r?.faults || []).map((f) => `<li class="small">${esc(f)}</li>`).join('')}
                </ul>
                <h4>${esc(t('causeLabel'))}</h4>
                <p class="small muted" style="margin-bottom:1rem">${esc(r?.likely_cause || '')}</p>
                <div class="flex wrap">
                  <button class="btn btn-gold" data-nav="offers">${esc(t('btnSendPros'))}</button>
                  <button class="btn btn-outline" id="btn-focus-chat">${esc(t('btnAskMore'))}</button>
                  <button class="btn btn-outline" data-nav="post">${esc(t('btnEditJob'))}</button>
                </div>
              </div>

              <details class="card">
                <summary style="font-weight:600;cursor:pointer">${esc(t('jsonTitle'))}</summary>
                <pre class="tiny" style="overflow:auto;white-space:pre-wrap;word-break:break-word;max-width:100%;margin-top:0.65rem;padding:0.75rem;border-radius:10px;background:var(--surface-alt)">${esc(JSON.stringify({
                  faults: r?.faults || [],
                  severity: r?.severity || 'Medium',
                  safety_warning: r?.safety_warning || '',
                  likely_cause: r?.likely_cause || '',
                  cost_min_pkr: r?.cost_min_pkr || 1500,
                  cost_max_pkr: r?.cost_max_pkr || 4000,
                  est_hours: r?.est_hours || '1–2 hrs',
                  needs_professional: Boolean(r?.needs_professional),
                  confidence: r?.confidence || 0.8
                }, null, 2))}</pre>
              </details>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderOffers() {
    const isUr = state.lang === 'ur';
    const cat = state.job.category;
    const sorted = [...state.providers].sort((a, b) => (a.role === cat ? -1 : 1) - (b.role === cat ? -1 : 1));
    return `
      <section class="section">
        <div class="container">
          <div class="flex-between" style="margin-bottom:1rem">
            <div>
              <h2>${esc(t('offersTitle'))}</h2>
              <p class="small muted">${esc(t('offersSub'))}</p>
            </div>
            <span class="badge badge-gold">${esc(getAreaLabel(state.job.areaId))}</span>
          </div>

          <div class="grid-2">
            ${sorted.map((p) => `
              <div class="card card-hover">
                <div class="flex-between" style="margin-bottom:0.75rem">
                  <div class="flex">
                    <img class="avatar" src="${esc(p.avatar)}" alt="${esc(isUr ? p.nameUr : p.nameEn)}" />
                    <div>
                      <h4>${esc(isUr ? p.nameUr : p.nameEn)}</h4>
                      <div class="small muted">${esc(isUr ? p.roleUr : p.roleEn)} • ${esc(isUr ? p.areaUr : p.areaEn)}</div>
                    </div>
                  </div>
                  <div style="text-align:end">
                    <div style="font-size:1.25rem;font-weight:700;color:var(--navy)">${formatPkr(p.offerPkr)}</div>
                    <div class="tiny muted">${esc(t('etaWord'))}: ${esc(isUr ? p.etaUr : p.etaEn)}</div>
                  </div>
                </div>
                <div class="flex wrap" style="margin-bottom:0.9rem">
                  <span class="badge ${p.verified ? 'badge-ok' : 'badge-warn'}">${icons.shield} ${esc(p.verified ? t('verifiedBadge') : t('pendingBadge'))}</span>
                  ${p.bgChecked ? `<span class="badge">${esc(t('bgBadge'))}</span>` : ''}
                  <span class="badge">${icons.star} ${p.rating} (${p.jobsDone})</span>
                </div>
                <div class="flex wrap">
                  <button class="btn btn-primary btn-sm" data-accept-pro="${p.id}">${esc(t('acceptOffer'))}</button>
                  <button class="btn btn-gold btn-sm" data-neg-pro="${p.id}">${esc(t('counterOffer'))}</button>
                  <button class="btn btn-outline btn-sm" data-neg-pro="${p.id}">${esc(t('chatBtn'))}</button>
                  <button class="btn btn-outline btn-sm" data-view-profile="${p.id}">${esc(t('viewProfile'))}</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderNegotiate() {
    const isUr = state.lang === 'ur';
    const pro = getSelectedProvider();
    const min = state.advisorReport?.cost_min_pkr || 1500;
    const max = state.advisorReport?.cost_max_pkr || 4000;
    const latestOffer = [...state.negotiation.messages].reverse().find((m) => m.amount)?.amount || pro.offerPkr;
    const span = Math.max(max - min, 500);
    const pct = Math.min(96, Math.max(4, Math.round(((latestOffer - (min - span * 0.45)) / (span * 1.9)) * 100)));
    let meterStatus = t('meterFair');
    let meterClass = 'badge-gold';
    if (latestOffer < min) {
      meterStatus = t('meterBelow');
      meterClass = 'badge-ok';
    } else if (latestOffer > max) {
      meterStatus = t('meterAbove');
      meterClass = 'badge-warn';
    }

    return `
      <section class="section">
        <div class="container" style="max-width:860px">
          <div class="card">
            <div class="flex-between" style="margin-bottom:0.75rem">
              <div class="flex">
                <img class="avatar" src="${esc(pro.avatar)}" alt="" />
                <div>
                  <h2 style="margin:0">${esc(isUr ? pro.nameUr : pro.nameEn)}</h2>
                  <div class="small muted">${esc(isUr ? pro.roleUr : pro.roleEn)} • ${esc(t('negSub'))}</div>
                </div>
              </div>
              <span class="badge ${state.negotiation.agreed ? 'badge-ok' : 'badge-gold'}">
                ${state.negotiation.agreed ? `${esc(t('agreedFare'))}: ${formatPkr(state.negotiation.agreedPkr)}` : formatPkr(latestOffer)}
              </span>
            </div>

            <div class="card card-ivory" style="padding:0.95rem 1.1rem;margin-bottom:1rem">
              <div class="flex-between">
                <span class="small"><strong>${esc(t('pinnedRange'))}:</strong> ${formatPkr(min)} – ${formatPkr(max)}</span>
                <span class="badge ${meterClass}">${esc(meterStatus)} (${formatPkr(latestOffer)})</span>
              </div>
              <div class="meter-track">
                <div class="meter-pin" style="left:${pct}%"></div>
              </div>
              <div class="flex-between tiny muted">
                <span>${esc(t('meterBelow'))}</span>
                <span>${esc(t('meterFair'))}</span>
                <span>${esc(t('meterAbove'))}</span>
              </div>
            </div>

            <div class="chat-feed" style="margin-bottom:1rem">
              ${state.negotiation.messages.map((m) => `
                <div class="bubble ${m.from === 'customer' ? 'customer' : 'provider'} ${m.amount ? 'offer-card' : ''}">
                  ${m.amount ? `<div class="tiny" style="opacity:0.85;font-weight:700">${m.type.toUpperCase()} • ${formatPkr(m.amount)}</div>` : ''}
                  <div>${esc(isUr ? (m.textUr || m.textEn) : (m.textEn || m.textUr))}</div>
                </div>
              `).join('')}
            </div>

            <div class="grid-2" style="margin-bottom:0.85rem">
              <div class="flex">
                <input id="neg-amount" type="number" class="input" value="${latestOffer}" placeholder="${esc(t('yourOfferInput'))}" />
                <button class="btn btn-gold" id="btn-send-counter">${esc(t('sendOfferBtn'))}</button>
              </div>
              <div class="flex wrap">
                <button class="btn btn-ok" id="btn-lock-fare">${esc(t('acceptAgreed'))}</button>
                <button class="btn btn-warn" id="btn-decline-fare">${esc(t('declineOffer'))}</button>
              </div>
            </div>

            <div class="flex">
              <input id="neg-msg" class="input" placeholder="${esc(t('sendMsgPlaceholder'))}" />
              <button class="btn btn-primary" id="btn-send-neg-msg">${esc(t('sendMsgBtn'))}</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderTrack() {
    const isUr = state.lang === 'ur';
    const pro = getSelectedProvider();
    const stages = t('stages');
    return `
      <section class="section">
        <div class="container" style="max-width:760px">
          <div class="card">
            <div class="flex-between" style="margin-bottom:1rem">
              <div>
                <h2>${esc(t('trackTitle'))}</h2>
                <p class="small muted" style="margin:0">${esc(t('trackSub'))}</p>
              </div>
              <span class="badge badge-gold">${esc(t('agreedFare'))}: ${formatPkr(state.negotiation.agreedPkr || pro.offerPkr)}</span>
            </div>

            <div class="card card-ivory flex-between" style="margin-bottom:1.1rem">
              <div class="flex">
                <img class="avatar" src="${esc(pro.avatar)}" alt="" />
                <div>
                  <h4>${esc(isUr ? pro.nameUr : pro.nameEn)}</h4>
                  <div class="tiny muted">${esc(pro.whatsapp)} • ${esc(getAreaLabel(state.job.areaId))}</div>
                </div>
              </div>
              <div class="flex wrap">
                <button class="btn btn-outline btn-sm" id="btn-call-pro">${esc(t('callPro'))}</button>
                <button class="btn btn-outline btn-sm" data-nav="negotiate">${esc(t('chatBtn'))}</button>
              </div>
            </div>

            <div class="timeline" style="margin-bottom:1.1rem">
              ${stages.map((label, idx) => {
                const cls = idx < state.trackStage ? 'done' : idx === state.trackStage ? 'current' : '';
                return `
                  <div class="timeline-step ${cls}">
                    <div class="timeline-dot">${idx < state.trackStage ? '✓' : idx + 1}</div>
                    <div>
                      <strong>${esc(label)}</strong>
                      <div class="tiny muted">${esc(state.job.id)}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="flex wrap">
              <button class="btn btn-primary" id="btn-advance-stage">${esc(t('advanceStage'))}</button>
              <button class="btn btn-gold" data-nav="pay">${esc(t('goToPay'))}</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderProviderDash() {
    const isUr = state.lang === 'ur';
    const me = state.providers[0];
    return `
      <section class="section">
        <div class="container">
          <div class="flex-between" style="margin-bottom:1rem">
            <div>
              <h2>${esc(t('provDashTitle'))}</h2>
              <p class="small muted">${esc(t('provDashSub'))}</p>
            </div>
            <button class="chip ${me.available ? 'selected' : ''}" id="btn-toggle-avail">
              ${esc(me.available ? t('availOnline') : t('availOffline'))}
            </button>
          </div>

          <div class="grid-3" style="margin-bottom:1.25rem">
            <div class="card">
              <div class="tiny muted">${esc(t('earningsMonth'))}</div>
              <div class="serif" style="font-size:1.65rem;font-weight:700">${formatPkr(me.earningsPkr)}</div>
            </div>
            <div class="card">
              <div class="tiny muted">${esc(t('avgRating'))}</div>
              <div class="serif" style="font-size:1.65rem;font-weight:700">${me.rating} ★ (${me.jobsDone})</div>
            </div>
            <div class="card">
              <div class="tiny muted">${esc(t('certHeading'))}</div>
              <div style="margin-top:0.35rem"><span class="badge badge-ok">${icons.shield} ${esc(t('verifiedBadge'))}</span></div>
            </div>
          </div>

          <div class="card">
            <h3 style="margin-bottom:0.85rem">${esc(t('newReqHeading'))}</h3>
            <div class="grid-2">
              <div class="card card-ivory">
                <span class="badge badge-gold">${esc(getAreaLabel(state.job.areaId))}</span>
                <h4 style="margin-top:0.5rem">${esc(state.job.id)} — ${esc(state.job.category === 'electrical' ? t('elecShort') : t('woodShort'))}</h4>
                <p class="small muted">${esc(state.job.description)}</p>
                <div class="flex">
                  <input id="prov-quote-input" type="number" class="input" value="${me.offerPkr}" placeholder="${esc(t('quotePlaceholder'))}" />
                  <button class="btn btn-gold" id="btn-send-prov-quote">${esc(t('sendQuoteBtn'))}</button>
                </div>
              </div>
              <div class="card card-ivory">
                <span class="badge badge-gold">${esc(isUr ? 'ڈی ایچ اے فیز 5' : 'DHA Phase 5')}</span>
                <h4 style="margin-top:0.5rem">JOB-LHR-1045 — ${esc(t('woodShort'))}</h4>
                <p class="small muted">${esc(isUr ? 'شیشم مین ڈور کا لاک جام ہے اور ہلکی سیٹنگ درکار ہے۔' : 'Sheesham main door latch misaligned and hinges need adjustment.')}</p>
                <button class="btn btn-outline btn-sm" data-view-profile="${me.id}">${esc(t('viewProfile'))}</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderProfile() {
    const isUr = state.lang === 'ur';
    const pro = getSelectedProvider();
    return `
      <section class="section">
        <div class="container" style="max-width:860px">
          <div class="card">
            <div class="flex-between" style="margin-bottom:1.1rem">
              <div class="flex">
                <img class="avatar avatar-lg" src="${esc(pro.avatar)}" alt="" />
                <div>
                  <h2>${esc(isUr ? pro.nameUr : pro.nameEn)}</h2>
                  <div class="muted">${esc(isUr ? pro.roleUr : pro.roleEn)} • ${esc(isUr ? pro.areaUr : pro.areaEn)}</div>
                  <div class="flex wrap" style="margin-top:0.45rem">
                    <span class="badge ${pro.verified ? 'badge-ok' : 'badge-warn'}">${icons.shield} ${esc(pro.verified ? t('verifiedBadge') : t('pendingBadge'))}</span>
                    <span class="badge">${icons.star} ${pro.rating} • ${pro.jobsDone} jobs • ${pro.years} yrs</span>
                  </div>
                </div>
              </div>
              <button class="btn btn-gold" data-neg-pro="${pro.id}">${esc(t('bookNow'))}</button>
            </div>

            <p class="muted">${esc(isUr ? pro.bioUr : pro.bioEn)}</p>
            <hr class="gold-divider" />

            <div class="grid-2">
              <div>
                <h4>${esc(t('skillsHeading'))}</h4>
                <div class="chip-group" style="margin-bottom:1rem">
                  ${(isUr ? pro.skillsUr : pro.skillsEn).map((s) => `<span class="badge badge-gold">${esc(s)}</span>`).join('')}
                </div>
                <h4>${esc(t('certHeading'))}</h4>
                <p class="small muted">${esc(isUr ? pro.certUr : pro.certEn)}</p>
              </div>
              <div>
                <h4>${esc(t('workHeading'))}</h4>
                <img src="${esc(pro.workPhoto)}" alt="Completed Lahore work" style="border-radius:14px;border:1px solid var(--border);max-height:220px;width:100%;object-fit:cover" />
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderPay() {
    const isUr = state.lang === 'ur';
    const pro = getSelectedProvider();
    const fare = state.negotiation.agreedPkr || pro.offerPkr;
    const methods = t('payMethods');
    return `
      <section class="section">
        <div class="container" style="max-width:740px">
          <div class="card">
            <h2>${esc(t('payTitle'))}</h2>
            <p class="small muted">${esc(t('paySub'))}</p>

            <div class="grid-2" style="margin:1rem 0">
              ${methods.map((m) => `
                <button class="chip ${state.payment.method === m ? 'selected' : ''}" data-pay-method="${esc(m)}">${esc(m)}</button>
              `).join('')}
            </div>

            <div class="card card-ivory" style="margin-bottom:1rem">
              <div class="flex-between">
                <strong>${esc(t('receiptTitle'))}</strong>
                <span class="badge ${state.payment.paid ? 'badge-ok' : 'badge-gold'}">${state.payment.paid ? 'PAID' : 'DUE'}</span>
              </div>
              <hr class="gold-divider" style="margin:0.7rem 0" />
              <div class="flex-between small"><span>Job ID</span><strong>${esc(state.job.id)}</strong></div>
              <div class="flex-between small"><span>Provider</span><strong>${esc(isUr ? pro.nameUr : pro.nameEn)}</strong></div>
              <div class="flex-between small"><span>Method</span><strong>${esc(state.payment.method)}</strong></div>
              <div class="flex-between" style="margin-top:0.5rem;font-size:1.15rem">
                <strong>Total</strong>
                <strong>${formatPkr(fare)}</strong>
              </div>
            </div>

            <button class="btn btn-gold btn-block" id="btn-confirm-pay" style="margin-bottom:1.2rem">${esc(t('confirmPay'))}</button>

            <h4>${esc(t('reviewHeading'))}</h4>
            <textarea id="review-text" class="textarea" placeholder="Share feedback on punctuality, safety, and pricing...">${esc(state.payment.reviewText)}</textarea>
            <button class="btn btn-primary" id="btn-submit-review" style="margin-top:0.65rem">${esc(t('submitReview'))}</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderAdmin() {
    const isUr = state.lang === 'ur';
    return `
      <section class="section">
        <div class="container">
          <h2>${esc(t('adminTitle'))}</h2>
          <p class="small muted">${esc(t('adminSub'))}</p>

          <div class="chip-group" style="margin:1rem 0 1.25rem">
            <button class="chip ${adminTab === 'verify' ? 'selected' : ''}" data-admin-tab="verify">${esc(t('tabVerify'))}</button>
            <button class="chip ${adminTab === 'prices' ? 'selected' : ''}" data-admin-tab="prices">${esc(t('tabPrices'))}</button>
            <button class="chip ${adminTab === 'jobs' ? 'selected' : ''}" data-admin-tab="jobs">${esc(t('tabJobs'))}</button>
            <button class="chip ${adminTab === 'logs' ? 'selected' : ''}" data-admin-tab="logs">${esc(t('tabAiLogs'))} (${state.aiLogs.length})</button>
          </div>

          ${adminTab === 'verify' ? `
            <div class="card table-wrap">
              <table>
                <thead><tr><th>Craftsman</th><th>Area</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  ${state.providers.map((p) => `
                    <tr>
                      <td><strong>${esc(isUr ? p.nameUr : p.nameEn)}</strong><div class="tiny muted">${esc(isUr ? p.certUr : p.certEn)}</div></td>
                      <td>${esc(isUr ? p.areaUr : p.areaEn)}</td>
                      <td><span class="badge ${p.verified ? 'badge-ok' : 'badge-warn'}">${p.verified ? 'Verified' : 'Pending'}</span></td>
                      <td><button class="btn btn-sm btn-primary" data-verify-pro="${p.id}">${p.verified ? 'Verified ✓' : esc(t('approveBtn'))}</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : ''}

          ${adminTab === 'prices' ? `
            <div class="card table-wrap">
              <table>
                <thead><tr><th>Lahore Task</th><th>Min (PKR)</th><th>Max (PKR)</th><th>Hours</th></tr></thead>
                <tbody>
                  ${state.priceTable.map((row) => `
                    <tr>
                      <td>${esc(isUr ? row.labelUr : row.labelEn)}</td>
                      <td><input type="number" class="input" style="min-height:38px;width:110px" data-price-min="${row.id}" value="${row.minPkr}" /></td>
                      <td><input type="number" class="input" style="min-height:38px;width:110px" data-price-max="${row.id}" value="${row.maxPkr}" /></td>
                      <td>${esc(row.hours)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
              <div style="padding:0.9rem">
                <button class="btn btn-gold" id="btn-save-prices">${esc(t('savePrices'))}</button>
              </div>
            </div>
          ` : ''}

          ${adminTab === 'jobs' ? `
            <div class="card table-wrap">
              <table>
                <thead><tr><th>ID</th><th>Job</th><th>Issue</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  ${state.disputes.map((d) => `
                    <tr>
                      <td>${esc(d.id)}</td>
                      <td>${esc(d.job)}</td>
                      <td>${esc(isUr ? d.issueUr : d.issueEn)}</td>
                      <td><span class="badge ${d.status === 'resolved' ? 'badge-ok' : 'badge-warn'}">${esc(d.status)}</span></td>
                      <td><button class="btn btn-sm btn-outline" data-resolve-dsp="${d.id}">${d.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : ''}

          ${adminTab === 'logs' ? `
            <div style="display:grid;gap:0.85rem">
              ${state.aiLogs.length === 0 ? `<div class="card small muted">No AI scans logged yet — open AI Advisor Scan to log an inspection.</div>` : state.aiLogs.map((l) => `
                <div class="card">
                  <div class="flex-between">
                    <strong>${esc(l.id)} • ${esc(l.category)} • ${esc(l.at)}</strong>
                    <span class="badge ${l.flagged ? 'badge-warn' : 'badge-gold'}">${l.flagged ? esc(t('flaggedTag')) : `Confidence ${Math.round((l.report.confidence || 0.8) * 100)}%`}</span>
                  </div>
                  <p class="small muted" style="margin:0.45rem 0">${esc(l.snippet)}</p>
                  <div class="flex-between">
                    <span class="tiny">Range: ${formatPkr(l.report.cost_min_pkr)} – ${formatPkr(l.report.cost_max_pkr)} • Severity: ${esc(l.report.severity)}</span>
                    <button class="btn btn-warn btn-sm" data-flag-log="${esc(l.id)}">${esc(t('flagUnsafe'))}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderMainScreen() {
    switch (state.screen) {
      case 'auth': return renderAuth();
      case 'post': return renderPost();
      case 'advisor': return renderAdvisor();
      case 'offers': return renderOffers();
      case 'negotiate': return renderNegotiate();
      case 'track': return renderTrack();
      case 'provider': return renderProviderDash();
      case 'profile': return renderProfile();
      case 'pay': return renderPay();
      case 'admin': return renderAdmin();
      default: return renderHome();
    }
  }

  function render() {
    syncDocumentAttributes();
    const isUr = state.lang === 'ur';
    const root = document.getElementById('app');
    root.innerHTML = `
      <header class="topbar">
        <div class="container topbar-inner">
          <div class="brand" data-nav="home" role="button" tabindex="0">
            <div class="brand-mark">${icons.wrench || icons.shield}</div>
            <div>
              <div class="brand-title">${esc(t('brand'))}</div>
              <div class="brand-sub">${esc(t('tagline'))}</div>
            </div>
          </div>

          <nav class="nav-links" aria-label="Primary">
            <button class="nav-pill ${state.screen === 'home' ? 'active' : ''}" data-nav="home">${esc(t('navHome'))}</button>
            <button class="nav-pill ${state.screen === 'post' ? 'active' : ''}" data-nav="post">${esc(t('navPost'))}</button>
            <button class="nav-pill ${state.screen === 'advisor' ? 'active' : ''}" data-nav="advisor">${esc(t('navAdvisor'))}</button>
            <button class="nav-pill ${state.screen === 'offers' ? 'active' : ''}" data-nav="offers">${esc(t('navOffers'))}</button>
            <button class="nav-pill ${state.screen === 'provider' ? 'active' : ''}" data-nav="provider">${esc(t('navProvider'))}</button>
            <button class="nav-pill ${state.screen === 'admin' ? 'active' : ''}" data-nav="admin">${esc(t('navAdmin'))}</button>
          </nav>

          <div class="topbar-controls">
            <button class="icon-btn" id="btn-lang-toggle">${esc(t('langSwitch'))}</button>
            <button class="icon-btn" id="btn-theme-toggle" aria-label="Toggle theme">${state.theme === 'dark' ? icons.sun : icons.moon}</button>
            <button class="btn btn-primary btn-sm" data-nav="auth">${state.user.loggedIn ? '+92 ✓' : esc(isUr ? 'لاگ ان' : 'Login')}</button>
          </div>
        </div>
        <div class="screen-bar">
          <div class="screen-tabs">
            ${SCREENS.map((s) => `
              <button class="screen-tab ${state.screen === s.id ? 'active' : ''}" data-nav="${s.id}">${esc(isUr ? s.ur : s.en)}</button>
            `).join('')}
          </div>
        </div>
      </header>

      <main>${renderMainScreen()}</main>

      <footer class="footer">
        <div class="container flex-between">
          <div>
            <strong>${esc(t('brand'))}</strong>
            <div class="tiny muted">${esc(t('footerNote'))}</div>
          </div>
          <div class="flex wrap">
            <span class="badge badge-gold">${esc(t('disclaimerText'))}</span>
          </div>
        </div>
      </footer>

      <nav class="mobile-dock" aria-label="Mobile quick actions">
        <button class="dock-btn ${state.screen === 'home' ? 'active' : ''}" data-nav="home">${esc(t('navHome'))}</button>
        <button class="dock-btn ${state.screen === 'post' ? 'active' : ''}" data-nav="post">${esc(t('navPost'))}</button>
        <button class="dock-btn ${state.screen === 'advisor' ? 'active' : ''}" data-nav="advisor">${esc(t('navAdvisor'))}</button>
        <button class="dock-btn ${state.screen === 'offers' ? 'active' : ''}" data-nav="offers">${esc(t('navOffers'))}</button>
        <button class="dock-btn ${state.screen === 'track' ? 'active' : ''}" data-nav="track">${esc(t('navTrack'))}</button>
      </nav>
      <div id="toast-box"></div>
    `;

    bindEvents();
  }

  function bindEvents() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.getAttribute('data-nav')));
    });

    document.getElementById('btn-lang-toggle')?.addEventListener('click', async () => {
      state.lang = state.lang === 'en' ? 'ur' : 'en';
      saveState(state);
      if (state.screen === 'advisor') await runAdvisorScan();
      render();
    });

    document.getElementById('btn-theme-toggle')?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState(state);
      render();
    });

    document.querySelector('[data-action="join-provider"]')?.addEventListener('click', () => {
      state.user.role = 'provider';
      navigate('auth');
    });

    document.querySelectorAll('[data-quick-cat]').forEach((el) => {
      el.addEventListener('click', () => {
        state.job.category = el.getAttribute('data-quick-cat');
        state.job.imageSrc = state.job.category === 'electrical' ? 'assets/fixwala-electrical.jpg' : 'assets/fixwala-wood.jpg';
        navigate('post');
      });
    });

    document.querySelectorAll('[data-view-profile]').forEach((el) => {
      el.addEventListener('click', () => navigate('profile', { providerId: el.getAttribute('data-view-profile') }));
    });

    // Auth
    document.querySelectorAll('[data-role]').forEach((el) => {
      el.addEventListener('click', () => {
        state.user.role = el.getAttribute('data-role');
        saveState(state);
        render();
      });
    });
    document.getElementById('btn-send-otp')?.addEventListener('click', () => {
      showToast('OTP 4821 sent via +92 SMS / WhatsApp');
    });
    document.getElementById('btn-verify-auth')?.addEventListener('click', () => {
      state.user.phone = document.getElementById('auth-phone')?.value || state.user.phone;
      state.user.whatsapp = Boolean(document.getElementById('auth-wa')?.checked);
      state.user.loggedIn = true;
      showToast(t('authSuccess'));
      navigate(state.user.role === 'provider' ? 'provider' : 'post');
    });

    // Post job
    document.querySelectorAll('[data-job-cat]').forEach((el) => {
      el.addEventListener('click', () => {
        state.job.category = el.getAttribute('data-job-cat');
        saveState(state);
        render();
      });
    });
    document.querySelectorAll('[data-urg]').forEach((el) => {
      el.addEventListener('click', () => {
        state.job.urgency = el.getAttribute('data-urg');
        saveState(state);
        render();
      });
    });
    document.getElementById('job-area')?.addEventListener('change', (e) => {
      state.job.areaId = e.target.value;
      saveState(state);
    });
    document.getElementById('job-desc')?.addEventListener('input', (e) => {
      state.job.description = e.target.value;
      saveState(state);
    });
    document.getElementById('job-budget')?.addEventListener('input', (e) => {
      state.job.budgetPkr = e.target.value;
      saveState(state);
    });
    document.getElementById('btn-sample-elec')?.addEventListener('click', () => {
      state.job.category = 'electrical';
      state.job.imageSrc = 'assets/fixwala-electrical.jpg';
      state.job.description = 'Main kitchen MCB breaker trips whenever our UPS switches back to WAPDA, slight burning smell near top terminal.';
      saveState(state);
      render();
    });
    document.getElementById('btn-sample-wood')?.addEventListener('click', () => {
      state.job.category = 'carpenter';
      state.job.imageSrc = 'assets/fixwala-wood.jpg';
      state.job.description = 'Sheesham main door swollen and scraping bottom frame, MDF kitchen cabinet hinge loose.';
      saveState(state);
      render();
    });
    document.getElementById('job-photo')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.job.imageSrc = String(reader.result || '');
        saveState(state);
        render();
      };
      reader.readAsDataURL(file);
    });
    document.getElementById('btn-voice')?.addEventListener('click', () => {
      const ok = startVoiceInput({
        lang: state.lang,
        onResult: (txt) => {
          state.job.description = `${state.job.description} ${txt}`.trim();
          saveState(state);
          render();
        },
        onStatus: (st) => {
          if (st === 'listening') showToast(t('voiceListening'));
          if (st === 'unsupported') showToast('Voice input uses browser SpeechRecognition (Chrome/Edge).');
        }
      });
      if (!ok) showToast('Voice input not supported in this browser mode.');
    });
    document.getElementById('btn-run-advisor')?.addEventListener('click', async () => {
      await runAdvisorScan();
      navigate('advisor');
    });

    // Advisor screen
    if (state.screen === 'advisor') {
      const canvas = document.getElementById('advisor-canvas');
      if (canvas && state.job.imageSrc) {
        drawPhotoAnnotations(canvas, state.job.imageSrc, state.advisorReport?.annotations || []);
      }
      document.getElementById('btn-rescan')?.addEventListener('click', async () => {
        await runAdvisorScan();
        render();
      });
      document.getElementById('btn-focus-chat')?.addEventListener('click', () => {
        document.getElementById('ai-chat-input')?.focus();
      });
      document.getElementById('btn-ask-ai')?.addEventListener('click', async () => {
        const input = document.getElementById('ai-chat-input');
        const msg = input?.value?.trim();
        if (!msg) return;
        state.aiChatHistory.push({ from: 'user', text: msg });
        const reply = await askAdvisorChat({
          message: msg,
          category: state.job.category,
          report: state.advisorReport,
          lang: state.lang
        });
        state.aiChatHistory.push({ from: 'ai', text: reply });
        saveState(state);
        render();
      });
    }

    // Offers
    document.querySelectorAll('[data-accept-pro]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-accept-pro');
        const p = state.providers.find((x) => x.id === id);
        state.selectedProviderId = id;
        state.negotiation.agreed = true;
        state.negotiation.agreedPkr = p ? p.offerPkr : 2400;
        navigate('track');
      });
    });
    document.querySelectorAll('[data-neg-pro]').forEach((el) => {
      el.addEventListener('click', () => {
        navigate('negotiate', { providerId: el.getAttribute('data-neg-pro') });
      });
    });

    // Negotiate
    document.getElementById('btn-send-counter')?.addEventListener('click', () => {
      const val = Number(document.getElementById('neg-amount')?.value || 0);
      if (!val) return;
      state.negotiation.agreed = false;
      state.negotiation.messages.push({
        from: 'customer',
        type: 'counter',
        amount: val,
        textEn: `Counter-offer: ${formatPkr(val)}.`,
        textUr: `جوابی پیشکش: ${formatPkr(val)}`
      });
      saveState(state);
      render();
    });
    document.getElementById('btn-lock-fare')?.addEventListener('click', () => {
      const val = Number(document.getElementById('neg-amount')?.value || getSelectedProvider().offerPkr);
      state.negotiation.agreed = true;
      state.negotiation.agreedPkr = val;
      state.negotiation.messages.push({
        from: 'customer',
        type: 'accept',
        amount: val,
        textEn: `Agreed at ${formatPkr(val)}. Proceeding to live tracking.`,
        textUr: `${formatPkr(val)} پر معاہدہ طے پا گیا۔`
      });
      saveState(state);
      navigate('track');
    });
    document.getElementById('btn-decline-fare')?.addEventListener('click', () => {
      state.negotiation.messages.push({
        from: 'customer',
        type: 'decline',
        textEn: 'Offer declined — checking other verified Lahore providers.',
        textUr: 'آفر مسترد کی گئی — دیگر تصدیق شدہ کاریگر دیکھ رہے ہیں۔'
      });
      saveState(state);
      navigate('offers');
    });
    document.getElementById('btn-send-neg-msg')?.addEventListener('click', () => {
      const txt = document.getElementById('neg-msg')?.value?.trim();
      if (!txt) return;
      state.negotiation.messages.push({ from: 'customer', type: 'chat', textEn: txt, textUr: txt });
      saveState(state);
      render();
    });

    // Track
    document.getElementById('btn-call-pro')?.addEventListener('click', () => {
      showToast(`WhatsApp / Call: ${getSelectedProvider().whatsapp}`);
    });
    document.getElementById('btn-advance-stage')?.addEventListener('click', () => {
      state.trackStage = Math.min(5, state.trackStage + 1);
      saveState(state);
      render();
    });

    // Provider Hub
    document.getElementById('btn-toggle-avail')?.addEventListener('click', () => {
      state.providers[0].available = !state.providers[0].available;
      saveState(state);
      render();
    });
    document.getElementById('btn-send-prov-quote')?.addEventListener('click', () => {
      const q = Number(document.getElementById('prov-quote-input')?.value || 2400);
      state.providers[0].offerPkr = q;
      state.negotiation.messages.push({
        from: 'provider',
        type: 'offer',
        amount: q,
        textEn: `New provider quote submitted: ${formatPkr(q)}.`,
        textUr: `کاریگر کی نئی آفر: ${formatPkr(q)}`
      });
      saveState(state);
      showToast(`Quote ${formatPkr(q)} sent to customer.`);
    });

    // Payment & Review
    document.querySelectorAll('[data-pay-method]').forEach((el) => {
      el.addEventListener('click', () => {
        state.payment.method = el.getAttribute('data-pay-method');
        saveState(state);
        render();
      });
    });
    document.getElementById('btn-confirm-pay')?.addEventListener('click', () => {
      state.payment.paid = true;
      state.trackStage = 5;
      saveState(state);
      showToast('Payment confirmed & PKR receipt generated.');
      render();
    });
    document.getElementById('btn-submit-review')?.addEventListener('click', () => {
      state.payment.reviewText = document.getElementById('review-text')?.value || '';
      saveState(state);
      showToast('Thank you! Your review helps Lahore homeowners.');
    });

    // Admin
    document.querySelectorAll('[data-admin-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        adminTab = el.getAttribute('data-admin-tab');
        render();
      });
    });
    document.querySelectorAll('[data-verify-pro]').forEach((el) => {
      el.addEventListener('click', () => {
        const p = state.providers.find((x) => x.id === el.getAttribute('data-verify-pro'));
        if (p) p.verified = true;
        saveState(state);
        render();
      });
    });
    document.getElementById('btn-save-prices')?.addEventListener('click', () => {
      state.priceTable.forEach((row) => {
        const minEl = document.querySelector(`[data-price-min="${row.id}"]`);
        const maxEl = document.querySelector(`[data-price-max="${row.id}"]`);
        if (minEl) row.minPkr = Number(minEl.value) || row.minPkr;
        if (maxEl) row.maxPkr = Number(maxEl.value) || row.maxPkr;
      });
      saveState(state);
      showToast('Lahore PKR price table updated.');
    });
    document.querySelectorAll('[data-resolve-dsp]').forEach((el) => {
      el.addEventListener('click', () => {
        const d = state.disputes.find((x) => x.id === el.getAttribute('data-resolve-dsp'));
        if (d) d.status = 'resolved';
        saveState(state);
        render();
      });
    });
    document.querySelectorAll('[data-flag-log]').forEach((el) => {
      el.addEventListener('click', () => {
        const l = state.aiLogs.find((x) => x.id === el.getAttribute('data-flag-log'));
        if (l) l.flagged = true;
        saveState(state);
        render();
      });
    });
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const hashRaw = window.location.hash.replace('#', '');
    const hashParts = hashRaw.split('/');
    let targetScreen = '';

    if (hashParts[0] === 'ur' || hashParts[0] === 'en') {
      state.lang = hashParts[0];
      targetScreen = hashParts[1] || '';
    } else {
      targetScreen = hashParts[0] || '';
    }

    if (params.get('lang') === 'ur' || params.get('lang') === 'en') {
      state.lang = params.get('lang');
    }
    if (params.get('screen') && SCREENS.some((s) => s.id === params.get('screen'))) {
      state.screen = params.get('screen');
    } else if (targetScreen && SCREENS.some((s) => s.id === targetScreen)) {
      state.screen = targetScreen;
    }

    await runAdvisorScan();
    render();
  }

  init();
})();
