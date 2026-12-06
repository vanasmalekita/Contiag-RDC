/* ==========================================================================
   CONTIAG — Page « Secteurs »
   Scripts spécifiques et indépendants des autres pages.
   Note : les comportements globaux (header sticky, menu mobile,
   année du footer, back-to-top, reveals génériques) sont déjà gérés
   par js/main.js, qui est chargé AVANT ce fichier.
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Année dans le footer (au cas où main.js ne serait pas chargé)
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('year');
  if (yearEl && !yearEl.textContent.trim()) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------------
     Reveals spécifiques à la page — robustesse
     ------------------------------------------------------------------------ */
  const secteursRevealEls = document.querySelectorAll(
    '.secteurs-hero .reveal, .secteurs-diversite .reveal, ' +
    '.secteurs-panorama .reveal, .secteurs-focus .reveal, ' +
    '.secteurs-services .reveal, .secteurs-comprehension .reveal, ' +
    '.secteurs-cta .reveal'
  );

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    secteursRevealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const alreadyManaged = new WeakSet();
    secteursRevealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) {
        alreadyManaged.add(el);
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    secteursRevealEls.forEach((el) => {
      if (!alreadyManaged.has(el) && !el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    setTimeout(() => {
      secteursRevealEls.forEach((el) => el.classList.add('is-visible'));
    }, 3000);
  }

  /* ========================================================================
     PARALLAX LÉGÈRE SUR LE HERO (desktop uniquement)
     Déplacement subtil du collage photographique au survol de la souris.
     Respecte prefers-reduced-motion et le tactile.
     ======================================================================== */
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!prefersReducedMotion && hasFinePointer && window.matchMedia('(min-width: 1101px)').matches) {
    const heroVisual = document.querySelector('.secteurs-hero-visual');
    const heroTiles = document.querySelectorAll('.secteurs-hero-tile');

    if (heroVisual && heroTiles.length) {
      let rafId = null;

      const onMouseMove = (e) => {
        const rect = heroVisual.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          heroTiles.forEach((tile, i) => {
            const depth = (i % 2 === 0) ? 6 : -6;
            const depthY = (i < 2) ? 6 : -6;
            tile.style.transform = `translate3d(${x * depth}px, ${y * depthY}px, 0)`;
          });
        });
      };

      const onMouseLeave = () => {
        if (rafId) cancelAnimationFrame(rafId);
        heroTiles.forEach((tile) => {
          tile.style.transform = 'translate3d(0, 0, 0)';
        });
      };

      heroVisual.addEventListener('mousemove', onMouseMove, { passive: true });
      heroVisual.addEventListener('mouseleave', onMouseLeave, { passive: true });
    }
  }

  /* ========================================================================
     EFFET DE PROFONDEUR SUR LES CARTES SECTEURS (desktop uniquement)
     Légère inclinaison 3D au survol, très subtile.
     ======================================================================== */
  if (!prefersReducedMotion && hasFinePointer) {
    const cards = document.querySelectorAll('.secteurs-card');

    cards.forEach((card) => {
      let rafId = null;

      const onMove = (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          card.style.transform =
            `translateY(-4px) rotateX(${y * -2}deg) rotateY(${x * 2}deg)`;
        });
      };

      const onLeave = () => {
        if (rafId) cancelAnimationFrame(rafId);
        card.style.transform = '';
      };

      card.addEventListener('mousemove', onMove, { passive: true });
      card.addEventListener('mouseleave', onLeave, { passive: true });
    });
  }

  /* ========================================================================
     SMOOTH SCROLL LOCAL pour ancres internes de la page Secteurs
     ======================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;

      const target = document.querySelector(href);
      if (!target) return;

      const isInternal = href.startsWith('#');
      if (!isInternal) return;

      e.preventDefault();
      const headerOffset = parseInt(
        getComputedStyle(document.documentElement)
          .getPropertyValue('--header-h')
          .trim()
          .replace('px', ''),
        10
      ) || 84;

      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  });

})();