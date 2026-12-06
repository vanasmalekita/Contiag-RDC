/* ==========================================================================
   CONTIAG — Page « Services »
   Scripts spécifiques et indépendants de la page À propos.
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
  const servicesRevealEls = document.querySelectorAll(
    '.services-hero .reveal, .services-explorer .reveal, ' +
    '.services-recrutement .reveal, .services-rh .reveal, ' +
    '.services-soustraitance .reveal, .services-formation .reveal, ' +
    '.services-nettoyage .reveal, .services-besoins .reveal, ' +
    '.services-cta .reveal'
  );

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    servicesRevealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const alreadyManaged = new WeakSet();
    servicesRevealEls.forEach((el) => {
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

    servicesRevealEls.forEach((el) => {
      if (!alreadyManaged.has(el) && !el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    setTimeout(() => {
      servicesRevealEls.forEach((el) => el.classList.add('is-visible'));
    }, 3000);
  }

  /* ========================================================================
     EXPLORATEUR DES SERVICES — navigation par onglets / index
     ======================================================================== */
  const navItems = document.querySelectorAll('.services-nav-item');
  const tabs = document.querySelectorAll('.services-tab');
  const panels = document.querySelectorAll('.services-panel');
  const allTriggers = [...navItems, ...tabs];

  function activateService(index) {
    // Mettre à jour l'état actif sur les déclencheurs
    allTriggers.forEach((btn) => {
      const isActive = parseInt(btn.dataset.tabIndex, 10) === index;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    // Afficher le panneau correspondant
    panels.forEach((panel) => {
      const isActive = parseInt(panel.dataset.panelIndex, 10) === index;
      panel.classList.toggle('is-active', isActive);
      if (isActive) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });
  }

  // Écouteurs sur les boutons d'index (desktop) et onglets (mobile)
  allTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const index = parseInt(btn.dataset.tabIndex, 10);
      if (!isNaN(index)) activateService(index);
    });
  });

  // Navigation clavier dans l'index latéral (flèches haut/bas)
  const navContainer = document.querySelector('.services-explorer-nav');
  if (navContainer) {
    navContainer.addEventListener('keydown', (e) => {
      const items = Array.from(navItems);
      const currentIndex = items.indexOf(document.activeElement);
      if (currentIndex === -1) return;

      let targetIndex = null;
      if (e.key === 'ArrowDown') {
        targetIndex = (currentIndex + 1) % items.length;
      } else if (e.key === 'ArrowUp') {
        targetIndex = (currentIndex - 1 + items.length) % items.length;
      } else if (e.key === 'Home') {
        targetIndex = 0;
      } else if (e.key === 'End') {
        targetIndex = items.length - 1;
      }

      if (targetIndex !== null) {
        e.preventDefault();
        items[targetIndex].focus();
        activateService(targetIndex);
      }
    });
  }

  // Navigation clavier dans les onglets mobiles (flèches gauche/droite)
  const tabsContainer = document.querySelector('.services-explorer-tabs');
  if (tabsContainer) {
    tabsContainer.addEventListener('keydown', (e) => {
      const items = Array.from(tabs);
      const currentIndex = items.indexOf(document.activeElement);
      if (currentIndex === -1) return;

      let targetIndex = null;
      if (e.key === 'ArrowRight') {
        targetIndex = (currentIndex + 1) % items.length;
      } else if (e.key === 'ArrowLeft') {
        targetIndex = (currentIndex - 1 + items.length) % items.length;
      } else if (e.key === 'Home') {
        targetIndex = 0;
      } else if (e.key === 'End') {
        targetIndex = items.length - 1;
      }

      if (targetIndex !== null) {
        e.preventDefault();
        items[targetIndex].focus();
        activateService(targetIndex);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Liens de l'index du hero → activer le service correspondant
     ------------------------------------------------------------------------ */
  const heroIndexLinks = document.querySelectorAll('.services-hero-index-list a[data-service-index]');
  heroIndexLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const index = parseInt(link.dataset.serviceIndex, 10);
      if (!isNaN(index)) activateService(index);
    });
  });

  /* ========================================================================
     SECTION BESOINS — accordéons
     ======================================================================== */
  const besoinTriggers = document.querySelectorAll('.services-besoins-trigger');

  besoinTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      // Fermer tous les autres panneaux (comportement accordéon exclusif)
      besoinTriggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          const otherPanelId = other.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          if (otherPanel) otherPanel.setAttribute('hidden', '');
        }
      });

      // Basculer l'état du panneau courant
      if (expanded) {
        trigger.setAttribute('aria-expanded', 'false');
        if (panel) panel.setAttribute('hidden', '');
      } else {
        trigger.setAttribute('aria-expanded', 'true');
        if (panel) panel.removeAttribute('hidden');
      }
    });
  });


  /* ========================================================================
     SMOOTH SCROLL LOCAL pour ancres internes de la page Services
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

  /* ========================================================================
     INITIALISATION : activer le premier service par défaut
     ======================================================================== */
  if (panels.length > 0) {
    // Vérifier si un service est déjà actif (via hash ou état initial)
    const hash = window.location.hash;
    let initialIndex = 0;

    // Support du hash pour arriver directement sur un service
    // (ex: #recrutement, #interim, etc. — les ancres du site À propos)
    if (hash) {
      const hashMap = {
        '#recrutement': 0,
        '#interim': 1,
        '#gestion': 2,
        '#sous-traitance': 3,
        '#paie': 4,
        '#formation': 5,
        '#conseil': 6,
        '#nettoyage': 7,
      };
      if (hashMap[hash] !== undefined) {
        initialIndex = hashMap[hash];
      }
    }

    activateService(initialIndex);
  }

  /* ------------------------------------------------------------------------
     Support des ancres profondes (hash) pour les liens externes
     vers les services — met à jour le service actif au chargement
     ------------------------------------------------------------------------ */
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash;
    const hashMap = {
      '#recrutement': 0,
      '#interim': 1,
      '#gestion': 2,
      '#sous-traitance': 3,
      '#paie': 4,
      '#formation': 5,
      '#conseil': 6,
      '#nettoyage': 7,
    };
    if (hashMap[hash] !== undefined) {
      activateService(hashMap[hash]);
    }
  });

})();