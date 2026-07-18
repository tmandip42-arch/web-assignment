/* ============================================================
   Crossroads International Society — blog.html
   Loads posts from data/posts.json (fetch) and renders cards
   dynamically, with category filtering, search, and an animated
   inline "Read more" toggle for posts that don't link out to a
   dedicated article page.
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  var grid = document.getElementById('posts-list');
  if (!grid) return; // not on the blog page

  var filterBar = document.getElementById('post-filters');
  var searchInput = document.getElementById('post-search');
  var searchEmpty = document.querySelector('.search-empty');
  var statusEl = document.getElementById('posts-status');

  var allPosts = [];
  var state = { category: 'all', query: '' };

  fetch('posts.json')
    .then(function (res) {
      if (!res.ok) throw new Error('Network response was not ok (' + res.status + ')');
      return res.json();
    })
    .then(function (posts) {
      allPosts = posts.slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
      buildFilters(allPosts);
      wireSearch();
      applyState();
      if (statusEl) statusEl.textContent = '';
    })
    .catch(function (err) {
      console.error('Could not load posts.json:', err);
      if (statusEl) {
        statusEl.textContent = 'Sorry — posts couldn\u2019t be loaded right now. Please refresh or try again shortly.';
        statusEl.classList.add('show');
      }
    });

  function applyState() {
    var filtered = allPosts.filter(function (p) {
      var matchesCategory = (state.category === 'all' || p.category === state.category);
      var haystack = (p.title + ' ' + p.excerpt + ' ' + (p.content || '') + ' ' + (p.category || '')).toLowerCase();
      var matchesSearch = (state.query === '' || haystack.indexOf(state.query) !== -1);
      return matchesCategory && matchesSearch;
    });
    render(filtered);
    wireReadMore();
    reveal();
    if (searchEmpty) searchEmpty.classList.toggle('show', filtered.length === 0);
  }

  function render(posts) {
    if (!posts.length) { grid.innerHTML = ''; return; }
    grid.innerHTML = posts.map(function (p, i) {
      var categoryTag = p.category ? '<span class="tag">' + p.dateLabel + ' \u00b7 ' + p.category + '</span>' : '<span class="tag">' + p.dateLabel + '</span>';
      var body = '<p class="blog-excerpt">' + p.excerpt + '</p>';

      if (p.link) {
        /* Full standalone article exists — the whole card is a link */
        return (
          '<a class="card" href="' + p.link + '" style="text-decoration:none; color:inherit;">' +
            categoryTag + '<h3>' + p.title + '</h3>' + body +
            '<span class="read-more">Read more &rarr;</span>' +
          '</a>'
        );
      }

      /* No standalone page — expand inline instead, with an animated toggle */
      var moreId = 'blog-more-' + i;
      return (
        '<div class="card">' +
          categoryTag + '<h3>' + p.title + '</h3>' + body +
          '<div class="blog-more" id="' + moreId + '"><p>' + (p.content || p.excerpt) + '</p></div>' +
          '<button class="read-more-btn" data-toggle-more="' + moreId + '" aria-expanded="false" aria-controls="' + moreId + '">Read more <span class="chevron">&darr;</span></button>' +
        '</div>'
      );
    }).join('');
  }

  /* ---------- Category filter buttons, built from the data itself ---------- */
  function buildFilters(posts) {
    if (!filterBar) return;
    var categories = [];
    posts.forEach(function (p) {
      if (p.category && categories.indexOf(p.category) === -1) categories.push(p.category);
    });
    filterBar.innerHTML = '<span class="filter-label">Category:</span>' +
      '<button class="filter-btn active" data-filter="all">All</button>' +
      categories.map(function (c) { return '<button class="filter-btn" data-filter="' + c + '">' + c + '</button>'; }).join('');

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

  /* ---------- Live search ---------- */
  function wireSearch() {
    if (!searchInput) return;
    searchInput.addEventListener('input', function () {
      state.query = searchInput.value.trim().toLowerCase();
      applyState();
    });
  }

  /* ---------- Animated inline "Read more" toggle ---------- */
  function wireReadMore() {
    grid.querySelectorAll('[data-toggle-more]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = document.getElementById(btn.getAttribute('data-toggle-more'));
        if (!panel) return;
        var open = panel.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.innerHTML = open
          ? 'Show less <span class="chevron">&darr;</span>'
          : 'Read more <span class="chevron">&darr;</span>';
      });
    });
  }

  function reveal() {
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
