/* ==========================================================================
   Flamingo Paper Packs — shared front-end behaviour
   Modules: mobile nav, sticky header, logo/image fallback,
            catalog search, FAQ accordion, contact form UX
   ========================================================================== */

(function () {
  'use strict';

  /* ---- Mobile navigation -------------------------------------------- */
  function initNav() {
    var toggle = document.getElementById('menuToggle');
    var menu = document.getElementById('navMenu');
    if (!toggle || !menu) return;

    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'navMenu');
    toggle.setAttribute('aria-label', 'Toggle menu');

    toggle.addEventListener('click', function () {
      var isOpen = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    menu.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---- Sticky header shadow on scroll --------------------------------- */
  function initHeaderScroll() {
    var header = document.querySelector('.header');
    if (!header) return;

    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- Logo: fall back to the text wordmark if no image exists yet --- */
  function initLogoFallback() {
    document.querySelectorAll('.logo').forEach(function (logo) {
      var img = logo.querySelector('.logo-img');
      var fallback = logo.querySelector('.logo-fallback-text');
      if (!img || !fallback) return;

      img.addEventListener('error', function () {
        img.style.display = 'none';
        fallback.style.display = 'inline-flex';
      });
    });
  }

  function initProductMediaSlider() {
    document.querySelectorAll('.product-img-holder').forEach(function (holder) {
      var images = Array.prototype.slice.call(holder.querySelectorAll('img'));
      if (!images.length) return;
      if (images.length === 1) {
        images.push(images[0].cloneNode(true));
      }

      var track = document.createElement('div');
      track.className = 'product-media-track';
      track.style.touchAction = 'pan-y';
      track.style.willChange = 'transform';

      images.forEach(function (img) {
        var slide = document.createElement('div');
        slide.className = 'product-slide';
        slide.appendChild(img);
        track.appendChild(slide);
      });

      holder.innerHTML = '';
      holder.appendChild(track);

      if (images.length < 2) return;

      var activeIndex = 0;
      var nav = document.createElement('div');
      nav.className = 'product-media-nav';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'product-media-btn';
      prevBtn.setAttribute('aria-label', 'View previous image');
      prevBtn.textContent = '←';

      var dots = document.createElement('div');
      dots.className = 'product-media-dots';

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'product-media-btn';
      nextBtn.setAttribute('aria-label', 'View next image');
      nextBtn.textContent = '→';

      nav.appendChild(prevBtn);
      nav.appendChild(dots);
      nav.appendChild(nextBtn);
      holder.appendChild(nav);

      images.forEach(function (_, index) {
        var dot = document.createElement('span');
        dot.setAttribute('role', 'button');
        dot.setAttribute('aria-label', 'Show image ' + (index + 1));
        dots.appendChild(dot);
      });

      function render() {
        track.style.transform = 'translateX(-' + (activeIndex * 100) + '%)';
        Array.prototype.slice.call(dots.children).forEach(function (dot, index) {
          dot.classList.toggle('is-active', index === activeIndex);
        });
        prevBtn.classList.toggle('is-hidden', activeIndex === 0);
        nextBtn.classList.toggle('is-hidden', activeIndex === images.length - 1);
      }

      var dragState = {
        isDragging: false,
        startX: 0,
        startIndex: 0,
        currentX: 0,
      };

      track.addEventListener('pointerdown', function (event) {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        event.preventDefault();
        dragState.isDragging = true;
        dragState.startX = event.clientX;
        dragState.startIndex = activeIndex;
        track.setPointerCapture(event.pointerId);
        holder.classList.add('is-dragging');
      });

      track.addEventListener('pointermove', function (event) {
        if (!dragState.isDragging) return;
        dragState.currentX = event.clientX;
        var delta = dragState.currentX - dragState.startX;
        track.style.transform = 'translateX(calc(-' + (dragState.startIndex * 100) + '% + ' + delta + 'px))';
      });

      function finishDrag(event) {
        if (!dragState.isDragging) return;
        dragState.isDragging = false;
        holder.classList.remove('is-dragging');
        var endX = event.clientX || dragState.currentX;
        var delta = endX - dragState.startX;
        if (Math.abs(delta) > 30) {
          if (delta < 0) {
            activeIndex = Math.min(images.length - 1, dragState.startIndex + 1);
          } else {
            activeIndex = Math.max(0, dragState.startIndex - 1);
          }
        }
        render();
      }

      track.addEventListener('pointerup', finishDrag);
      track.addEventListener('pointercancel', finishDrag);
      track.addEventListener('lostpointercapture', finishDrag);

      prevBtn.addEventListener('click', function () {
        activeIndex = Math.max(0, activeIndex - 1);
        render();
      });

      nextBtn.addEventListener('click', function () {
        activeIndex = Math.min(images.length - 1, activeIndex + 1);
        render();
      });

      Array.prototype.slice.call(dots.children).forEach(function (dot, index) {
        dot.addEventListener('click', function () {
          activeIndex = index;
          render();
        });
      });

      render();
    });
  }

  /* ---- Graceful fallback for missing product/blog imagery ------------ */
  function initImageFallback() {
    document.querySelectorAll('img:not(.logo-img)').forEach(function (img) {
      img.addEventListener('error', function handler() {
        img.removeEventListener('error', handler);
        var holder = document.createElement('div');
        holder.className = 'img-fallback';
        holder.setAttribute('role', 'img');
        holder.setAttribute('aria-label', img.alt || 'Image unavailable');
        holder.style.cssText =
          'display:flex;align-items:center;justify-content:center;' +
          'width:100%;height:100%;min-height:120px;background:var(--paper-alt);' +
          'color:var(--charcoal-50);font-family:var(--font-mono);font-size:11px;' +
          'letter-spacing:.06em;text-transform:uppercase;text-align:center;padding:8px;';
        holder.textContent = img.alt || 'Image unavailable';
        if (img.parentNode) {
          img.parentNode.replaceChild(holder, img);
        }
      });
    });
  }

  /* ---- Catalog-wide search across every category section -------------- */
  function initProductSearch() {
    var searchInput = document.getElementById('productSearch');
    var sections = Array.prototype.slice.call(document.querySelectorAll('.category-section'));
    if (!searchInput || !sections.length) return;

    var noResults = document.getElementById('catalogNoResults');

    function applySearch() {
      var query = searchInput.value.trim().toLowerCase();
      var totalVisible = 0;

      sections.forEach(function (section) {
        var items = Array.prototype.slice.call(section.querySelectorAll('.product-card-item'));
        var visibleInSection = 0;

        items.forEach(function (item) {
          var matches = query === '' || item.textContent.toLowerCase().indexOf(query) !== -1;
          item.style.display = matches ? '' : 'none';
          if (matches) visibleInSection += 1;
        });

        section.style.display = visibleInSection === 0 ? 'none' : '';
        totalVisible += visibleInSection;
      });

      if (noResults) {
        noResults.classList.toggle('is-visible', totalVisible === 0);
      }
    }

    searchInput.addEventListener('input', applySearch);
  }

  /* ---- FAQ accordion --------------------------------------------------- */
  function initFaq() {
    var items = document.querySelectorAll('.faq-item');
    items.forEach(function (item) {
      var question = item.querySelector('.faq-question');
      var answer = item.querySelector('.faq-answer');
      if (!question || !answer) return;

      question.setAttribute('aria-expanded', 'false');

      question.addEventListener('click', function () {
        var isOpen = item.classList.toggle('is-open');
        question.setAttribute('aria-expanded', String(isOpen));
        answer.style.maxHeight = isOpen ? answer.scrollHeight + 'px' : '0px';
      });
    });
  }

  /* ---- Contact form: prefill from ?product= and confirm submission --- */
  function initContactForm() {
    var form = document.querySelector('.contact-grid form');
    if (!form) return;

    var params = new URLSearchParams(window.location.search);
    var product = params.get('product');
    var message = document.getElementById('message');

    if (product && message && !message.value) {
      var label = product.replace(/-/g, ' ');
      message.value = 'I would like a quote for: ' + label + '\n';
    }

    var status = document.createElement('p');
    status.className = 'form-status';
    status.setAttribute('role', 'status');
    form.appendChild(status);

    form.addEventListener('submit', function (event) {
      // No backend endpoint is wired up yet — replace this with the
      // real form handler / CRM integration (e.g. Zoho Web-to-Lead).
      event.preventDefault();
      status.textContent = 'Thanks — your inquiry has been noted. Our team will follow up within 24 business hours.';
      status.classList.add('is-visible');
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initHeaderScroll();
    initLogoFallback();
    initProductMediaSlider();
    initImageFallback();
    initProductSearch();
    initFaq();
    initContactForm();
  });
})();