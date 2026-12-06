/* ==========================================================================
   CONTIAG — Page « Contact »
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
  const contactRevealEls = document.querySelectorAll(
    '.contact-hero .reveal, .contact-coordonnees .reveal, ' +
    '.contact-form-section .reveal, .contact-orientation .reveal, ' +
    '.contact-localisation .reveal, .contact-cta .reveal'
  );

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    contactRevealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const alreadyManaged = new WeakSet();
    contactRevealEls.forEach((el) => {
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

    contactRevealEls.forEach((el) => {
      if (!alreadyManaged.has(el) && !el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    setTimeout(() => {
      contactRevealEls.forEach((el) => el.classList.add('is-visible'));
    }, 3000);
  }

  /* ========================================================================
     FORMULAIRE DE CONTACT — validation et soumission
     ======================================================================== */

  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('contactSubmit');
  const submitLabel = submitBtn ? submitBtn.querySelector('.contact-submit-label') : null;
  const submitSpinner = submitBtn ? submitBtn.querySelector('.contact-submit-spinner') : null;
  const statusEl = document.getElementById('contactFormStatus');

  const fields = {
    name: document.getElementById('contact-name'),
    email: document.getElementById('contact-email'),
    phone: document.getElementById('contact-phone'),
    subject: document.getElementById('contact-subject'),
    message: document.getElementById('contact-message'),
    consent: document.getElementById('contact-consent'),
  };

  /* ------------------------------------------------------------------------
     Utilitaires de validation
     ------------------------------------------------------------------------ */

  // Format d'e-mail simple et raisonnable (validation côté client uniquement).
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Format de téléphone : accepte chiffres, espaces, +, -, (), avec au moins
  // 6 chiffres. Reste permissif (formats internationaux).
  const PHONE_REGEX = /^[+()\d\s.-]{6,}$/;

  function showError(field, message) {
    const errorEl = document.querySelector(`[data-error-for="${field.id}"]`);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');
  }

  function clearError(field) {
    const errorEl = document.querySelector(`[data-error-for="${field.id}"]`);
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
  }

  function validateField(key) {
    const field = fields[key];
    if (!field) return true;
    clearError(field);

    if (key === 'name') {
      if (!field.value.trim()) {
        showError(field, 'Veuillez indiquer votre nom complet.');
        return false;
      }
      if (field.value.trim().length < 2) {
        showError(field, 'Le nom doit contenir au moins 2 caractères.');
        return false;
      }
    }

    if (key === 'email') {
      if (!field.value.trim()) {
        showError(field, 'Veuillez indiquer votre adresse e-mail.');
        return false;
      }
      if (!EMAIL_REGEX.test(field.value.trim())) {
        showError(field, 'Veuillez saisir une adresse e-mail valide.');
        return false;
      }
    }

    if (key === 'phone') {
      // Champ facultatif : validé uniquement si rempli.
      if (field.value.trim() && !PHONE_REGEX.test(field.value.trim())) {
        showError(field, 'Veuillez saisir un numéro de téléphone valide.');
        return false;
      }
    }

    if (key === 'subject') {
      if (!field.value) {
        showError(field, 'Veuillez sélectionner un objet.');
        return false;
      }
    }

    if (key === 'message') {
      if (!field.value.trim()) {
        showError(field, 'Veuillez rédiger votre message.');
        return false;
      }
      if (field.value.trim().length < 10) {
        showError(field, 'Le message doit contenir au moins 10 caractères.');
        return false;
      }
    }

    if (key === 'consent') {
      if (!field.checked) {
        showError(field, 'Veuillez accepter le traitement de vos informations.');
        return false;
      }
    }

    return true;
  }

  function validateAll() {
    let valid = true;
    ['name', 'email', 'phone', 'subject', 'message', 'consent'].forEach((key) => {
      if (!validateField(key)) valid = false;
    });
    return valid;
  }

  /* ------------------------------------------------------------------------
     Validation au fil de la saisie (dès qu'un champ a été touché)
     ------------------------------------------------------------------------ */
  const touchedFields = new Set();

  ['name', 'email', 'phone', 'subject', 'message', 'consent'].forEach((key) => {
    const field = fields[key];
    if (!field) return;

    const eventName = (key === 'subject' || key === 'consent') ? 'change' : 'blur';

    field.addEventListener(eventName, () => {
      touchedFields.add(key);
      validateField(key);
    });

    // Nettoyage de l'erreur dès que l'utilisateur corrige
    field.addEventListener('input', () => {
      if (touchedFields.has(key)) validateField(key);
    });
  });

  /* ------------------------------------------------------------------------
     Statut du formulaire (message honnête)
     ------------------------------------------------------------------------ */
  function setStatus(message, state) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.dataset.state = state || 'info';
    statusEl.hidden = false;
  }

  function hideStatus() {
    if (!statusEl) return;
    statusEl.hidden = true;
    statusEl.textContent = '';
    delete statusEl.dataset.state;
  }

  /* ------------------------------------------------------------------------
     Soumission du formulaire
     ------------------------------------------------------------------------
     Aucun backend n'est configuré dans ce livrable.
     Le formulaire lit l'attribut data-endpoint :
       - s'il est vide -> message d'information honnête (pas de faux succès) ;
       - s'il est renseigné -> envoi via fetch() vers l'URL indiquée.
     Pour brancher un backend, définir data-endpoint="URL_DE_TRAITEMENT"
     sur l'élément <form id="contactForm">.
     ------------------------------------------------------------------------ */
  let isSubmitting = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    hideStatus();

    if (!validateAll()) {
      // Focus sur le premier champ invalide pour l'accessibilité
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      setStatus(
        'Certains champs sont invalides. Merci de vérifier les informations saisies.',
        'error'
      );
      return;
    }

    const endpoint = (form.dataset.endpoint || '').trim();

    // Aucun endpoint configuré : on informe honnêtement l'utilisateur.
    if (!endpoint) {
      setStatus(
        "Le formulaire de contact n'est pas encore raccordé à un système d'envoi. " +
        "Votre message n'a pas été transmis. " +
        "Pour nous joindre dès maintenant, utilisez le téléphone ou l'adresse e-mail indiqués dans la section Coordonnées.",
        'info'
      );
      return;
    }

    // Endpoint configuré : envoi réel via fetch.
    isSubmitting = true;
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Envoi en cours…';
    if (submitSpinner) submitSpinner.hidden = false;

    try {
      const formData = new FormData(form);
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // Succès réel confirmé par le serveur.
      setStatus(
        'Votre message a bien été transmis. Nous vous remercions de votre prise de contact.',
        'success'
      );
      form.reset();
      touchedFields.clear();
      Object.values(fields).forEach((f) => f && clearError(f));
    } catch (err) {
      // Échec réel : on ne prétend pas que le message a été transmis.
      setStatus(
        "L'envoi du message a échoué. Merci de réessayer ou de nous contacter par téléphone ou par e-mail.",
        'error'
      );
    } finally {
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Envoyer le message';
      if (submitSpinner) submitSpinner.hidden = true;
    }
  });

  /* ========================================================================
     SMOOTH SCROLL LOCAL pour ancres internes de la page Contact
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