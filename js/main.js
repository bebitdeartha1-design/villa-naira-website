/* ==========================================================================
   VILLA NAIRA BALI — Interactive Experience Script (Default Language: EN)
   ========================================================================== */

import {
  saveReservationToFirestore,
  fetchPublishedReviews,
} from './firebase-service.js';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from './i18n.js';

const VILLA_CONFIG = {
  name: 'Villa Naira',
  whatsappNumber: '6281238355725', // 0812-3835-5725
  instagramUrl: 'https://www.instagram.com/villanaira_?igsh=MXZ4djYzY3NpOXdscg==',
  defaultLang: 'en',
};

const GALLERY_MEDIA = [
  'assets/images/naira/pool-hero.jpg',
  'assets/images/naira/living-kitchen-bar.jpg',
  'assets/images/naira/master-bedroom-front.jpg',
  'assets/images/naira/living-dining-pavilion.jpg',
  'assets/images/naira/twin-bedroom.jpg',
  'assets/images/naira/master-bedroom-angle.jpg',
  'assets/images/naira/bathroom-laundry.jpg',
  'assets/images/naira/bathroom-skylight.jpg',
  'assets/images/naira/tropical-garden.jpg',
  'assets/images/naira/villa-exterior-lawn.jpg',
];

const VIDEO_MEDIA = {
  master: { src: 'assets/videos/master-bedroom-tour.mp4', orientation: 'landscape' },
  entrance: { src: 'assets/videos/welcome-entrance.mp4', orientation: 'landscape' },
  terrace: { src: 'assets/videos/terrace-pool-tour.mp4', orientation: 'portrait' },
  detail: { src: 'assets/videos/interior-detail.mp4', orientation: 'portrait' },
};

const FACILITY_MEDIA = {
  pool: { img: 'assets/images/naira/pool-hero.jpg', galleryIndex: 0 },
  living: { img: 'assets/images/naira/living-kitchen-bar.jpg', galleryIndex: 1 },
  bedroom: { img: 'assets/images/naira/master-bedroom-front.jpg', galleryIndex: 2 },
  bath: { img: 'assets/images/naira/bathroom-laundry.jpg', galleryIndex: 6 },
};

let currentLang = VILLA_CONFIG.defaultLang;
let activeVideoKey = 'master';
let activeFacilityKey = 'pool';
let currentLightboxIndex = 0;
let lastBookingState = null;

function getDict() {
  return TRANSLATIONS[currentLang] || TRANSLATIONS.en;
}

document.addEventListener('DOMContentLoaded', () => {
  initLanguageSwitcher();
  initNavbar();
  initHeroSwitcher();
  initGalleryFilters();
  initVideoPlaylist();
  initFacilityTabs();
  initLightbox();
  initBookingForm();
  initFirestoreReviews();
  initScrollReveal();

  applyLanguage(currentLang, { save: false });

  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});

/* ---------------- Language Switcher & i18n Engine ---------------- */
function initLanguageSwitcher() {
  const langBtn = document.getElementById('langBtn');
  const langMenu = document.getElementById('langMenu');
  if (!langBtn || !langMenu) return;

  // Always default to English on fresh visit unless explicitly changed by user
  const saved = localStorage.getItem('villa_naira_lang');
  if (saved && TRANSLATIONS[saved]) {
    currentLang = saved;
  } else {
    currentLang = VILLA_CONFIG.defaultLang;
  }

  langMenu.innerHTML = SUPPORTED_LANGUAGES.map(
    (lang) => `
      <button type="button" class="lang-option" role="option" data-lang="${lang.code}" aria-selected="false">
        <span>${lang.label}</span>
        <span class="lang-option__code">${lang.short}</span>
      </button>
    `
  ).join('');

  langBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = langMenu.hidden;
    langMenu.hidden = !willOpen;
    langBtn.setAttribute('aria-expanded', String(willOpen));
  });

  langMenu.addEventListener('click', (e) => {
    const opt = e.target.closest('.lang-option');
    if (!opt) return;
    const nextLang = opt.getAttribute('data-lang');
    if (nextLang && TRANSLATIONS[nextLang]) {
      applyLanguage(nextLang, { save: true });
    }
    langMenu.hidden = true;
    langBtn.setAttribute('aria-expanded', 'false');
  });

  document.addEventListener('click', (e) => {
    if (!langMenu.hidden && !e.target.closest('#langSwitcher')) {
      langMenu.hidden = true;
      langBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

function applyLanguage(langCode, { save = true } = {}) {
  if (!TRANSLATIONS[langCode]) return;
  currentLang = langCode;
  if (save) {
    localStorage.setItem('villa_naira_lang', langCode);
  }

  const t = getDict();
  document.documentElement.lang = langCode;
  document.title = t.pageTitle;

  const currentCodeEl = document.getElementById('langCurrentCode');
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
  if (currentCodeEl && langMeta) {
    currentCodeEl.textContent = langMeta.short;
  }

  document.querySelectorAll('.lang-option').forEach((btn) => {
    const active = btn.getAttribute('data-lang') === langCode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  // Update plain text nodes
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (t[key] !== undefined) {
      el.textContent = t[key];
    }
  });

  // Update rich HTML text nodes (limited to controlled dictionary strings)
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (t[key] !== undefined) {
      el.innerHTML = t[key];
    }
  });

  // Update input/textarea placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (t[key] !== undefined) {
      el.placeholder = t[key];
    }
  });

  // Update Lightbox loading text
  const mediaWrap = document.getElementById('lightboxMedia');
  if (mediaWrap) {
    mediaWrap.setAttribute('data-loading-text', t.lbLoading);
  }

  // Update Bento Gallery cards
  document.querySelectorAll('#bentoGallery [data-gallery-idx]').forEach((card) => {
    const idx = Number(card.getAttribute('data-gallery-idx'));
    const g = t.gallery[idx];
    if (!g) return;
    const tagEl = card.querySelector('.gallery-card__tag');
    const titleEl = card.querySelector('h3');
    const descEl = card.querySelector('p');
    const imgEl = card.querySelector('img');
    if (tagEl) tagEl.textContent = g.tag;
    if (titleEl) titleEl.textContent = g.title;
    if (descEl) descEl.textContent = g.desc;
    if (imgEl) imgEl.alt = g.title;
  });

  // Update Video Tour playlist items and active caption
  document.querySelectorAll('.video-item[data-video-key]').forEach((btn) => {
    const key = btn.getAttribute('data-video-key');
    const v = t.videos[key];
    if (!v) return;
    const fmtEl = btn.querySelector('.video-item__format');
    const titleEl = btn.querySelector('h4');
    const descEl = btn.querySelector('p');
    if (fmtEl) fmtEl.textContent = v.format;
    if (titleEl) titleEl.textContent = v.listTitle;
    if (descEl) descEl.textContent = v.listDesc;
  });
  renderVideoCaption(activeVideoKey);

  // Update Facility Tabs and active preview panel
  document.querySelectorAll('.facility-tab[data-facility]').forEach((tab) => {
    const key = tab.getAttribute('data-facility');
    const f = t.facilities[key];
    if (!f) return;
    const titleEl = tab.querySelector('h3');
    const descEl = tab.querySelector('p');
    if (titleEl) titleEl.textContent = f.tabTitle;
    if (descEl) descEl.textContent = f.tabDesc;
  });
  renderFacilityPreview(activeFacilityKey, { animate: false });

  // Update Lightbox if currently open
  const lightbox = document.getElementById('lightbox');
  if (lightbox && !lightbox.hidden) {
    renderLightboxSlide(currentLightboxIndex);
  }

  // Update nights label & booking feedback if visible
  updateStayDurationLabel();
  if (lastBookingState) {
    renderBookingFeedback(lastBookingState);
  }
}

/* ---------------- Navbar & Mobile Drawer ---------------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  const onScroll = () => {
    if (window.scrollY > 50) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* ---------------- Hero Angle Switcher ---------------- */
function initHeroSwitcher() {
  const mainImg = document.getElementById('heroMainImg');
  const thumbs = document.querySelectorAll('.hero__thumb');
  if (!mainImg || !thumbs.length) return;

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const nextSrc = thumb.getAttribute('data-hero-src');
      const nextAlt = thumb.getAttribute('data-hero-alt');
      if (!nextSrc || mainImg.getAttribute('src') === nextSrc) return;

      thumbs.forEach((t) => t.classList.remove('is-active'));
      thumb.classList.add('is-active');

      mainImg.classList.add('is-fading');
      setTimeout(() => {
        mainImg.src = nextSrc;
        mainImg.alt = nextAlt || '';
        mainImg.classList.remove('is-fading');
      }, 200);
    });
  });
}

/* ---------------- Bento Gallery Category Filter ---------------- */
function initGalleryFilters() {
  const pills = document.querySelectorAll('.filter-pill');
  const cards = document.querySelectorAll('#bentoGallery .gallery-card');
  if (!pills.length || !cards.length) return;

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.getAttribute('data-filter');

      pills.forEach((p) => {
        p.classList.remove('is-active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('is-active');
      pill.setAttribute('aria-selected', 'true');

      cards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        const match = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !match);
      });
    });
  });
}

/* ---------------- Video Tour Playlist ---------------- */
function renderVideoCaption(key) {
  const t = getDict();
  const data = t.videos[key];
  if (!data) return;

  const badgeEl = document.getElementById('videoActiveBadge');
  const titleEl = document.getElementById('videoActiveTitle');
  const descEl = document.getElementById('videoActiveDesc');

  if (badgeEl) badgeEl.textContent = data.badge;
  if (titleEl) titleEl.textContent = data.title;
  if (descEl) descEl.textContent = data.desc;
}

function initVideoPlaylist() {
  const items = document.querySelectorAll('.video-item');
  const player = document.getElementById('villaVideoPlayer');
  const frame = document.getElementById('videoFrame');

  if (!items.length || !player) return;

  items.forEach((item) => {
    item.addEventListener('click', () => {
      const key = item.getAttribute('data-video-key');
      const media = VIDEO_MEDIA[key];
      if (!media) return;

      activeVideoKey = key;

      items.forEach((btn) => {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-selected', 'false');
      });
      item.classList.add('is-active');
      item.setAttribute('aria-selected', 'true');

      player.pause();
      player.src = media.src;
      player.load();
      player.play().catch(() => {});

      if (frame) {
        frame.classList.toggle('is-portrait', media.orientation === 'portrait');
        frame.classList.toggle('is-landscape', media.orientation !== 'portrait');
      }

      renderVideoCaption(key);
    });
  });
}

/* ---------------- Facility Spotlight Tabs ---------------- */
function renderFacilityPreview(key, { animate = true } = {}) {
  const t = getDict();
  const data = t.facilities[key];
  const media = FACILITY_MEDIA[key];
  if (!data || !media) return;

  const previewImg = document.getElementById('facilityPreviewImg');
  const previewBadge = document.getElementById('facilityBadge');
  const previewTitle = document.getElementById('facilityTitle');
  const previewDesc = document.getElementById('facilityDesc');
  const previewSpecs = document.getElementById('facilitySpecs');
  const zoomBtn = document.getElementById('facilityZoomBtn');

  if (previewImg) {
    if (animate) {
      previewImg.style.opacity = '0.35';
      setTimeout(() => {
        previewImg.src = media.img;
        previewImg.alt = data.title;
        previewImg.style.opacity = '1';
      }, 150);
    } else {
      previewImg.src = media.img;
      previewImg.alt = data.title;
    }
  }

  if (previewBadge) previewBadge.textContent = data.badge;
  if (previewTitle) previewTitle.textContent = data.title;
  if (previewDesc) previewDesc.textContent = data.desc;
  if (previewSpecs) {
    previewSpecs.innerHTML = data.specs.map((spec) => `<li>${spec}</li>`).join('');
  }
  if (zoomBtn) {
    zoomBtn.setAttribute('data-index', String(media.galleryIndex));
  }
}

function initFacilityTabs() {
  const tabs = document.querySelectorAll('.facility-tab');
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-facility');
      if (!FACILITY_MEDIA[key]) return;
      activeFacilityKey = key;

      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      renderFacilityPreview(key, { animate: true });
    });
  });
}

/* ---------------- Fullscreen Lightbox ---------------- */
function renderLightboxSlide(index) {
  const imgEl = document.getElementById('lightboxImg');
  const mediaWrap = document.getElementById('lightboxMedia');
  const tagEl = document.getElementById('lightboxTag');
  const titleEl = document.getElementById('lightboxTitle');
  const descEl = document.getElementById('lightboxDesc');
  const counterEl = document.getElementById('lightboxCounter');
  if (!imgEl) return;

  const t = getDict();
  currentLightboxIndex = (index + GALLERY_MEDIA.length) % GALLERY_MEDIA.length;
  const src = GALLERY_MEDIA[currentLightboxIndex];
  const meta = t.gallery[currentLightboxIndex];
  const resolvedUrl = new URL(src, window.location.href).href;

  if (mediaWrap) mediaWrap.classList.add('is-loading');

  imgEl.onload = () => {
    if (mediaWrap) mediaWrap.classList.remove('is-loading');
  };
  imgEl.onerror = () => {
    if (!imgEl.dataset.retried) {
      imgEl.dataset.retried = '1';
      imgEl.src = `${resolvedUrl}?t=${Date.now()}`;
    } else if (mediaWrap) {
      mediaWrap.classList.remove('is-loading');
    }
  };

  delete imgEl.dataset.retried;
  imgEl.alt = meta.title;
  imgEl.src = resolvedUrl;
  if (imgEl.complete && imgEl.naturalWidth > 0 && mediaWrap) {
    mediaWrap.classList.remove('is-loading');
  }

  tagEl.textContent = meta.tag;
  titleEl.textContent = meta.title;
  descEl.textContent = meta.desc;
  counterEl.textContent = `${currentLightboxIndex + 1} / ${GALLERY_MEDIA.length}`;

  document.querySelectorAll('.lightbox__thumb-btn').forEach((btn, idx) => {
    btn.classList.toggle('is-active', idx === currentLightboxIndex);
  });
}

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lightboxBackdrop');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const thumbsContainer = document.getElementById('lightboxThumbs');

  if (!lightbox) return;

  if (thumbsContainer) {
    thumbsContainer.innerHTML = GALLERY_MEDIA.map(
      (src, idx) => `
        <button type="button" class="lightbox__thumb-btn" data-lb-index="${idx}" aria-label="Photo ${idx + 1}">
          <img src="${src}" alt="Villa Naira photo ${idx + 1}" />
        </button>
      `
    ).join('');

    thumbsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.lightbox__thumb-btn');
      if (!btn) return;
      renderLightboxSlide(Number(btn.getAttribute('data-lb-index')));
    });
  }

  function openLightbox(index) {
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    renderLightboxSlide(index);
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.lightbox-trigger');
    if (!trigger) return;
    const idx = Number(trigger.getAttribute('data-index') || 0);
    openLightbox(idx);
  });

  closeBtn?.addEventListener('click', closeLightbox);
  backdrop?.addEventListener('click', closeLightbox);
  prevBtn?.addEventListener('click', () => renderLightboxSlide(currentLightboxIndex - 1));
  nextBtn?.addEventListener('click', () => renderLightboxSlide(currentLightboxIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightboxSlide(currentLightboxIndex - 1);
    if (e.key === 'ArrowRight') renderLightboxSlide(currentLightboxIndex + 1);
  });
}

/* ---------------- Booking Estimator & WhatsApp Form ---------------- */
function calculateNights() {
  const checkinInput = document.getElementById('checkinDate');
  const checkoutInput = document.getElementById('checkoutDate');
  if (!checkinInput || !checkoutInput) return 2;
  const start = new Date(checkinInput.value);
  const end = new Date(checkoutInput.value);
  const diffMs = end - start;
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 1;
}

function updateStayDurationLabel() {
  const nightsLabel = document.getElementById('estimateNightsLabel');
  if (!nightsLabel) return;
  const nights = calculateNights();
  const t = getDict();
  const unit = nights === 1 ? t.nightSingular : t.nightPlural;
  nightsLabel.textContent = currentLang === 'ja' || currentLang === 'ko' || currentLang === 'zh'
    ? `${nights}${unit}`
    : `${nights} ${unit}`;
}

function renderBookingFeedback(state) {
  const t = getDict();
  const feedbackEl = document.getElementById('bookingFeedback');
  const summaryTextEl = document.getElementById('bookingSummaryText');
  const waLinkEl = document.getElementById('waDirectLink');
  const dbStatusEl = document.getElementById('bookingDbStatus');
  if (!feedbackEl || !summaryTextEl || !waLinkEl) return;

  if (dbStatusEl) {
    if (state.dbResult?.ok) {
      dbStatusEl.className = 'db-status db-status--ok';
      dbStatusEl.textContent = t.dbSaved.replace('{id}', state.dbResult.id);
    } else {
      dbStatusEl.className = 'db-status db-status--warn';
      dbStatusEl.textContent = t.dbFallback;
    }
    dbStatusEl.hidden = false;
  }

  const nightUnit = state.nights === 1 ? t.nightSingular : t.nightPlural;
  const nightsText = currentLang === 'ja' || currentLang === 'ko' || currentLang === 'zh'
    ? `${state.nights}${nightUnit}`
    : `${state.nights} ${nightUnit}`;

  const message = [
    t.waGreeting,
    `${t.waName} ${state.name}`,
    `${t.waCheckin} ${state.checkin}`,
    `${t.waCheckout} ${state.checkout} (${nightsText})`,
    `${t.waGuests} ${state.guests} ${t.waGuestsUnit}`,
    state.notes ? `${t.waNotes} ${state.notes}` : null,
    state.dbResult?.ok ? `${t.waRef} ${state.dbResult.id}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  summaryTextEl.textContent = message;
  waLinkEl.href = `https://wa.me/${VILLA_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  feedbackEl.hidden = false;
}

function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const checkinInput = document.getElementById('checkinDate');
  const checkoutInput = document.getElementById('checkoutDate');
  const feedbackEl = document.getElementById('bookingFeedback');
  const summaryTextEl = document.getElementById('bookingSummaryText');
  const copyBtn = document.getElementById('copySummaryBtn');
  const closeFeedbackBtn = document.getElementById('closeFeedbackBtn');

  if (!form || !checkinInput || !checkoutInput) return;

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const plusThree = new Date(today);
  plusThree.setDate(today.getDate() + 3);

  const formatInputDate = (date) => date.toISOString().split('T')[0];
  checkinInput.min = formatInputDate(today);
  checkinInput.value = formatInputDate(tomorrow);
  checkoutInput.min = formatInputDate(tomorrow);
  checkoutInput.value = formatInputDate(plusThree);

  checkinInput.addEventListener('change', () => {
    const start = new Date(checkinInput.value);
    const end = new Date(checkoutInput.value);
    if (end <= start) {
      const nextDay = new Date(start);
      nextDay.setDate(start.getDate() + 1);
      checkoutInput.value = formatInputDate(nextDay);
    }
    checkoutInput.min = checkinInput.value;
    updateStayDurationLabel();
  });

  checkoutInput.addEventListener('change', updateStayDurationLabel);
  updateStayDurationLabel();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const t = getDict();
    const name = document.getElementById('guestName').value.trim();
    const guests = document.getElementById('guestCount').value;
    const notes = document.getElementById('specialNotes').value.trim();
    const nights = calculateNights();
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn?.querySelector('span');

    if (name.length < 2) return;

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = '...';

    const dbResult = await saveReservationToFirestore({
      guestName: name,
      checkinDate: checkinInput.value,
      checkoutDate: checkoutInput.value,
      nights,
      guestCount: guests,
      notes,
    });

    if (submitBtn) submitBtn.disabled = false;
    if (submitLabel) submitLabel.textContent = getDict().btnSubmit;

    lastBookingState = {
      name,
      checkin: checkinInput.value,
      checkout: checkoutInput.value,
      nights,
      guests,
      notes,
      dbResult,
    };

    renderBookingFeedback(lastBookingState);
  });

  closeFeedbackBtn?.addEventListener('click', () => {
    feedbackEl.hidden = true;
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(summaryTextEl.textContent);
      copyBtn.textContent = getDict().btnCopied;
      setTimeout(() => {
        copyBtn.textContent = getDict().btnCopy;
      }, 2000);
    } catch {
      copyBtn.textContent = getDict().btnCopy;
    }
  });
}

/* ---------------- Published Guest Reviews from Firestore ---------------- */
async function initFirestoreReviews() {
  const container = document.getElementById('extraReviewsGrid');
  if (!container) return;

  const reviews = await fetchPublishedReviews();
  if (!reviews.length) return;

  container.innerHTML = '';
  reviews.forEach((rev) => {
    const card = document.createElement('article');
    card.className = 'review-card';

    const stars = document.createElement('div');
    stars.className = 'review-card__stars';
    const rating = Math.min(5, Math.max(1, parseInt(rev.rating, 10) || 5));
    stars.textContent = '★'.repeat(rating);

    const quote = document.createElement('p');
    quote.className = 'review-card__quote';
    quote.textContent = `“${String(rev.comment || rev.quote || '').trim()}”`;

    const author = document.createElement('div');
    author.className = 'review-card__author';
    const strong = document.createElement('strong');
    strong.textContent = String(rev.authorName || rev.name || 'Villa Naira Guest');
    const span = document.createElement('span');
    span.textContent = String(rev.stayLabel || 'Verified Guest');

    author.appendChild(strong);
    author.appendChild(span);
    card.appendChild(stars);
    card.appendChild(quote);
    card.appendChild(author);
    container.appendChild(card);
  });

  container.hidden = false;
}

/* ---------------- Scroll Reveal ---------------- */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}
