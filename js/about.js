/* ==========================================================================
   CONTIAG — Page « À propos »
   Scripts spécifiques et indépendants de la page d'accueil.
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
     Reveals spécifiques à la page — ciblage local sécurisé
     On s'assure que tous les .reveal de la page À propos sont visibles
     même si main.js ne les a pas observés (robustesse).
     ------------------------------------------------------------------------ */
  const aboutRevealEls = document.querySelectorAll(
    '.about-hero .reveal, .about-who .reveal, .about-positioning .reveal, ' +
    '.about-expertise .reveal, .about-approach .reveal, ' +
    '.about-environment .reveal, .about-cta .reveal'
  );

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    aboutRevealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    // On vérifie si main.js a déjà créé un observer pour ces éléments
    // en testant leur état. Si l'élément est déjà observé, on évite le doublon.
    const alreadyManaged = new WeakSet();
    aboutRevealEls.forEach((el) => {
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

    aboutRevealEls.forEach((el) => {
      if (!alreadyManaged.has(el) && !el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    // Sécurité : si après 3s certains éléments ne sont pas visibles
    // (ex. observer non déclenché), on les rend visibles.
    setTimeout(() => {
      aboutRevealEls.forEach((el) => el.classList.add('is-visible'));
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     Ligne de progression de la section « Approche »
     Anime le trait horizontal (desktop) ou l'indicateur actif
     en fonction du scroll, avec IntersectionObserver.
     ------------------------------------------------------------------------ */
  const approachSection = document.querySelector('.about-approach');
  const approachSteps = document.querySelectorAll('.about-approach-step');

  if (approachSection && approachSteps.length && !prefersReducedMotion) {
    approachSteps.forEach((step, i) => {
      step.style.setProperty('--step-index', i);
    });

    const stepObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('about-step--active');
          }
        });
      },
      { threshold: 0.4, rootMargin: '0px 0px -20% 0px' }
    );
    approachSteps.forEach((step) => stepObserver.observe(step));
  }

  /* ------------------------------------------------------------------------
     Effet de survol coordonné sur la liste d'expertise
     (met légèrement en avant la ligne active)
     ------------------------------------------------------------------------ */
  const expertiseRows = document.querySelectorAll('.about-expertise-row');
  expertiseRows.forEach((row) => {
    row.addEventListener('mouseenter', () => {
      expertiseRows.forEach((r) => r.classList.remove('about-expertise-row--dim'));
      row.classList.add('about-expertise-row--active');
    });
    row.addEventListener('mouseleave', () => {
      row.classList.remove('about-expertise-row--active');
    });
  });

  /* ------------------------------------------------------------------------
     Parallaxe légère sur le visuel du hero (desktop uniquement)
     Respecte prefers-reduced-motion.
     ------------------------------------------------------------------------ */
  if (
    !prefersReducedMotion &&
    window.matchMedia('(min-width: 1101px)').matches
  ) {
    const heroVisual = document.querySelector('.about-hero-visual');
    const heroPhoto = document.querySelector('.about-hero-photo');

    if (heroVisual && heroPhoto) {
      let rafId = null;
      const onMouseMove = (e) => {
        const { innerWidth, innerHeight } = window;
        const x = (e.clientX / innerWidth - 0.5) * 2;
        const y = (e.clientY / innerHeight - 0.5) * 2;

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          heroPhoto.style.transform = `translate3d(${x * 5}px, ${y * 5}px, 0)`;
        });
      };
      window.addEventListener('mousemove', onMouseMove, { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     Smooth scroll local pour ancres internes (#) de la page À propos.
     (main.js gère déjà les ancres globales ; ce bloc assure la robustesse
     si about.js est utilisé seul dans un futur contexte.)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;

      const target = document.querySelector(href);
      if (!target) return;

      // On ne traite que les ancres internes à la page courante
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