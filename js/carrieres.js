/* ==========================================================================
   CONTIAG — Page « Carrières »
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
     Reveals spécifiques à la page
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll(
    '.carrieres-hero .reveal, .carrieres-pourquoi .reveal, ' +
    '.carrieres-opportunites .reveal, .carrieres-depot .reveal, ' +
    '.carrieres-etapes .reveal, .carrieres-cta .reveal'
  );

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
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
    reveals.forEach((el) => {
      if (!el.classList.contains('is-visible')) observer.observe(el);
    });
    setTimeout(() => reveals.forEach((el) => el.classList.add('is-visible')), 3000);
  }

  /* ========================================================================
     DONNÉES DES OPPORTUNITÉS
     ------------------------------------------------------------------------
     Aucune offre fictive n'est incluse. Le tableau ci-dessous est vide par
     défaut : la page affiche alors un état vide professionnel.

     Pour publier une offre réelle, ajouter un objet dans le tableau avec
     les champs renseignés. Seuls les champs réellement confirmés doivent
     être renseignés. Laisser `null` ou omettre un champ non disponible.
     ------------------------------------------------------------------------
     Format d'une offre :
     {
       id: "identifiant-unique",
       titre: "Intitulé du poste",
       domaine: "Domaine professionnel",
       localisation: "Kinshasa, RDC",
       typeContrat: "CDD" | "CDI" | "Stage" | "Intérim" | null,
       publieeLe: "2025-01-15" | null,
       dateLimite: "2025-02-15" | null,
       resume: "Résumé court de l'opportunité.",
       profil: "Profil recherché (optionnel).",
       experience: "Niveau d'expérience (optionnel).",
       etudes: "Niveau d'études (optionnel)."
     }
     ------------------------------------------------------------------------ */
  const OFFRES = [
    // Exemple (à décommenter et compléter uniquement avec des offres réelles) :
    // {
    //   id: "exemple-offre",
    //   titre: "Titre de l'offre",
    //   domaine: "Administration",
    //   localisation: "Kinshasa, RDC",
    //   typeContrat: "CDD",
    //   publieeLe: "2025-01-15",
    //   dateLimite: "2025-02-15",
    //   resume: "Description courte de l'opportunité.",
    //   profil: null,
    //   experience: null,
    //   etudes: null,
    // },
  ];

  /* ------------------------------------------------------------------------
     Utilitaires
     ------------------------------------------------------------------------ */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  function isOfferExpired(offre) {
    if (!offre.dateLimite) return false;
    const d = new Date(offre.dateLimite);
    if (isNaN(d.getTime())) return false;
    // Fin de journée
    d.setHours(23, 59, 59, 999);
    return d.getTime() < Date.now();
  }

  function isOfferPublished(offre) {
    if (!offre.publieeLe) return true;
    const d = new Date(offre.publieeLe);
    if (isNaN(d.getTime())) return true;
    return d.getTime() <= Date.now();
  }

  /* ========================================================================
     RENDU DES OPPORTUNITÉS
     ======================================================================== */
  const listEl = $('#opportunitesList');
  const emptyEl = $('#opportunitesEmpty');
  const countEl = $('#opportunitesCount');
  const offerSelect = $('#candidatureOffre');
  const offerField = $('#offerField');

  function renderOpportunites() {
    if (!listEl || !emptyEl) return;

    // Filtrer : publiées + non expirées
    const offresActives = OFFRES.filter(
      (o) => o && o.id && o.titre && isOfferPublished(o) && !isOfferExpired(o)
    );

    listEl.innerHTML = '';

    if (offresActives.length === 0) {
      emptyEl.hidden = false;
      listEl.hidden = true;
      if (countEl) {
        countEl.innerHTML = '<strong>Aucune offre</strong> actuellement publiée.';
      }
      populateOfferSelect([]);
      return;
    }

    emptyEl.hidden = true;
    listEl.hidden = false;

    if (countEl) {
      countEl.innerHTML = `<strong>${offresActives.length}</strong> offre${offresActives.length > 1 ? 's' : ''} disponible${offresActives.length > 1 ? 's' : ''}.`;
    }

    offresActives.forEach((offre) => {
      const article = document.createElement('article');
      article.className = 'carrieres-offre';
      article.dataset.offerId = offre.id;

      const metaParts = [];
      if (offre.localisation) {
        metaParts.push(`<span class="carrieres-offre-meta-item"><strong>Localisation :</strong> ${escapeHTML(offre.localisation)}</span>`);
      }
      if (offre.typeContrat) {
        metaParts.push(`<span class="carrieres-offre-meta-item"><strong>Contrat :</strong> ${escapeHTML(offre.typeContrat)}</span>`);
      }
      if (offre.publieeLe) {
        metaParts.push(`<span class="carrieres-offre-meta-item"><strong>Publiée le :</strong> ${escapeHTML(formatDate(offre.publieeLe))}</span>`);
      }
      if (offre.dateLimite) {
        metaParts.push(`<span class="carrieres-offre-meta-item"><strong>Date limite :</strong> ${escapeHTML(formatDate(offre.dateLimite))}</span>`);
      }

      const tags = [];
      if (offre.domaine) tags.push(`<span class="carrieres-offre-domain">${escapeHTML(offre.domaine)}</span>`);
      if (offre.typeContrat) tags.push(`<span class="carrieres-offre-type">${escapeHTML(offre.typeContrat)}</span>`);

      const extraInfos = [];
      if (offre.profil) extraInfos.push(`<p class="carrieres-offre-desc"><strong>Profil recherché :</strong> ${escapeHTML(offre.profil)}</p>`);
      if (offre.experience) extraInfos.push(`<p class="carrieres-offre-desc"><strong>Expérience :</strong> ${escapeHTML(offre.experience)}</p>`);
      if (offre.etudes) extraInfos.push(`<p class="carrieres-offre-desc"><strong>Études :</strong> ${escapeHTML(offre.etudes)}</p>`);

      article.innerHTML = `
        <div class="carrieres-offre-main">
          <div class="carrieres-offre-head">${tags.join('')}</div>
          <h3 class="carrieres-offre-title">${escapeHTML(offre.titre)}</h3>
          ${offre.resume ? `<p class="carrieres-offre-desc">${escapeHTML(offre.resume)}</p>` : ''}
          ${extraInfos.join('')}
          ${metaParts.length ? `<div class="carrieres-offre-meta">${metaParts.join('')}</div>` : ''}
        </div>
        <div class="carrieres-offre-actions">
          <button type="button" class="btn btn-primary carrieres-offre-apply" data-offer-id="${escapeHTML(offre.id)}">
            Postuler à cette offre
          </button>
        </div>
      `;

      listEl.appendChild(article);
    });

    // Brancher les boutons "Postuler"
    $$('.carrieres-offre-apply', listEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const offerId = btn.dataset.offerId;
        prefillCandidatureForOffer(offerId);
      });
    });

    populateOfferSelect(offresActives);
  }

  function populateOfferSelect(offres) {
    if (!offerSelect) return;
    // Conserver la première option (placeholder)
    const placeholder = offerSelect.querySelector('option[value=""]');
    offerSelect.innerHTML = '';
    if (placeholder) {
      offerSelect.appendChild(placeholder);
    } else {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = '— Sélectionnez une offre —';
      offerSelect.appendChild(opt);
    }

    offres.forEach((offre) => {
      const opt = document.createElement('option');
      opt.value = offre.id;
      opt.textContent = offre.titre + (offre.localisation ? ` — ${offre.localisation}` : '');
      offerSelect.appendChild(opt);
    });
  }

  /* ========================================================================
     PRÉ-REMPLISSAGE DU FORMULAIRE DEPUIS UNE OFFRE
     ======================================================================== */
  function prefillCandidatureForOffer(offerId) {
    const offre = OFFRES.find((o) => o.id === offerId);
    if (!offre) return;

    // Sélectionner "Candidature à une offre publiée"
    const radioOffre = document.querySelector('input[name="typeCandidature"][value="offre"]');
    if (radioOffre) {
      radioOffre.checked = true;
      radioOffre.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Attendre que le champ soit affiché puis préremplir
    if (offerSelect) {
      offerSelect.value = offerId;
      offerSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Afficher un indice sur l'offre sélectionnée
    const hint = document.getElementById('offerFieldHint');
    if (hint) {
      hint.textContent = `Candidature associée à : ${offre.titre}`;
      hint.hidden = false;
    }

    // Faire défiler vers le formulaire
    const depot = document.getElementById('depot-cv');
    if (depot) {
      const headerOffset = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim().replace('px', ''),
        10
      ) || 84;
      const top = depot.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });

      // Focus sur le premier champ du formulaire après défilement
      setTimeout(() => {
        const nom = document.getElementById('candidatureNom');
        if (nom) nom.focus({ preventScroll: true });
      }, prefersReducedMotion ? 50 : 600);
    }
  }

  /* ========================================================================
     FORMULAIRE DE CANDIDATURE
     ======================================================================== */
  const form = document.getElementById('candidatureForm');
  if (!form) {
    renderOpportunites();
    return;
  }

  const submitBtn = document.getElementById('candidatureSubmit');
  const submitLabel = submitBtn ? submitBtn.querySelector('.carrieres-submit-label') : null;
  const submitSpinner = submitBtn ? submitBtn.querySelector('.carrieres-submit-spinner') : null;
  const statusEl = document.getElementById('candidatureStatus');

  const fields = {
    typeCandidature: document.querySelectorAll('input[name="typeCandidature"]'),
    offre: document.getElementById('candidatureOffre'),
    nom: document.getElementById('candidatureNom'),
    postnom: document.getElementById('candidaturePostnom'),
    prenom: document.getElementById('candidaturePrenom'),
    email: document.getElementById('candidatureEmail'),
    telephone: document.getElementById('candidatureTelephone'),
    ville: document.getElementById('candidatureVille'),
    pays: document.getElementById('candidaturePays'),
    domaine: document.getElementById('candidatureDomaine'),
    etudes: document.getElementById('candidatureEtudes'),
    experience: document.getElementById('candidatureExperience'),
    disponibilite: document.getElementById('candidatureDisponibilite'),
    cv: document.getElementById('candidatureCv'),
    lettre: document.getElementById('candidatureLettre'),
    complementaires: document.getElementById('candidatureComplementaires'),
    consent: document.getElementById('candidatureConsent'),
  };

  /* ------------------------------------------------------------------------
     Gestion de l'affichage conditionnel du champ "Offre visée"
     ------------------------------------------------------------------------ */
  function updateOfferFieldVisibility() {
    const checked = document.querySelector('input[name="typeCandidature"]:checked');
    if (!checked) {
      if (offerField) offerField.hidden = true;
      return;
    }
    const isOffre = checked.value === 'offre';
    if (offerField) offerField.hidden = !isOffre;
    if (!isOffre) {
      // En candidature spontanée, on vide la sélection d'offre
      if (offerSelect) offerSelect.value = '';
      const hint = document.getElementById('offerFieldHint');
      if (hint) hint.hidden = true;
    }
  }

  fields.typeCandidature.forEach((radio) => {
    radio.addEventListener('change', updateOfferFieldVisibility);
  });
  updateOfferFieldVisibility();

  /* ------------------------------------------------------------------------
     Validation
     ------------------------------------------------------------------------ */
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_REGEX = /^[+()\d\s.-]{6,}$/;
  const ALLOWED_EXT = ['.pdf', '.doc', '.docx'];

  function showError(fieldId, message) {
    const errorEl = document.querySelector(`[data-error-for="${fieldId}"]`);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
    const field = document.getElementById(fieldId);
    if (field) {
      field.classList.add('is-invalid');
      field.setAttribute('aria-invalid', 'true');
    }
  }

  function clearError(fieldId) {
    const errorEl = document.querySelector(`[data-error-for="${fieldId}"]`);
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
    const field = document.getElementById(fieldId);
    if (field) {
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
    }
  }

  function getCandidatureType() {
    const checked = document.querySelector('input[name="typeCandidature"]:checked');
    return checked ? checked.value : null;
  }

  function validateAll() {
    let valid = true;

    // Type de candidature
    const type = getCandidatureType();
    if (!type) {
      const errEl = document.querySelector('[data-error-for="typeCandidature"]');
      if (errEl) {
        errEl.textContent = 'Veuillez sélectionner un type de candidature.';
        errEl.hidden = false;
      }
      valid = false;
    } else {
      const errEl = document.querySelector('[data-error-for="typeCandidature"]');
      if (errEl) errEl.hidden = true;
    }

    // Offre visée si type = offre
    if (type === 'offre') {
      if (!fields.offre || !fields.offre.value) {
        showError('candidatureOffre', "Veuillez sélectionner l'offre visée.");
        valid = false;
      } else {
        clearError('candidatureOffre');
      }
    } else {
      clearError('candidatureOffre');
    }

    // Nom
    if (!fields.nom.value.trim() || fields.nom.value.trim().length < 2) {
      showError('candidatureNom', 'Veuillez indiquer votre nom (2 caractères minimum).');
      valid = false;
    } else clearError('candidatureNom');

    // Prénom
    if (!fields.prenom.value.trim() || fields.prenom.value.trim().length < 2) {
      showError('candidaturePrenom', 'Veuillez indiquer votre prénom (2 caractères minimum).');
      valid = false;
    } else clearError('candidaturePrenom');

    // Email
    if (!fields.email.value.trim()) {
      showError('candidatureEmail', 'Veuillez indiquer votre adresse e-mail.');
      valid = false;
    } else if (!EMAIL_REGEX.test(fields.email.value.trim())) {
      showError('candidatureEmail', 'Veuillez saisir une adresse e-mail valide.');
      valid = false;
    } else clearError('candidatureEmail');

    // Téléphone
    if (!fields.telephone.value.trim()) {
      showError('candidatureTelephone', 'Veuillez indiquer votre numéro de téléphone.');
      valid = false;
    } else if (!PHONE_REGEX.test(fields.telephone.value.trim())) {
      showError('candidatureTelephone', 'Veuillez saisir un numéro de téléphone valide.');
      valid = false;
    } else clearError('candidatureTelephone');

    // Ville
    if (!fields.ville.value.trim()) {
      showError('candidatureVille', 'Veuillez indiquer votre ville de résidence.');
      valid = false;
    } else clearError('candidatureVille');

    // Domaine
    if (!fields.domaine.value.trim()) {
      showError('candidatureDomaine', 'Veuillez indiquer le domaine ou métier recherché.');
      valid = false;
    } else clearError('candidatureDomaine');

    // CV
    if (!fields.cv.files || fields.cv.files.length === 0) {
      showError('candidatureCv', 'Veuillez joindre votre CV.');
      valid = false;
    } else if (!isFileAllowed(fields.cv.files[0])) {
      showError('candidatureCv', 'Format de CV non autorisé. Utilisez PDF, DOC ou DOCX.');
      valid = false;
    } else clearError('candidatureCv');

    // Lettre (optionnelle mais si présente, format valide)
    if (fields.lettre.files && fields.lettre.files.length > 0 && !isFileAllowed(fields.lettre.files[0])) {
      showError('candidatureLettre', 'Format de lettre non autorisé. Utilisez PDF, DOC ou DOCX.');
      valid = false;
    } else clearError('candidatureLettre');

    // Documents complémentaires (idem)
    if (fields.complementaires.files && fields.complementaires.files.length > 0 && !isFileAllowed(fields.complementaires.files[0])) {
      showError('candidatureComplementaires', 'Format non autorisé. Utilisez PDF, DOC ou DOCX.');
      valid = false;
    } else clearError('candidatureComplementaires');

    // Consentement
    if (!fields.consent.checked) {
      showError('candidatureConsent', 'Veuillez accepter le traitement de vos informations.');
      valid = false;
    } else clearError('candidatureConsent');

    return valid;
  }

  function isFileAllowed(file) {
    if (!file || !file.name) return false;
    const name = file.name.toLowerCase();
    return ALLOWED_EXT.some((ext) => name.endsWith(ext));
  }

  /* ------------------------------------------------------------------------
     Dropzones (CV, lettre, complémentaires)
     ------------------------------------------------------------------------ */
  $$('.carrieres-dropzone').forEach((zone) => {
    const input = zone.querySelector('.carrieres-file-input');
    const inner = zone.querySelector('.carrieres-dropzone-inner');
    const fileWrap = zone.querySelector('.carrieres-dropzone-file');
    const fileNameEl = zone.querySelector('.carrieres-dropzone-filename');
    const removeBtn = zone.querySelector('.carrieres-dropzone-remove');

    if (!input) return;

    // Ouvrir le sélecteur au clic / clavier
    zone.addEventListener('click', (e) => {
      if (e.target === removeBtn || removeBtn.contains(e.target)) return;
      input.click();
    });
    zone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });

    // Drag & drop
    ['dragenter', 'dragover'].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.remove('is-dragover');
      });
    });
    zone.addEventListener('drop', (e) => {
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) {
        // Affecter au champ via DataTransfer
        try {
          const dt = new DataTransfer();
          dt.items.add(files[0]);
          input.files = dt.files;
        } catch (err) {
          // Certains navigateurs n'autorisent pas l'affectation : ignorer
        }
        updateFileUI(zone, input, fileNameEl, fileWrap);
      }
    });

    // Sélection via input
    input.addEventListener('change', () => {
      updateFileUI(zone, input, fileNameEl, fileWrap);
    });

    // Suppression
    if (removeBtn) {
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        input.value = '';
        updateFileUI(zone, input, fileNameEl, fileWrap);
      });
    }

    function updateFileUI(zoneEl, inputEl, nameEl, wrapEl) {
      if (inputEl.files && inputEl.files.length > 0) {
        const f = inputEl.files[0];
        zoneEl.classList.add('has-file');
        if (nameEl) nameEl.textContent = f.name;
        if (wrapEl) wrapEl.hidden = false;
        if (inner) inner.hidden = true;
      } else {
        zoneEl.classList.remove('has-file');
        if (nameEl) nameEl.textContent = '';
        if (wrapEl) wrapEl.hidden = true;
        if (inner) inner.hidden = false;
      }
    }
  });

  /* ------------------------------------------------------------------------
     Validation à la volée
     ------------------------------------------------------------------------ */
  function bindLiveValidation(field, fieldId, validator) {
    if (!field) return;
    const evt = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'blur';
    field.addEventListener(evt, () => {
      if (!validator()) {
        // l'erreur est déjà affichée par le validateur
      }
    });
    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) {
        // Revalider pour faire disparaître l'erreur si corrigé
        if (validator()) clearError(fieldId);
      }
    });
  }

  // On reste simple : on ne fait une validation live que sur les champs texte principaux
  bindLiveValidation(fields.nom, 'candidatureNom', () => fields.nom.value.trim().length >= 2);
  bindLiveValidation(fields.prenom, 'candidaturePrenom', () => fields.prenom.value.trim().length >= 2);
  bindLiveValidation(fields.email, 'candidatureEmail', () => EMAIL_REGEX.test(fields.email.value.trim()));
  bindLiveValidation(fields.telephone, 'candidatureTelephone', () => PHONE_REGEX.test(fields.telephone.value.trim()));
  bindLiveValidation(fields.ville, 'candidatureVille', () => fields.ville.value.trim().length > 0);
  bindLiveValidation(fields.domaine, 'candidatureDomaine', () => fields.domaine.value.trim().length > 0);
  bindLiveValidation(fields.consent, 'candidatureConsent', () => fields.consent.checked);

  /* ------------------------------------------------------------------------
     Statut du formulaire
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
     Soumission
     ------------------------------------------------------------------------
     Aucun backend n'est configuré. L'attribut data-endpoint du formulaire est
     vide. Tant qu'il reste vide, on affiche un message honnête (pas de faux
     succès). Pour brancher un backend, définir data-endpoint="URL_DE_TRAITEMENT".
     ------------------------------------------------------------------------ */
  let isSubmitting = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    hideStatus();

    if (!validateAll()) {
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      setStatus(
        'Certains champs sont invalides. Merci de vérifier les informations saisies.',
        'error'
      );
      return;
    }

    const endpoint = (form.dataset.endpoint || '').trim();

    if (!endpoint) {
      setStatus(
        "Le formulaire de candidature n'est pas encore raccordé à un système de transmission. " +
        "Votre candidature n'a pas été envoyée. " +
        "Pour nous joindre dès maintenant, utilisez le téléphone ou l'adresse e-mail indiqués sur la page Contact.",
        'info'
      );
      return;
    }

    // Envoi réel via fetch (FormData pour gérer les fichiers)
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

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      setStatus(
        'Votre candidature a bien été transmise. Nous vous remercions de votre envoi.',
        'success'
      );
      form.reset();
      // Réinitialiser les dropzones
      $$('.carrieres-dropzone').forEach((zone) => {
        zone.classList.remove('has-file');
        const inner = zone.querySelector('.carrieres-dropzone-inner');
        const fileWrap = zone.querySelector('.carrieres-dropzone-file');
        const nameEl = zone.querySelector('.carrieres-dropzone-filename');
        if (inner) inner.hidden = false;
        if (fileWrap) fileWrap.hidden = true;
        if (nameEl) nameEl.textContent = '';
      });
      updateOfferFieldVisibility();
      const hint = document.getElementById('offerFieldHint');
      if (hint) hint.hidden = true;
    } catch (err) {
      setStatus(
        "L'envoi de la candidature a échoué. Merci de réessayer ou de nous contacter par téléphone ou par e-mail.",
        'error'
      );
    } finally {
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Envoyer ma candidature';
      if (submitSpinner) submitSpinner.hidden = true;
    }
  });

  /* ========================================================================
     ANCRES INTERNES — défilement fluide avec offset header
     ======================================================================== */
  function scrollToHash(hash) {
    if (!hash || hash === '#') return false;
    const target = document.querySelector(hash);
    if (!target) return false;

    const headerOffset = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim().replace('px', ''),
      10
    ) || 84;

    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({
      top,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    return true;
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;
      if (scrollToHash(href)) {
        e.preventDefault();
        // Mise à jour du hash sans saut
        if (history.replaceState) {
          history.replaceState(null, '', href);
        }
      }
    });
  });

  // Au chargement, si un hash est présent, positionner correctement
  window.addEventListener('load', () => {
    if (window.location.hash) {
      setTimeout(() => scrollToHash(window.location.hash), 60);
    }
  });

  /* ========================================================================
     INITIALISATION
     ======================================================================== */
  renderOpportunites();

})();