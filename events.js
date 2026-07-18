/* ============================================================
   Crossroads International Society — events.html
   Loads event data from data/events.json (fetch) and renders
   cards, category filters, time filters (Upcoming/Past/All),
   sorting, countdown, search and RSVP stamps dynamically so the
   page has no hardcoded event content.
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  var grid = document.getElementById('events-list');
  if (!grid) return; // not on the events page

  var filterBar = document.getElementById('event-filters');
  var timeFilterBar = document.getElementById('event-time-filters');
  var sortSelect = document.getElementById('event-sort');
  var countdownEl = document.querySelector('[data-countdown]');
  var countdownCaption = document.getElementById('countdown-caption');
  var searchInput = document.getElementById('event-search');
  var searchEmpty = document.querySelector('.search-empty');
  var statusEl = document.getElementById('events-status');

  var allEvents = [];
  var state = { category: 'all', time: 'all', sort: 'soonest', query: '' };

  fetch('events.json')
    .then(function (res) {
      if (!res.ok) throw new Error('Network response was not ok (' + res.status + ')');
      return res.json();
    })
    .then(function (events) {
      allEvents = events;
      buildCategoryFilters(events);
      wireTimeFilters();
      wireSort();
      wireSearch();
      applyState();
      startCountdown(events);
      if (statusEl) statusEl.textContent = '';
    })
    .catch(function (err) {
      console.error('Could not load events.json:', err);
      if (statusEl) {
        statusEl.textContent = 'Sorry — the event list couldn\u2019t be loaded right now. Please refresh or try again shortly.';
        statusEl.classList.add('show');
      }
    });

  /* ---------- Central render: applies category + time + search + sort ---------- */
  function applyState() {
    var now = Date.now();
    var filtered = allEvents.filter(function (ev) {
      var evTime = new Date(ev.datetime).getTime();
      var isPast = evTime < now;
      var matchesCategory = (state.category === 'all' || ev.category === state.category);
      var matchesTime = (state.time === 'all') || (state.time === 'upcoming' && !isPast) || (state.time === 'past' && isPast);
      var haystack = (ev.title + ' ' + ev.description + ' ' + ev.category + ' ' + ev.location).toLowerCase();
      var matchesSearch = (state.query === '' || haystack.indexOf(state.query) !== -1);
      return matchesCategory && matchesTime && matchesSearch;
    });

    filtered.sort(function (a, b) {
      if (state.sort === 'latest') return new Date(b.datetime) - new Date(a.datetime);
      if (state.sort === 'az') return a.title.localeCompare(b.title);
      return new Date(a.datetime) - new Date(b.datetime); // soonest
    });

    renderCards(filtered, now);
    wireRSVP();
    revealCards();
    if (searchEmpty) searchEmpty.classList.toggle('show', filtered.length === 0);
  }

  /* ---------- Render event cards from JSON ---------- */
  function renderCards(events, now) {
    if (!events.length) { grid.innerHTML = ''; return; }
    grid.innerHTML = events.map(function (ev) {
      var isPast = new Date(ev.datetime).getTime() < now;
      var detail = ev.detailLink
        ? '<a href="' + ev.detailLink + '">Full details &rarr;</a>'
        : '';
      return (
        '<div class="card' + (isPast ? ' is-past' : '') + '" data-category="' + ev.category + '">' +
          '<span class="event-status ' + (isPast ? 'past' : 'upcoming') + '">' + (isPast ? 'Past' : 'Upcoming') + '</span>' +
          '<span class="tag">' + ev.dateLabel + ' \u00b7 ' + ev.timeLabel + ' \u00b7 ' + ev.location + '</span>' +
          '<h3>' + ev.title + '</h3>' +
          '<p>' + ev.description + '</p>' +
          detail +
          '<div style="display:flex; align-items:center; gap:18px; margin-top:10px;">' +
            '<div class="stamp-slot" id="rsvp-' + ev.id + '">Not stamped yet</div>' +
            '<button class="btn btn-outline" data-rsvp-btn="rsvp-' + ev.id + '"' + (isPast ? ' disabled' : '') + '>' + (isPast ? 'Event ended' : 'RSVP') + '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  /* ---------- Build category filter buttons from the data itself ---------- */
  function buildCategoryFilters(events) {
    if (!filterBar) return;
    var categories = [];
    events.forEach(function (ev) {
      if (categories.indexOf(ev.category) === -1) categories.push(ev.category);
    });

    var buttonsHtml = '<span class="filter-label">Category:</span>' +
      '<button class="filter-btn active" data-filter="all">All</button>' +
      categories.map(function (c) {
        return '<button class="filter-btn" data-filter="' + c + '">' + c + '</button>';
      }).join('');
    filterBar.innerHTML = buttonsHtml;

    var buttons = filterBar.querySelectorAll('.filter-btn');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        state.category = btn.getAttribute('data-filter');
        applyState();
      });
    });
  }

  /* ---------- Upcoming / Past / All time filter ---------- */
  function wireTimeFilters() {
    if (!timeFilterBar) return;
    var buttons = timeFilterBar.querySelectorAll('[data-time-filter]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        state.time = btn.getAttribute('data-time-filter');
        applyState();
      });
    });
  }

  /* ---------- Dynamic sorting ---------- */
  function wireSort() {
    if (!sortSelect) return;
    sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value;
      applyState();
    });
  }

  /* ---------- Search (re-applies on top of active filters) ---------- */
  function wireSearch() {
    if (!searchInput) return;
    searchInput.addEventListener('input', function () {
      state.query = searchInput.value.trim().toLowerCase();
      applyState();
    });
  }

  /* ---------- Countdown to the next upcoming event ---------- */
  function startCountdown(events) {
    if (!countdownEl) return;
    var now = Date.now();
    var sorted = events.slice().sort(function (a, b) { return new Date(a.datetime) - new Date(b.datetime); });
    var next = sorted.find(function (ev) { return new Date(ev.datetime).getTime() > now; }) || sorted[sorted.length - 1];
    if (!next) return;

    if (countdownCaption) {
      countdownCaption.textContent = next.title + ' \u00b7 ' + next.dateLabel + ' \u00b7 ' + next.location;
    }
    var target = new Date(next.datetime).getTime();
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

  /* ---------- RSVP "passport stamp" ---------- */
  function wireRSVP() {
    grid.querySelectorAll('[data-rsvp-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.hasAttribute('disabled')) return;
        var slot = document.getElementById(btn.getAttribute('data-rsvp-btn'));
        if (!slot || slot.classList.contains('stamped')) return;
        slot.classList.add('stamped');
        slot.innerHTML = '<span class="big">Stamped!</span>You\'re on the list';
        btn.textContent = 'You\'re going \u2713';
        btn.setAttribute('disabled', 'true');
      });
    });
  }

  /* ---------- Scroll-reveal + entrance animation for dynamically added cards ---------- */
  function revealCards() {
    var cards = grid.querySelectorAll('.card');
    cards.forEach(function (el) { el.classList.add('reveal'); });
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      cards.forEach(function (el) { obs.observe(el); });
    } else {
      cards.forEach(function (el) { el.classList.add('in-view'); });
    }
  }

});
