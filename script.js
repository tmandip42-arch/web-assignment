/* ============================================================
   Crossroads International Society — shared interactivity
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Mobile nav toggle (animated hamburger <-> close icon) ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var isOpen = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.classList.toggle('nav-open', isOpen);
    });
    /* Close the mobile menu automatically once a link is tapped */
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
      });
    });
    /* Close on outside click / Escape for a smoother feel */
    document.addEventListener('click', function (e) {
      if (!links.classList.contains('open')) return;
      if (links.contains(e.target) || toggle.contains(e.target)) return;
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
        toggle.focus();
      }
    });
  }

  /* ---------- Mark current page in nav ---------- */
  var here = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    if (a.getAttribute('href') === here) a.classList.add('active');
  });

  /* ---------- RSVP "passport stamp" interaction (events.html) ---------- */
  document.querySelectorAll('[data-rsvp-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-rsvp-btn');
      var slot = document.getElementById(targetId);
      if (!slot) return;
      if (slot.classList.contains('stamped')) return;
      slot.classList.add('stamped');
      slot.innerHTML = '<span class="big">Stamped!</span>You\'re on the list';
      btn.textContent = 'You\'re going ✓';
      btn.setAttribute('disabled', 'true');
    });
  });

  /* ---------- Gallery / cultures filter (supports multiple filter bars
     per page — e.g. filter by category AND by country — via a
     data-filter-attr attribute on the .filter-bar; defaults to "category") ---------- */
  document.querySelectorAll('.filter-bar').forEach(function (bar) {
    var attr = bar.getAttribute('data-filter-attr') || 'category';
    var filterButtons = bar.querySelectorAll('.filter-btn');
    var items = document.querySelectorAll('[data-' + attr + ']');
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterButtons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var val = btn.getAttribute('data-filter');
        items.forEach(function (item) {
          var show = (val === 'all' || item.getAttribute('data-' + attr) === val);
          item.style.display = show ? '' : 'none';
        });
      });
    });
  });

  /* ---------- Countdown timer (static fallback; events.html now drives
     its own countdown dynamically in js/events.js once data loads) ---------- */
  var countdownEl = document.querySelector('[data-countdown]');
  var countdownAttr = countdownEl ? countdownEl.getAttribute('data-countdown') : null;
  if (countdownEl && countdownAttr && !isNaN(new Date(countdownAttr).getTime())) {
    var target = new Date(countdownAttr).getTime();
    var tick = function () {
      var diff = target - Date.now();
      if (diff <= 0) {
        countdownEl.textContent = 'Happening now!';
        return;
      }
      var d = Math.floor(diff / 86400000);
      var h = Math.floor((diff % 86400000) / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var s = Math.floor((diff % 60000) / 1000);
      countdownEl.textContent = d + 'd ' + h + 'h ' + m + 'm ' + s + 's';
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Testimonial slider (testimonials.html) ---------- */
  var slider = document.querySelector('[data-slider]');
  if (slider) {
    var slides = slider.querySelectorAll('.slide');
    var idx = 0;
    var show = function (i) {
      slides.forEach(function (s, n) { s.style.display = (n === i) ? 'block' : 'none'; });
    };
    show(idx);
    var prev = document.querySelector('[data-slider-prev]');
    var next = document.querySelector('[data-slider-next]');
    if (next) next.addEventListener('click', function () { idx = (idx + 1) % slides.length; show(idx); });
    if (prev) prev.addEventListener('click', function () { idx = (idx - 1 + slides.length) % slides.length; show(idx); });
    setInterval(function () { idx = (idx + 1) % slides.length; show(idx); }, 6000);
  }

  /* ---------- Contact / membership form validation ---------- */
  document.querySelectorAll('form[data-validate]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      form.querySelectorAll('input,textarea,select').forEach(function (field) {
        field.classList.add('touched');
        if (!field.checkValidity()) {
          valid = false;
          var err = form.querySelector('.field-error[data-for="' + field.name + '"]');
          if (err) err.classList.add('show');
        } else {
          var err2 = form.querySelector('.field-error[data-for="' + field.name + '"]');
          if (err2) err2.classList.remove('show');
        }
      });
      var status = form.querySelector('.form-status');
      if (valid) {
        form.reset();
        form.querySelectorAll('.touched').forEach(function (f) { f.classList.remove('touched'); });
        if (status) {
          status.textContent = 'Thanks — we\'ve received your message and will reply within two working days.';
          status.classList.add('show', 'ok');
        }
      } else if (status) {
        status.textContent = 'Please check the highlighted fields and try again.';
        status.classList.add('show');
        status.classList.remove('ok');
      }
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var a = q.nextElementSibling;
      var open = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', open ? 'false' : 'true');
      a.style.maxHeight = open ? null : a.scrollHeight + 'px';
    });
  });

  /* ============================================================
     ADDED FEATURES
     ============================================================ */

  /* ---------- Dark / light mode toggle (available on every page) ---------- */
  (function () {
    var STORAGE_KEY = 'crossroads-theme';
    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'theme-toggle';
    toggleBtn.setAttribute('aria-label', 'Toggle dark mode');

    var syncIcon = function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      toggleBtn.textContent = isDark ? '☀️' : '🌙';
      toggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    };
    syncIcon();

    toggleBtn.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        try { localStorage.setItem(STORAGE_KEY, 'light'); } catch (e) {}
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        try { localStorage.setItem(STORAGE_KEY, 'dark'); } catch (e) {}
      }
      syncIcon();
    });

    document.body.appendChild(toggleBtn);
  })();

  /* ---------- Page loader ---------- */
  var pageLoader = document.querySelector('.page-loader');
  if (pageLoader) {
    var hideLoader = function () {
      setTimeout(function () { pageLoader.classList.add('hide'); }, 250);
    };
    if (document.readyState === 'complete') {
      hideLoader();
    } else {
      window.addEventListener('load', hideLoader);
    }
  }

  /* ---------- Scroll-reveal animation ---------- */
  var revealTargets = document.querySelectorAll('.card, .section-head, .stats-strip .stat, .world-map, .map-info');
  revealTargets.forEach(function (el) { el.classList.add('reveal'); });
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Search bar (filters nearby cards by keyword) ---------- */
  document.querySelectorAll('[data-search-input]').forEach(function (input) {
    var targetSelector = input.getAttribute('data-search-input');
    var items = document.querySelectorAll(targetSelector);
    var searchScope = input.closest('.container') || input.parentElement;
    var emptyMsg = searchScope ? searchScope.querySelector('.search-empty') : null;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      var anyVisible = false;
      items.forEach(function (item) {
        var match = q === '' || item.textContent.toLowerCase().indexOf(q) !== -1;
        item.style.display = match ? '' : 'none';
        if (match) anyVisible = true;
      });
      if (emptyMsg) emptyMsg.classList.toggle('show', !anyVisible);
    });
  });

  /* ---------- Interactive cultural map (cultures.html) ---------- */
  var mapInfo = document.getElementById('map-info');
  var mapData = {
    india: { flag: '🇮🇳', name: 'India (Kerala)', text: 'Onam, Malayalam film nights, and a sadhya feast recipe passed down four committees.', link: 'culture-india.html' },
    korea: { flag: '🇰🇷', name: 'South Korea', text: 'Chuseok, campus K-pop covers, and where to find real kimchi in town.', link: 'culture-korea.html' },
    nigeria: { flag: '🇳🇬', name: 'Nigeria', text: 'Afrobeats socials, jollof rice debates, and the story behind our loudest showcase yet.', link: 'culture-nigeria.html' },
    nepal: { flag: '🇳🇵', name: 'Nepal', text: 'Dashain, Tihar, monthly momo night, and a trekking club meetup that grew a life of its own.', link: 'culture-nepal.html' },
    indonesia: { flag: '🇮🇩', name: 'Indonesia', text: 'Batik workshops and a gamelan demo from our Jakarta members.', link: null },
    kenya: { flag: '🇰🇪', name: 'Kenya', text: 'Safari storytelling night and Swahili phrase-of-the-week.', link: null },
    mexico: { flag: '🇲🇽', name: 'Mexico', text: 'Día de los Muertos altar-building workshop notes.', link: null },
    brazil: { flag: '🇧🇷', name: 'Brazil', text: 'Carnival drumming workshop recap from our São Paulo crew.', link: null }
  };
  if (mapInfo) {
    document.querySelectorAll('.map-pin').forEach(function (pin) {
      pin.addEventListener('click', function () {
        document.querySelectorAll('.map-pin').forEach(function (p) { p.classList.remove('active'); });
        pin.classList.add('active');
        var key = pin.getAttribute('data-country');
        var d = mapData[key];
        if (!d) return;
        mapInfo.innerHTML =
          '<span class="eyebrow">' + d.flag + ' ' + d.name + '</span>' +
          '<p style="margin:0;">' + d.text + '</p>' +
          (d.link ? '<a href="' + d.link + '">Open full profile →</a>' : '');
      });
    });
  }

  /* ---------- Lightbox gallery ---------- */
  (function () {
    var galleryItems = document.querySelectorAll('.gallery-item:not(a)');
    if (!galleryItems.length) return;

    var overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.innerHTML =
      '<button class="lightbox-close" aria-label="Close">&times;</button>' +
      '<div class="lightbox-box" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(overlay);
    var box = overlay.querySelector('.lightbox-box');

    var closeLightbox = function () { overlay.classList.remove('show'); };
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeLightbox(); });
    overlay.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });

    galleryItems.forEach(function (item) {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      var caption = item.getAttribute('data-caption') || item.textContent.trim();
      var imgSrc = item.getAttribute('data-img');
      var open = function () {
        if (imgSrc) {
          box.className = 'lightbox-box has-image';
          box.innerHTML = '<img src="' + imgSrc + '" alt="' + caption.replace(/"/g, '&quot;') + '">' +
            '<div class="lightbox-caption">' + caption + '</div>';
        } else {
          box.className = 'lightbox-box text-only';
          box.style.background = item.style.background || 'var(--bg-card)';
          box.style.color = item.style.color || 'var(--text)';
          box.textContent = caption;
        }
        overlay.classList.add('show');
      };
      item.addEventListener('click', open);
      item.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  })();

  /* ---------- Progress / stats counter ---------- */
  var statNums = document.querySelectorAll('.stat-num[data-count-to]');
  if (statNums.length && 'IntersectionObserver' in window) {
    var animateCount = function (el) {
      var target = parseInt(el.getAttribute('data-count-to'), 10) || 0;
      var suffix = el.getAttribute('data-count-suffix') || '';
      var duration = 1400;
      var start = null;
      var step = function (ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        el.textContent = Math.floor(progress * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      };
      requestAnimationFrame(step);
    };
    var statObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    statNums.forEach(function (el) { statObserver.observe(el); });
  }

  /* ---------- Newsletter signup ---------- */
  document.querySelectorAll('[data-newsletter-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      var status = form.querySelector('.newsletter-status');
      var validEmail = input && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      if (!status) return;
      if (validEmail) {
        status.textContent = 'Thanks — check your inbox to confirm your subscription.';
        status.className = 'newsletter-status show ok';
        form.reset();
      } else {
        status.textContent = 'Please enter a valid email address.';
        status.className = 'newsletter-status show err';
      }
    });
  });

  /* ---------- Smooth scroll for in-page anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    var hash = a.getAttribute('href');
    if (!hash || hash === '#') return;
    a.addEventListener('click', function (e) {
      var target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* ---------- Back-to-top button ---------- */
  (function () {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.textContent = '↑';
    document.body.appendChild(btn);

    var toggleVisibility = function () {
      btn.classList.toggle('show', window.scrollY > 480);
    };
    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();

  /* ---------- Smooth multi-page transitions ----------
     Fades the current page out before following an internal link, and
     restores scroll-to-top on arrival, so navigation feels continuous
     instead of a harsh full reload. Falls back silently for external
     links, downloads, new tabs, and modified clicks. */
  (function () {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href]');
      if (!link) return;
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.target && link.target !== '' && link.target !== '_self') return;
      if (link.hasAttribute('download')) return;

      var href = link.getAttribute('href');
      if (!href || href.indexOf('#') === 0 || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return;

      var url;
      try { url = new URL(href, window.location.href); } catch (err) { return; }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return; // same page

      e.preventDefault();
      document.body.classList.add('is-leaving');
      setTimeout(function () { window.location.href = url.href; }, 200);
    });

    /* If the page is restored from the back/forward cache, make sure it's visible again */
    window.addEventListener('pageshow', function (e) {
      document.body.classList.remove('is-leaving');
      var loader = document.querySelector('.page-loader');
      if (e.persisted && loader) loader.classList.add('hide');
    });
  })();

  /* ---------- Lazy-load gallery background images ---------- */
  (function () {
    var lazyItems = document.querySelectorAll('.gallery-item[style*="background-image"]');
    if (!lazyItems.length || !('IntersectionObserver' in window)) return;
    lazyItems.forEach(function (item) {
      var bg = item.style.backgroundImage;
      if (!bg) return;
      item.setAttribute('data-bg', bg);
      item.style.backgroundImage = 'none';
    });
    var lazyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.style.backgroundImage = el.getAttribute('data-bg');
        el.classList.add('bg-loaded');
        lazyObserver.unobserve(el);
      });
    }, { rootMargin: '200px 0px' });
    lazyItems.forEach(function (item) { lazyObserver.observe(item); });
  })();

});
