(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     ANNÉE FOOTER (fallback)
     ======================================================================== */
  const yearEl = document.getElementById('year');
  if (yearEl && !yearEl.textContent.trim()) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ========================================================================
     REVEALS (robustesse)
     ======================================================================== */
  const revealEls = document.querySelectorAll(
    '.dp-hero .reveal, .dp-types .reveal, .dp-form-section .reveal, ' +
    '.dp-process .reveal, .dp-cta .reveal'
  );

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const alreadyManaged = new WeakSet();
    revealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) alreadyManaged.add(el);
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

    revealEls.forEach((el) => {
      if (!alreadyManaged.has(el) && !el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });

    setTimeout(() => {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }, 3000);
  }

  /* ========================================================================
     FORMULAIRE DE DEMANDE DE PERSONNEL — validation & soumission
     ======================================================================== */
  const form = document.getElementById('dpForm');
  const submitBtn = document.getElementById('dpSubmit');
  const statusEl = document.getElementById('dpFormStatus');
  const submitLabel = submitBtn ? submitBtn.querySelector('.dp-submit-label') : null;
  const submitSpinner = submitBtn ? submitBtn.querySelector('.dp-submit-spinner') : null;

  if (!form) return;

  const endpoint = form.dataset.endpoint || '';

  /* ----- Helpers ----- */
  const showError = (fieldId, message) => {
    const input = document.getElementById(fieldId);
    const errorEl = document.querySelector(`[data-error-for="${fieldId}"]`);
    if (input) input.classList.add('dp-invalid');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.removeAttribute('hidden');
    }
  };

  const clearError = (fieldId) => {
    const input = document.getElementById(fieldId);
    const errorEl = document.querySelector(`[data-error-for="${fieldId}"]`);
    if (input) input.classList.remove('dp-invalid');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.setAttribute('hidden', '');
    }
  };

  const clearAllErrors = () => {
    form.querySelectorAll('.dp-invalid').forEach((el) => el.classList.remove('dp-invalid'));
    form.querySelectorAll('.dp-error').forEach((el) => {
      el.textContent = '';
      el.setAttribute('hidden', '');
    });
  };

  const setStatus = (type, message) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = 'dp-form-status';
    statusEl.classList.add(`dp-status--${type}`);
    statusEl.removeAttribute('hidden');
  };

  const clearStatus = () => {
    if (!statusEl) return;
    statusEl.textContent = '';
    statusEl.setAttribute('hidden', '');
  };

  /* ----- Validation ----- */
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => phone === '' || /^[+\d\s().-]{6,20}$/.test(phone);

  const validateField = (field) => {
    const id = field.id;
    const value = (field.value || '').trim();

    if (field.hasAttribute('required') && !value) {
      showError(id, 'Ce champ est obligatoire.');
      return false;
    }

    if (id === 'dp-email' && value && !validateEmail(value)) {
      showError(id, 'Adresse e-mail invalide.');
      return false;
    }

    if (id === 'dp-phone' && !validatePhone(value)) {
      showError(id, 'Numéro de téléphone invalide.');
      return false;
    }

    if (id === 'dp-message' && value && value.length < 20) {
      showError(id, 'Merci de décrire votre besoin (20 caractères minimum).');
      return false;
    }

    if (id === 'dp-consent' && !field.checked) {
      showError(id, 'Vous devez accepter les conditions.');
      return false;
    }

    clearError(id);
    return true;
  };

  /* ----- Attache les listeners sur les champs ----- */
  const fields = form.querySelectorAll('input, select, textarea');
  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('dp-invalid')) validateField(field);
    });
    field.addEventListener('change', () => {
      if (field.classList.contains('dp-invalid')) validateField(field);
    });
  });

  /* ----- Soumission ----- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearStatus();
    clearAllErrors();

    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');
    requiredFields.forEach((field) => {
      if (!validateField(field)) isValid = false;
    });

    // Validation optionnelle des champs non-required qui ont un format
    const emailField = document.getElementById('dp-email');
    if (emailField && emailField.value && !validateEmail(emailField.value)) {
      showError('dp-email', 'Adresse e-mail invalide.');
      isValid = false;
    }

    if (!isValid) {
      const firstInvalid = form.querySelector('.dp-invalid');
      if (firstInvalid) {
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setStatus('error', 'Merci de corriger les champs signalés avant de poursuivre.');
      return;
    }

    // État de chargement
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Envoi en cours…';
    if (submitSpinner) submitSpinner.removeAttribute('hidden');

    try {
      if (!endpoint) {
        // Aucun endpoint configuré → message honnête
        await new Promise((r) => setTimeout(r, 900));
        setStatus(
          'info',
          'Votre demande a bien été préparée. L’envoi automatique n’est pas encore configuré : merci de nous contacter directement par e-mail ou par téléphone pour finaliser votre demande.'
        );
        form.reset();
        clearAllErrors();
      } else {
        // Endpoint configuré → envoi réel
        const formData = new FormData(form);
        const payload = Object.fromEntries(formData.entries());
        payload.consent = !!payload.consent;

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) throw new Error('Erreur réseau');

        setStatus('success', 'Votre demande a bien été envoyée. Nous revenons vers vous rapidement.');
        form.reset();
        clearAllErrors();
      }
    } catch (err) {
      setStatus(
        'error',
        'Une erreur est survenue lors de l’envoi. Merci de réessayer ou de nous contacter directement par e-mail.'
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Envoyer ma demande';
      if (submitSpinner) submitSpinner.setAttribute('hidden', '');
    }
  });

  /* ========================================================================
     SMOOTH SCROLL LOCAL (ancres internes)
     ======================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const headerOffset = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim().replace('px', ''),
        10
      ) || 84;

      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

})();