/* ==========================================================================
   VILLA NAIRA BALI — Interactive Experience Script
   ========================================================================== */

import {
  saveReservationToFirestore,
  fetchPublishedReviews,
} from './firebase-service.js';

const VILLA_CONFIG = {
  name: 'Villa Naira',
  whatsappNumber: '6281238355725', // 0812-3835-5725
  instagramUrl: 'https://www.instagram.com/villanaira_?igsh=MXZ4djYzY3NpOXdscg==',
};

const GALLERY_PHOTOS = [
  {
    src: 'assets/images/naira/pool-hero.jpg',
    tag: 'Kolam & Teras',
    title: 'Private Pool & Timber Deck',
    desc: 'Kolam renang jernih bertepi batu alam dengan anak tangga masuk, dek kayu gelap, kursi teras, dan halaman taman hijau.',
  },
  {
    src: 'assets/images/naira/living-kitchen-bar.jpg',
    tag: 'Living & Dapur',
    title: 'Living, Dining & Kitchen Bar',
    desc: 'Ruang keluarga terbuka dengan sofa L-shape, meja makan kayu, kulkas, kompor & kitchen bar di tepi kolam renang.',
  },
  {
    src: 'assets/images/naira/master-bedroom-front.jpg',
    tag: 'Kamar Tidur Utama',
    title: 'Master Bedroom King Suite',
    desc: 'Kamar tidur utama ber-AC dengan ranjang kayu King-size, lampu gantung rotan, cermin lengkung, dan lemari ukir.',
  },
  {
    src: 'assets/images/naira/living-dining-pavilion.jpg',
    tag: 'Living & Dapur',
    title: 'Open-Air Living & Dining Pavilion',
    desc: 'Paviliun terbuka beratap kayu dengan lampu anyaman rotan, kipas plafon, meja makan kayu, sofa, TV, dan area dapur.',
  },
  {
    src: 'assets/images/naira/twin-bedroom.jpg',
    tag: 'Kamar Tidur',
    title: 'Twin Bedroom Pool Access',
    desc: 'Kamar tidur dengan dua ranjang kayu nyaman, lampu dinding anyaman, dan pintu kaca geser langsung ke area kolam.',
  },
  {
    src: 'assets/images/naira/master-bedroom-angle.jpg',
    tag: 'Detail Kamar Utama',
    title: 'Master Suite Interior & Decor',
    desc: 'Tampilan sudut kamar utama dengan nakas kayu jati, hiasan dinding anyaman, cermin lantai, dan tangga handuk kayu.',
  },
  {
    src: 'assets/images/naira/bathroom-laundry.jpg',
    tag: 'Kamar Mandi & Laundry',
    title: 'Bathtub & Ukiran Batu Bali',
    desc: 'Kamar mandi estetik dengan freestanding oval bathtub, dinding relief khas Bali, dan akses ruang mesin cuci.',
  },
  {
    src: 'assets/images/naira/bathroom-skylight.jpg',
    tag: 'Kamar Mandi',
    title: 'Shower, Vanity & Skylight',
    desc: 'Kamar mandi shower lengkap dengan wastafel batu terrazzo, cermin bingkai kayu, water heater, dan atap skylight alami.',
  },
  {
    src: 'assets/images/naira/tropical-garden.jpg',
    tag: 'Halaman Luas',
    title: 'Taman Tropis & Stepping Stones',
    desc: 'Halaman rumput hijau yang luas dengan jalur batu pijakan, pohon kamboja, palem, dan bunga bougainvillea.',
  },
  {
    src: 'assets/images/naira/villa-exterior-lawn.jpg',
    tag: 'Eksterior Villa',
    title: 'Teras Santai & Taman Samping',
    desc: 'Tampak samping bangunan Villa Naira dengan aksen kisi kayu, teras kursi kayu, taman rapi, dan kolam renang.',
  },
];

const VIDEO_TOURS = {
  master: {
    src: 'assets/videos/master-bedroom-tour.mp4',
    badge: 'Video 01 • 0:29',
    title: 'Tur Kamar Tidur Utama (Master Bedroom)',
    desc: 'Suasana kamar tidur utama dengan rangka tempat tidur kayu, lampu gantung rotan, pencahayaan plafon hangat, cermin lengkung, dan lemari kayu ukir.',
    orientation: 'landscape',
  },
  entrance: {
    src: 'assets/videos/welcome-entrance.mp4',
    badge: 'Video 02 • 0:09',
    title: 'Pintu Masuk & Teras Utama Villa Naira',
    desc: 'Pandangan dari taman kamboja menuju pintu masuk kaca geser lebar dengan lampu dinding hangat dan teras utama villa.',
    orientation: 'landscape',
  },
  terrace: {
    src: 'assets/videos/terrace-pool-tour.mp4',
    badge: 'Video 03 • 0:29',
    title: 'Teras Santai & Tepi Kolam Renang',
    desc: 'Video vertikal teras outdoor dengan dua kursi santai kayu yang menghadap langsung ke kolam renang dan taman hijau.',
    orientation: 'portrait',
  },
  detail: {
    src: 'assets/videos/interior-detail.mp4',
    badge: 'Video 04 • 0:19',
    title: 'Detail Sudut Interior Estetik',
    desc: 'Menampilkan detail dekorasi hangat di dalam kamar berupa tangga handuk kayu, vas botani kering, dan kabinet kayu.',
    orientation: 'portrait',
  },
};

const FACILITIES_DATA = {
  pool: {
    badge: 'Fasilitas Utama',
    title: 'Private Pool & Sun Deck Kayu',
    desc: 'Kolam renang pribadi yang bersih dan menyegarkan di tengah halaman villa, lengkap dengan anak tangga masuk yang nyaman serta dek kayu gelap dan teras beratap dengan kursi santai.',
    img: 'assets/images/naira/pool-hero.jpg',
    galleryIndex: 0,
    specs: [
      'Kolam renang privat bertepi batu alam',
      'Dek kayu & kursi santai teras tepi kolam',
      'Terhubung langsung ke halaman rumput luas',
      'Akses mudah dari kamar tidur utama & twin',
    ],
  },
  living: {
    badge: 'Ruang Kebersamaan',
    title: 'Open-Air Living, Dining & Dapur',
    desc: 'Paviliun ruang keluarga dan ruang makan berkonsep terbuka yang sejuk, dilengkapi sofa L-shape, meja makan kayu, kulkas, bar dapur, televisi, serta kipas angin plafon.',
    img: 'assets/images/naira/living-kitchen-bar.jpg',
    galleryIndex: 1,
    specs: [
      'Sofa L-shape santai & meja makan kayu di ruang terbuka',
      'Kitchen bar lengkap dengan kompor, kulkas & peralatan dapur',
      'Lampu gantung anyaman rotan & kipas plafon',
      'Dilengkapi TV dinding & tirai bambu peneduh',
    ],
  },
  bedroom: {
    badge: 'Istirahat Nyaman',
    title: 'Kamar Tidur Akses Kolam',
    desc: 'Pilihan kamar Master King dan Twin Bed bernuansa kayu hangat dengan AC, pencahayaan plafon lembut, cermin lantai, lemari ukir, serta pintu kaca geser menghadap kolam.',
    img: 'assets/images/naira/master-bedroom-front.jpg',
    galleryIndex: 2,
    specs: [
      'Kamar Master King & Twin Bed ber-AC dengan linen bersih',
      'Pencahayaan plafon hangat & lampu gantung rotan',
      'Nakas kayu jati, cermin lengkung & lemari ukir',
      'Pintu kaca geser lebar langsung ke area kolam',
    ],
  },
  bath: {
    badge: 'Spa & Laundry',
    title: 'Bathtub Ukiran Bali & Mesin Cuci',
    desc: 'Dua kamar mandi bersih dan estetik: kamar mandi bathtub oval freestanding dengan ukiran batu Bali + mesin cuci, serta kamar mandi shower dengan skylight alami dan water heater.',
    img: 'assets/images/naira/bathroom-laundry.jpg',
    galleryIndex: 6,
    specs: [
      'Bathtub oval freestanding & dinding relief khas Bali',
      'Kamar mandi shower terpisah dengan water heater & skylight',
      'Wastafel batu terrazzo & cermin bingkai kayu',
      'Area laundry dengan mesin cuci front-loading',
    ],
  },
};

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHeroSwitcher();
  initGalleryFilters();
  initVideoPlaylist();
  initFacilityTabs();
  initLightbox();
  initBookingForm();
  initFirestoreReviews();
  initScrollReveal();

  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});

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
function initVideoPlaylist() {
  const items = document.querySelectorAll('.video-item');
  const player = document.getElementById('villaVideoPlayer');
  const frame = document.getElementById('videoFrame');
  const badgeEl = document.getElementById('videoActiveBadge');
  const titleEl = document.getElementById('videoActiveTitle');
  const descEl = document.getElementById('videoActiveDesc');

  if (!items.length || !player) return;

  items.forEach((item) => {
    item.addEventListener('click', () => {
      const key = item.getAttribute('data-video-key');
      const data = VIDEO_TOURS[key];
      if (!data) return;

      items.forEach((btn) => {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-selected', 'false');
      });
      item.classList.add('is-active');
      item.setAttribute('aria-selected', 'true');

      player.pause();
      player.src = data.src;
      player.load();
      player.play().catch(() => {});

      if (frame) {
        frame.classList.toggle('is-portrait', data.orientation === 'portrait');
        frame.classList.toggle('is-landscape', data.orientation !== 'portrait');
      }
      if (badgeEl) badgeEl.textContent = data.badge;
      if (titleEl) titleEl.textContent = data.title;
      if (descEl) descEl.textContent = data.desc;
    });
  });
}

/* ---------------- Facility Spotlight Tabs ---------------- */
function initFacilityTabs() {
  const tabs = document.querySelectorAll('.facility-tab');
  const previewImg = document.getElementById('facilityPreviewImg');
  const previewBadge = document.getElementById('facilityBadge');
  const previewTitle = document.getElementById('facilityTitle');
  const previewDesc = document.getElementById('facilityDesc');
  const previewSpecs = document.getElementById('facilitySpecs');
  const zoomBtn = document.getElementById('facilityZoomBtn');

  if (!tabs.length || !previewImg) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-facility');
      const data = FACILITIES_DATA[key];
      if (!data) return;

      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      previewImg.style.opacity = '0.35';
      setTimeout(() => {
        previewImg.src = data.img;
        previewImg.alt = data.title;
        previewImg.style.opacity = '1';
      }, 150);

      previewBadge.textContent = data.badge;
      previewTitle.textContent = data.title;
      previewDesc.textContent = data.desc;
      previewSpecs.innerHTML = data.specs.map((spec) => `<li>${spec}</li>`).join('');
      if (zoomBtn) {
        zoomBtn.setAttribute('data-index', String(data.galleryIndex));
      }
    });
  });
}

/* ---------------- Fullscreen Lightbox ---------------- */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lightboxBackdrop');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const imgEl = document.getElementById('lightboxImg');
  const mediaWrap = document.getElementById('lightboxMedia');
  const tagEl = document.getElementById('lightboxTag');
  const titleEl = document.getElementById('lightboxTitle');
  const descEl = document.getElementById('lightboxDesc');
  const counterEl = document.getElementById('lightboxCounter');
  const thumbsContainer = document.getElementById('lightboxThumbs');

  if (!lightbox || !imgEl) return;

  let currentIndex = 0;

  if (thumbsContainer) {
    thumbsContainer.innerHTML = GALLERY_PHOTOS.map(
      (photo, idx) => `
        <button type="button" class="lightbox__thumb-btn" data-lb-index="${idx}" aria-label="Pilih foto ${photo.title}">
          <img src="${photo.src}" alt="${photo.title}" />
        </button>
      `
    ).join('');

    thumbsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.lightbox__thumb-btn');
      if (!btn) return;
      renderSlide(Number(btn.getAttribute('data-lb-index')));
    });
  }

  function renderSlide(index) {
    currentIndex = (index + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    const item = GALLERY_PHOTOS[currentIndex];
    const resolvedUrl = new URL(item.src, window.location.href).href;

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
    imgEl.alt = item.title;
    imgEl.src = resolvedUrl;
    if (imgEl.complete && imgEl.naturalWidth > 0 && mediaWrap) {
      mediaWrap.classList.remove('is-loading');
    }

    tagEl.textContent = item.tag;
    titleEl.textContent = item.title;
    descEl.textContent = item.desc;
    counterEl.textContent = `${currentIndex + 1} / ${GALLERY_PHOTOS.length}`;

    document.querySelectorAll('.lightbox__thumb-btn').forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === currentIndex);
    });
  }

  function openLightbox(index) {
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    renderSlide(index);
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
  prevBtn?.addEventListener('click', () => renderSlide(currentIndex - 1));
  nextBtn?.addEventListener('click', () => renderSlide(currentIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });
}

/* ---------------- Booking Estimator & WhatsApp Form ---------------- */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const checkinInput = document.getElementById('checkinDate');
  const checkoutInput = document.getElementById('checkoutDate');
  const nightsLabel = document.getElementById('estimateNightsLabel');
  const feedbackEl = document.getElementById('bookingFeedback');
  const summaryTextEl = document.getElementById('bookingSummaryText');
  const waLinkEl = document.getElementById('waDirectLink');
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

  const calculateNights = () => {
    const start = new Date(checkinInput.value);
    const end = new Date(checkoutInput.value);
    const diffMs = end - start;
    const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights : 1;
  };

  const updateEstimate = () => {
    const nights = calculateNights();
    nightsLabel.textContent = `${nights} Malam`;
  };

  checkinInput.addEventListener('change', () => {
    const start = new Date(checkinInput.value);
    const end = new Date(checkoutInput.value);
    if (end <= start) {
      const nextDay = new Date(start);
      nextDay.setDate(start.getDate() + 1);
      checkoutInput.value = formatInputDate(nextDay);
    }
    checkoutInput.min = checkinInput.value;
    updateEstimate();
  });

  checkoutInput.addEventListener('change', updateEstimate);
  updateEstimate();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('guestName').value.trim();
    const guests = document.getElementById('guestCount').value;
    const notes = document.getElementById('specialNotes').value.trim();
    const nights = calculateNights();
    const submitBtn = form.querySelector('button[type="submit"]');
    const dbStatusEl = document.getElementById('bookingDbStatus');

    if (name.length < 2) {
      alert('Mohon isi nama lengkap minimal 2 karakter.');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.querySelector('span').textContent = 'Menyimpan ke Database...';
    }

    const dbResult = await saveReservationToFirestore({
      guestName: name,
      checkinDate: checkinInput.value,
      checkoutDate: checkoutInput.value,
      nights,
      guestCount: guests,
      notes,
    });

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = 'Cek Harga & Ketersediaan via WhatsApp';
    }

    if (dbStatusEl) {
      if (dbResult.ok) {
        dbStatusEl.className = 'db-status db-status--ok';
        dbStatusEl.textContent = `✓ Tersimpan di database Firebase (ID: ${dbResult.id})`;
      } else {
        dbStatusEl.className = 'db-status db-status--warn';
        dbStatusEl.textContent = 'Pesan siap dikirim langsung via WhatsApp.';
      }
      dbStatusEl.hidden = false;
    }

    const message = [
      `Halo ${VILLA_CONFIG.name} Bali, saya ingin menanyakan ketersediaan & tarif menginap:`,
      `• Nama: ${name}`,
      `• Check-in: ${checkinInput.value}`,
      `• Check-out: ${checkoutInput.value} (${nights} malam)`,
      `• Jumlah Tamu: ${guests} orang`,
      notes ? `• Catatan: ${notes}` : null,
      dbResult.ok ? `• Kode Referensi: ${dbResult.id}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = `https://wa.me/${VILLA_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    summaryTextEl.textContent = message;
    waLinkEl.href = waUrl;
    feedbackEl.hidden = false;
  });

  closeFeedbackBtn?.addEventListener('click', () => {
    feedbackEl.hidden = true;
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(summaryTextEl.textContent);
      copyBtn.textContent = 'Tersalin!';
      setTimeout(() => {
        copyBtn.textContent = 'Salin Teks';
      }, 2000);
    } catch {
      copyBtn.textContent = 'Silakan salin manual';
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
    strong.textContent = String(rev.authorName || rev.name || 'Tamu Villa Naira');
    const span = document.createElement('span');
    span.textContent = String(rev.stayLabel || 'Tamu Terverifikasi');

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
