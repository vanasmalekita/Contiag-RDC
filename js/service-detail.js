(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Année footer
  const yearEl = document.getElementById('year');
  if (yearEl && !yearEl.textContent.trim()) yearEl.textContent = new Date().getFullYear();

  /* ========================================================================
     BASE DE DONNÉES DES SERVICES (Contenu textuel et visuel)
     ======================================================================== */
  const servicesData = {
    recrutement: {
      num: "01",
      title: "Recrutement & Placement",
      eyebrow: "Identification des compétences",
      lead: "Un domaine d'intervention consacré à l'identification, à la recherche et au placement de profils professionnels correspondant aux besoins exprimés par les organisations.",
      img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1200&q=80",
      body: `
        <p>Le recrutement et le placement constituent l'un des cœurs d'activité de Continental Interim Agency (CONTIAG). Ce domaine vise à créer un pont fiable entre les organisations en quête de compétences spécifiques et les professionnels à la recherche de nouvelles opportunités.</p>
        <p>Nous accompagnons les entreprises dans la formalisation de leurs besoins en personnel, l'identification des profils pertinents et la mise en relation structurée. Pour les candidats, cela représente un accès à des opportunités professionnelles correspondant à leur parcours et à leurs ambitions.</p>
      `,
      points: [
        "Identification des besoins en compétences",
        "Recherche et sélection de profils",
        "Mise en relation entreprise / candidat",
        "Accompagnement au placement"
      ],
      faq: [
        { q: "Comment se déroule la mise en relation ?", a: "Nous étudions le besoin de l'entreprise, puis nous recherchons les profils correspondants dans notre réseau ou via des actions de sourcing ciblées." },
        { q: "Les candidats peuvent-ils postuler directement ?", a: "Oui, les candidats peuvent déposer leur CV via notre espace Carrières. Nous étudions les profils en fonction des besoins exprimés par nos clients." }
      ]
    },
    interim: {
      num: "02",
      title: "Intérim & Mise à disposition",
      eyebrow: "Réactivité et flexibilité",
      lead: "Des solutions liées aux besoins de personnel temporaire et à la mise à disposition de ressources humaines adaptées aux besoins des organisations.",
      img: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
      body: `
        <p>Face à des besoins ponctuels ou à des variations d'activité, les organisations doivent parfois mobiliser rapidement des ressources. C'est dans ce contexte que s'inscrit notre domaine d'intervention lié à l'intérim et à la mise à disposition de personnel.</p>
        <p>CONTIAG accompagne les entreprises en proposant des solutions flexibles pour faire face à des besoins temporaires en personnel, tout en assurant un cadre professionnel pour les collaborateurs mobilisés.</p>
      `,
      points: [
        "Réponse aux besoins ponctuels",
        "Mobilisation de personnel qualifié",
        "Solutions flexibles et adaptées",
        "Gestion de la relation de travail"
      ],
      faq: [
        { q: "Qu'est-ce que la mise à disposition de personnel ?", a: "Il s'agit de mettre à la disposition d'une entreprise cliente des collaborateurs pour une mission ou une durée déterminée, sous un cadre contractuel approprié." },
        { q: "Dans quels cas faire appel à l'intérim ?", a: "L'intérim est souvent utilisé pour remplacer un collaborateur absent, faire face à un pic d'activité ou tester un profil avant un recrutement permanent." }
      ]
    },
    gestion: {
      num: "03",
      title: "Gestion du personnel",
      eyebrow: "Accompagnement administratif",
      lead: "Un domaine consacré aux activités liées à la gestion et à l'accompagnement des ressources humaines au sein des organisations.",
      img: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
      body: `
        <p>La gestion du personnel englobe un ensemble de démarches administratives et organisationnelles visant à encadrer et accompagner les collaborateurs au sein d'une structure.</p>
        <p>Dans le cadre de ses activités, CONTIAG intervient pour soutenir les organisations dans la gestion de leurs ressources humaines, leur permettant ainsi de se concentrer sur leur cœur de métier tout en assurant un suivi professionnel de leurs équipes.</p>
      `,
      points: [
        "Accompagnement des équipes",
        "Suivi administratif des ressources",
        "Gestion des contrats de travail",
        "Relation employeur / collaborateur"
      ],
      faq: [
        { q: "Qu'inclut la gestion du personnel ?", a: "Cela peut inclure le suivi administratif des dossiers, la gestion des contrats, l'accompagnement des collaborateurs et la mise en conformité avec les obligations de base." },
        { q: "Est-ce adapté aux petites entreprises ?", a: "Oui, les TPE et PME peuvent y trouver un soutien pour structurer leur gestion RH sans nécessairement internaliser toutes les compétences." }
      ]
    },
    'sous-traitance': {
      num: "04",
      title: "Sous-traitance",
      eyebrow: "Externalisation opérationnelle",
      lead: "L'accompagnement des organisations dans leurs besoins d'externalisation de certaines activités et de mobilisation de ressources adaptées.",
      img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
      body: `
        <p>La sous-traitance consiste pour une organisation à confier une partie de ses activités ou de ses processus à un partenaire externe. Cela lui permet de bénéficier d'une expertise spécifique, de réduire ses coûts de structure ou de gagner en agilité.</p>
        <p>CONTIAG accompagne les entreprises dans cette démarche en mobilisant les ressources nécessaires pour assurer la continuité des activités externalisées, dans le respect des exigences opérationnelles.</p>
      `,
      points: [
        "Externalisation d'activités",
        "Mobilisation de ressources dédiées",
        "Continuité de service",
        "Adaptation aux besoins de l'entreprise"
      ],
      faq: [
        { q: "Quelles activités peuvent être sous-traitées ?", a: "De manière générale, les activités support (nettoyage, logistique, gestion administrative) sont souvent concernées. Chaque cas est étudié selon les besoins spécifiques." },
        { q: "Comment se passe le pilotage ?", a: "Un cadre clair est défini en amont avec l'entreprise cliente pour préciser les niveaux de service attendus et les modalités de suivi." }
      ]
    },
    paie: {
      num: "05",
      title: "Gestion de la paie",
      eyebrow: "Rigueur et conformité",
      lead: "Un domaine d'intervention lié à la gestion des éléments administratifs relatifs à la rémunération du personnel.",
      img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
      body: `
        <p>La gestion de la paie est un processus essentiel qui requiert rigueur et exactitude. Elle vise à assurer le calcul et le versement des rémunérations, tout en veillant au respect des obligations administratives et sociales.</p>
        <p>Notre domaine d'intervention lié à la paie vise à accompagner les organisations dans le traitement de ces éléments, leur permettant de sécuriser cette démarche auprès de leurs collaborateurs.</p>
      `,
      points: [
        "Traitement administratif de la paie",
        "Suivi des obligations associées",
        "Sécurisation des processus",
        "Accompagnement de l'entreprise"
      ],
      faq: [
        { q: "Pourquoi externaliser la paie ?", a: "Cela permet de réduire les risques d'erreurs, de gagner du temps sur les tâches administratives et de bénéficier d'un traitement régulier et structuré." },
        { q: "Les données sont-elles confidentielles ?", a: "Oui, la confidentialité des données relatives à la rémunération est un principe fondamental dans le traitement de cette activité." }
      ]
    },
    formation: {
      num: "06",
      title: "Formation",
      eyebrow: "Développement des compétences",
      lead: "Un domaine consacré à la formation et au développement des compétences professionnelles.",
      img: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80",
      body: `
        <p>Le développement des compétences est un levier essentiel pour la performance des organisations et l'évolution des parcours professionnels. La formation permet aux collaborateurs d'acquérir de nouvelles aptitudes ou de renforcer celles qu'ils possèdent déjà.</p>
        <p>Ce domaine d'intervention s'inscrit dans une logique d'accompagnement des structures qui souhaitent renforcer les compétences de leurs équipes ou préparer leurs collaborateurs à de nouveaux enjeux professionnels.</p>
      `,
      points: [
        "Renforcement des compétences",
        "Accompagnement des parcours",
        "Adaptation aux exigences métiers",
        "Développement des potentiels"
      ],
      faq: [
        { q: "Quels types de formations sont proposés ?", a: "Les formations dépendent des besoins exprimés. Elles peuvent concerner des compétences techniques, des aptitudes comportementales ou des domaines spécifiques." },
        { q: "Comment est évalué le besoin de formation ?", a: "Un échange préalable permet d'identifier les attentes de l'entreprise et de proposer un contenu adapté aux profils concernés." }
      ]
    },
    conseil: {
      num: "07",
      title: "Consultation technique",
      eyebrow: "Expertise et assistance",
      lead: "Un domaine d'intervention identifié dans les activités de CONTIAG, relatif à la consultation et à l'accompagnement technique.",
      img: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80",
      body: `
        <p>La consultation technique vise à apporter une assistance spécialisée et un regard expert sur des problématiques spécifiques rencontrées par les organisations.</p>
        <p>Dans le cadre de ses activités, CONTIAG peut intervenir pour accompagner des structures dans l'analyse de leurs besoins techniques et la recherche de solutions adaptées, en s'appuyant sur les compétences appropriées.</p>
      `,
      points: [
        "Assistance technique spécialisée",
        "Analyse des besoins",
        "Recherche de solutions",
        "Accompagnement des projets"
      ],
      faq: [
        { q: "Qu'entendez-vous par technique ?", a: "Cela peut concerner l'assistance à la mise en œuvre de processus, l'organisation d'activités ou le soutien à des projets nécessitant une expertise particulière." },
        { q: "Comment se déroule une consultation ?", a: "Elle commence par une phase d'écoute et d'analyse, suivie d'une proposition d'accompagnement ou de solutions adaptées." }
      ]
    },
    nettoyage: {
      num: "08",
      title: "Nettoyage & Services associés",
      eyebrow: "Qualité des environnements",
      lead: "Des activités liées au nettoyage et aux services associés destinés aux environnements professionnels.",
      img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=80",
      body: `
        <p>Le nettoyage et les services associés participent à la qualité des environnements de travail et à l'image que les organisations renvoient à leurs collaborateurs, clients et partenaires.</p>
        <p>Ces activités, identifiées dans les domaines d'intervention de CONTIAG, complètent l'offre de services aux entreprises en proposant des prestations visant à maintenir des espaces professionnels propres et accueillants.</p>
      `,
      points: [
        "Prestations de nettoyage",
        "Entretien des espaces professionnels",
        "Services associés",
        "Qualité des environnements"
      ],
      faq: [
        { q: "Ces services concernent-ils tous types de bâtiments ?", a: "Ils s'adressent principalement aux environnements professionnels (bureaux, locaux d'activité, espaces d'accueil), selon les besoins identifiés." },
        { q: "Peut-on combiner ce service avec d'autres ?", a: "Oui, il est possible d'associer cette prestation à d'autres services (comme la sous-traitance) dans le cadre d'un besoin global." }
      ]
    }
  };

  /* ========================================================================
     LOGIQUE D'INJECTION
     ======================================================================== */
  const urlParams = new URLSearchParams(window.location.search);
  const serviceId = urlParams.get('id') || 'recrutement'; // Service par défaut
  const data = servicesData[serviceId] || servicesData['recrutement'];

  // Mise à jour du titre de la page
  document.title = `${data.title} — CONTIAG`;

  // Injection du Hero
  document.getElementById('sd-hero-title').textContent = data.title;
  document.getElementById('sd-hero-lead').textContent = data.lead;
  document.getElementById('sd-hero-eyebrow').textContent = data.eyebrow;
  document.getElementById('sd-breadcrumb-current').textContent = data.title;
  document.getElementById('sd-hero-badge-num').textContent = data.num;

  const heroImg = document.getElementById('sd-hero-img');
  heroImg.src = data.img;
  heroImg.alt = `Illustration pour le service : ${data.title}`;

  // Injection du Corps de texte
  document.getElementById('sd-content-body').innerHTML = data.body;

  // Injection des points clés (aside)
  const pointsList = document.getElementById('sd-aside-points');
  data.points.forEach(point => {
    const li = document.createElement('li');
    li.textContent = point;
    pointsList.appendChild(li);
  });

  // Injection de la FAQ
  const faqGrid = document.getElementById('sd-faq-grid');
  data.faq.forEach(item => {
    const div = document.createElement('div');
    div.className = 'sd-faq-item reveal';
    div.innerHTML = `<h4>${item.q}</h4><p>${item.a}</p>`;
    faqGrid.appendChild(div);
  });

  // Injection des "Autres services" (exclure le service actuel)
  const othersGrid = document.getElementById('sd-others-grid');
  Object.keys(servicesData).forEach(key => {
    if (key === serviceId) return; // Ne pas s'afficher soi-même
    
    const s = servicesData[key];
    const a = document.createElement('a');
    a.href = `service.html?id=${key}`;
    a.className = 'sd-other-card reveal';
    
    // Raccourcir la description pour la carte
    const shortDesc = s.lead.length > 80 ? s.lead.substring(0, 80) + '...' : s.lead;
    
    a.innerHTML = `
      <span class="num">${s.num}</span>
      <h4>${s.title}</h4>
      <p>${shortDesc}</p>
      <span class="arrow">→</span>
    `;
    othersGrid.appendChild(a);
  });

  // Réinitialiser les animations pour les éléments injectés dynamiquement
  setTimeout(() => {
    document.querySelectorAll('.reveal:not(.is-visible)').forEach(el => {
      el.classList.add('is-visible');
    });
  }, 100);

})();