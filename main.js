/* ============================================================
   main.js — Shared JavaScript for Luxe Template Studio
   Depends on: business-config.js (loaded before this file)
   ============================================================ */

/* ── Helpers ──────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/** Detect which page we're on by filename */
const PAGE = (() => {
  const path = location.pathname.split('/').pop() || 'index.html';
  if (path === '' || path === 'index.html') return 'home';
  return path.replace('.html', '');
})();

/* ═══════════════════════════════════════════════════════════
   HEADER
   ═══════════════════════════════════════════════════════════ */
function renderHeader() {
  const nav = BUSINESS.navLinks
    .map(l => {
      const active = isActive(l.href) ? ' active' : '';
      return `<a href="${l.href}" class="${active}">${l.label}</a>`;
    })
    .join('');

  const mobileNav = BUSINESS.navLinks
    .map(l => {
      const active = isActive(l.href) ? ' active' : '';
      return `<a href="${l.href}" class="${active}">${l.label}</a>`;
    })
    .join('');

  const html = `
    <header class="site-header">
      <div class="container">
        <a href="index.html" class="site-logo">${BUSINESS.name}</a>
        <nav class="site-nav">${nav}</nav>
        <button class="hamburger" id="hamburger" aria-label="Toggle menu">
          <span></span><span></span><span></span>
        </button>
      </div>
      <nav class="mobile-nav" id="mobileNav">${mobileNav}</nav>
    </header>`;

  document.body.insertAdjacentHTML('afterbegin', html);

  /* hamburger toggle */
  const btn = $('#hamburger');
  const mob = $('#mobileNav');
  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    mob.classList.toggle('open');
  });
  /* close mobile nav on link click */
  $$('a', mob).forEach(a => a.addEventListener('click', () => {
    btn.classList.remove('open');
    mob.classList.remove('open');
  }));
}

function isActive(href) {
  const cur = location.pathname.split('/').pop() || 'index.html';
  return href === cur || (href === 'index.html' && cur === '');
}

/* ═══════════════════════════════════════════════════════════
   FOOTER
   ═══════════════════════════════════════════════════════════ */
function renderFooter() {
  const links = BUSINESS.navLinks
    .map(l => `<a href="${l.href}">${l.label}</a>`)
    .join('');

  const phones = BUSINESS.phones
    .map(p => `<a href="tel:${p.replace(/\s/g,'')}">${p}</a>`)
    .join('');

  const html = `
    <footer class="site-footer">
      <div class="footer-grid">
        <div class="footer-brand">
          <h3>${BUSINESS.name}</h3>
          <p>${BUSINESS.tagline}</p>
        </div>
        <div class="footer-links">
          <h4>Quick Links</h4>
          ${links}
        </div>
        <div class="footer-contact">
          <h4>Contact</h4>
          ${phones}
          <a href="mailto:${BUSINESS.email}">${BUSINESS.email}</a>
          <p>${BUSINESS.address}</p>
        </div>
      </div>
      <div class="footer-bottom">
        © ${new Date().getFullYear()} ${BUSINESS.name}. All rights reserved.
      </div>
    </footer>`;

  document.body.insertAdjacentHTML('beforeend', html);
}

/* ═══════════════════════════════════════════════════════════
   HERO SLIDER
   ═══════════════════════════════════════════════════════════ */
function renderHeroSlider(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  const slides = BUSINESS.heroSlides;

  const slidesHTML = slides
    .map((s, i) => `
      <div class="hero-slide${i === 0 ? ' active' : ''}">
        <img src="${s.image}" alt="${s.text}"${i > 0 ? ' loading="lazy"' : ''}>
      </div>`)
    .join('');

  const dotsHTML = slides
    .map((_, i) => `<button class="hero-dot${i === 0 ? ' active' : ''}" aria-label="Slide ${i + 1}"></button>`)
    .join('');

  mount.innerHTML = `
    ${slidesHTML}
    <div class="hero-content">
      <h1 id="heroText">${slides[0].text}</h1>
    </div>
    <div class="hero-dots">${dotsHTML}</div>`;

  let current = 0;
  const slideEls = $$('.hero-slide', mount);
  const dotEls   = $$('.hero-dot',   mount);
  const textEl   = $('#heroText', mount);

  function goTo(idx) {
    slideEls[current].classList.remove('active');
    dotEls[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slideEls[current].classList.add('active');
    dotEls[current].classList.add('active');
    textEl.textContent = slides[current].text;
    textEl.style.animation = 'none';
    requestAnimationFrame(() => {
      textEl.style.animation = 'slide-up 0.8s ease both';
    });
  }

  dotEls.forEach((d, i) => d.addEventListener('click', () => goTo(i)));
  const timer = setInterval(() => goTo(current + 1), 5000);
  mount.addEventListener('mouseenter', () => clearInterval(timer));
}

/* ═══════════════════════════════════════════════════════════
   CONTACT FORM (WhatsApp submit)
   ═══════════════════════════════════════════════════════════ */
function renderContactForm(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  mount.innerHTML = `
    <div class="contact-form">
      <div class="form-group">
        <input type="text"  id="cf-name"    placeholder="Your Name"    required maxlength="100">
      </div>
      <div class="form-group">
        <input type="email" id="cf-email"   placeholder="Your Email"   required maxlength="255">
      </div>
      <div class="form-group">
        <input type="tel"   id="cf-phone"   placeholder="Your Phone"   maxlength="20">
      </div>
      <div class="form-group">
        <textarea id="cf-message" placeholder="Your Message" rows="4" required maxlength="1000"></textarea>
      </div>
      <button class="btn btn--solid btn--full" id="cf-submit">Send via WhatsApp</button>
    </div>`;

  $('#cf-submit', mount).addEventListener('click', () => {
    const name    = $('#cf-name',    mount).value.trim();
    const email   = $('#cf-email',   mount).value.trim();
    const phone   = $('#cf-phone',   mount).value.trim();
    const message = $('#cf-message', mount).value.trim();
    if (!name || !email || !message) {
      alert('Please fill in Name, Email and Message.');
      return;
    }
    const text = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nMessage: ${message}`);
    window.open(`https://wa.me/${BUSINESS.whatsapp}?text=${text}`, '_blank');
  });
}

/* ═══════════════════════════════════════════════════════════
   PAGE BUILDERS
   ═══════════════════════════════════════════════════════════ */

/* ── HOME ────────────────────────────────────────────────── */
function buildHome() {
  const d = BUSINESS;

  const portfolioPreviews = d.portfolioImages.slice(0, 10)
    .map((src, i) => `
      <div>
        <img src="${src}" alt="Project ${i + 1}" loading="lazy">
      </div>`)
    .join('');

  document.getElementById('main-content').innerHTML = `

    <!-- Hero Slider -->
    <div class="hero-slider" id="heroSlider"></div>

    <!-- Intro -->
    <section class="section section--white">
      <div class="container text-center">
        <h2 class="section-heading">${d.intro.heading.replace('\n', '<br>')}</h2>
        <div class="mt-8 space-y-4">
          ${d.intro.paragraphs.map(p => `<p class="section-para">${p}</p>`).join('')}
        </div>
      </div>
    </section>

    <!-- Portfolio Preview -->
    <section class="section section--beige">
      <div class="container">
        <h2 class="section-heading">Our Portfolio</h2>
        <div class="portfolio-grid mt-12">${portfolioPreviews}</div>
        <div class="text-center mt-12">
          <a href="portfolio.html" class="btn btn--outline">View Our Work</a>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="section section--white">
      <div class="container text-center">
        <h2 class="section-heading">${d.cta.heading}</h2>
        <p class="section-para mt-4">${d.cta.paragraph}</p>
        <div class="mt-10">
          <a href="https://wa.me/${d.whatsapp}" target="_blank" rel="noopener noreferrer" class="btn btn--solid">
            ${d.cta.buttonText}
          </a>
        </div>
      </div>
    </section>

    <!-- About Preview -->
    <section class="section section--beige">
      <div class="container text-center">
        <h2 class="section-heading">${d.aboutPreview.heading}</h2>
        <p class="section-para mt-4">${d.aboutPreview.paragraph}</p>
        <div class="mt-10">
          <a href="about.html" class="btn btn--outline">Learn More</a>
        </div>
      </div>
    </section>

    <!-- Services Preview -->
    <section class="section section--white">
      <div class="container text-center">
        <h2 class="section-heading">${d.servicesPreview.heading}</h2>
        <p class="section-para mt-4">${d.servicesPreview.paragraph}</p>
        <div class="mt-10">
          <a href="services.html" class="btn btn--outline">Our Services</a>
        </div>
      </div>
    </section>

    <!-- How We Work -->
    <section class="section section--beige">
      <div class="container text-center">
        <h2 class="section-heading">${d.howWeWork.heading}</h2>
        <p class="section-para mt-4">${d.howWeWork.paragraph}</p>
      </div>
    </section>

    <!-- Contact Form -->
    <section class="section section--white">
      <div class="container text-center">
        <h2 class="section-heading">Get in Touch</h2>
        <p class="section-para mb-12">Send us a message and we'll get back to you as soon as possible.</p>
        <div id="homeContactForm"></div>
      </div>
    </section>`;

  renderHeroSlider('heroSlider');
  renderContactForm('homeContactForm');
}

/* ── ABOUT ───────────────────────────────────────────────── */
function buildAbout() {
  const d = BUSINESS.aboutPage;

  const imgGrid = BUSINESS.portfolioImages.slice(0, 6)
    .map((src, i) => `<div><img src="${src}" alt="Studio project ${i + 1}" loading="lazy"></div>`)
    .join('');

  document.getElementById('main-content').innerHTML = `

    <!-- Page Hero -->
    <div class="page-hero">
      <p class="subheading">${d.heroSubheading}</p>
      <h1>${d.heading}</h1>
    </div>

    <!-- Body -->
    <section class="section section--white">
      <div class="container">
        <div class="space-y-6" style="max-width:48rem;margin-inline:auto">
          ${d.paragraphs.map(p => `<p class="section-para text-left">${p}</p>`).join('')}
        </div>
      </div>
    </section>

    <!-- Image Grid -->
    <section class="section section--beige">
      <div class="container">
        <div class="img-grid">${imgGrid}</div>
      </div>
    </section>`;
}

/* ── PORTFOLIO ───────────────────────────────────────────── */
function buildPortfolio() {
  const d = BUSINESS.portfolioPage;

  const allImages = BUSINESS.portfolioImages
    .map((src, i) => `
      <div>
        <img src="${src}" alt="Portfolio project ${i + 1}" loading="lazy">
      </div>`)
    .join('');

  document.getElementById('main-content').innerHTML = `

    <div class="page-hero">
      <h1>Our Portfolio</h1>
    </div>

    <section class="section section--white">
      <div class="container">
        <div class="mb-16 space-y-4">
          ${d.paragraphs.map(p => `<p class="section-para">${p}</p>`).join('')}
        </div>
        <div class="portfolio-grid">${allImages}</div>
      </div>
    </section>`;
}

/* ── SERVICES ────────────────────────────────────────────── */
function buildServices() {
  const d = BUSINESS;

  const cards = d.services
    .map(s => `
      <div class="service-card">
        <h3>${s.title}</h3>
        <p>${s.description}</p>
      </div>`)
    .join('');

  document.getElementById('main-content').innerHTML = `

    <div class="page-hero">
      <h1>Our Services</h1>
    </div>

    <section class="section section--white">
      <div class="container">
        <div class="services-grid">${cards}</div>
      </div>
    </section>

    <section class="section section--beige">
      <div class="container text-center">
        <h2 class="section-heading">${d.servicesPage.ctaHeading}</h2>
        <p class="section-para mt-4">${d.servicesPage.ctaParagraph}</p>
        <div class="mt-10">
          <a href="portfolio.html" class="btn btn--outline">View Portfolio</a>
        </div>
      </div>
    </section>`;
}

/* ── CONTACT ─────────────────────────────────────────────── */
function buildContact() {
  const d = BUSINESS;
  const cp = d.contactPage;

  const phones = d.phones
    .map(p => `
      <a href="tel:${p.replace(/\s/g,'')}" class="info-item">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round"
            d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
        </svg>
        ${p}
      </a>`)
    .join('');

  document.getElementById('main-content').innerHTML = `

    <div class="page-hero">
      <h1>${cp.heading}</h1>
      <p>${cp.paragraph}</p>
    </div>

    <section class="section section--white">
      <div class="container">
        <div class="contact-grid">

          <!-- Info -->
          <div class="contact-info">
            <h3>${cp.chatHeading}</h3>
            ${phones}
            <a href="mailto:${d.email}" class="info-item">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              ${d.email}
            </a>

            <h3 class="mt-12 mb-6">${cp.locationHeading}</h3>
            <p style="font-size:.85rem;color:var(--muted-foreground);margin-bottom:1rem">${d.address}</p>
            <div class="map-wrap">
              <iframe src="${cp.mapEmbedUrl}" allowfullscreen loading="lazy"
                referrerpolicy="no-referrer-when-downgrade" title="Location Map"></iframe>
            </div>
          </div>

          <!-- Form -->
          <div>
            <h3 style="font-size:1.5rem;margin-bottom:1.5rem">Send a Message</h3>
            <div id="contactFormMount"></div>
          </div>

        </div>
      </div>
    </section>`;

  renderContactForm('contactFormMount');
}

/* ═══════════════════════════════════════════════════════════
   BOOTSTRAP — runs on every page
   ═══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();

  switch (PAGE) {
    case 'home':      buildHome();      break;
    case 'about':     buildAbout();     break;
    case 'portfolio': buildPortfolio(); break;
    case 'services':  buildServices();  break;
    case 'contact':   buildContact();   break;
  }
});
