(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const contactEmail = 'thesecurify@gmail.com';
  const navConfig = {
    idleDelay: 2500,
    topThreshold: 80,
    letterSwapDuration: 360,
    letterSwapInterval: 30
  };
  const links = Array.from(nav?.querySelectorAll('.nav-link') ?? []);
  const isMenuOpen = () => toggle?.getAttribute('aria-expanded') === 'true';

  let idleTimer;
  let scrollFrame;
  let lastScrollY = Math.max(0, window.scrollY);
  let pointerOverHeader = false;
  let activePointer;

  const canHideHeader = () => window.scrollY > navConfig.topThreshold &&
    !pointerOverHeader && activePointer === undefined && !isMenuOpen() &&
    !header.querySelector(':focus-visible');

  const refreshHeader = () => {
    if (!header) return;
    clearTimeout(idleTimer);
    header.classList.remove('is-idle-hidden');
    header.classList.toggle('scrolled', window.scrollY > 10);
    if (canHideHeader()) {
      idleTimer = setTimeout(() => {
        if (canHideHeader()) header.classList.add('is-idle-hidden');
      }, navConfig.idleDelay);
    }
  };

  if (header) {
    window.addEventListener('scroll', () => {
      if (scrollFrame !== undefined) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = undefined;
        const scrollY = Math.max(0, window.scrollY);
        if (scrollY === lastScrollY) return;
        lastScrollY = scrollY;
        refreshHeader();
      });
    }, { passive: true });

    const setPointerOverHeader = (event) => {
      if (event.pointerType !== 'mouse') return;
      pointerOverHeader = event.type === 'pointerenter';
      refreshHeader();
    };
    header.addEventListener('pointerenter', setPointerOverHeader);
    header.addEventListener('pointerleave', setPointerOverHeader);
    header.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary) return;
      activePointer = event.pointerId;
      refreshHeader();
    }, { passive: true });
    const releasePointer = (event) => {
      if (event.pointerId !== activePointer) return;
      activePointer = undefined;
      refreshHeader();
    };
    window.addEventListener('pointerup', releasePointer, { passive: true });
    window.addEventListener('pointercancel', releasePointer, { passive: true });
    header.addEventListener('focusin', refreshHeader);
    header.addEventListener('focusout', () => requestAnimationFrame(refreshHeader));
    window.addEventListener('blur', () => {
      activePointer = undefined;
      pointerOverHeader = false;
      refreshHeader();
    });
    window.addEventListener('pageshow', refreshHeader);
    refreshHeader();
  }

  let activeSwap;
  const stopLetterSwap = () => {
    if (!activeSwap) return;
    cancelAnimationFrame(activeSwap.frame);
    activeSwap.label.classList.remove('is-swapping');
    delete activeSwap.visual.dataset.letters;
    activeSwap = undefined;
  };

  links.forEach((link) => {
    const text = link.textContent;
    const letters = Array.from(text, (character) => {
      const alphabet = /[A-Z]/.test(character) ? 'AEFHIKLNRTVXYZ' :
        /[a-z]/.test(character) ? 'aceilnorstuvxz' : '';
      return { character, alphabet: alphabet.replace(character, '') };
    });
    const label = document.createElement('span');
    label.className = 'nav-swap-label';
    const original = document.createElement('span');
    original.className = 'nav-swap-original';
    original.textContent = text;
    const visual = document.createElement('span');
    visual.className = 'nav-swap-visual';
    visual.setAttribute('aria-hidden', 'true');
    label.append(original, visual);
    link.replaceChildren(label);

    const start = () => {
      if (reduceMotion.matches || activeSwap?.label === label) return;
      stopLetterSwap();
      const started = performance.now();
      let lastUpdate = -navConfig.letterSwapInterval;
      const render = (now) => {
        const elapsed = Math.max(0, now - started);
        if (elapsed >= navConfig.letterSwapDuration) {
          stopLetterSwap();
          return;
        }
        if (elapsed - lastUpdate >= navConfig.letterSwapInterval) {
          const resolved = Math.floor(elapsed / navConfig.letterSwapDuration * letters.length);
          visual.dataset.letters = letters.map(({ character, alphabet }, index) => {
            if (index < resolved || !alphabet) return character;
            return alphabet[Math.floor(Math.random() * alphabet.length)];
          }).join('');
          lastUpdate = elapsed;
        }
        activeSwap.frame = requestAnimationFrame(render);
      };
      label.classList.add('is-swapping');
      activeSwap = { label, visual };
      render(started);
    };

    const stop = () => {
      if (activeSwap?.label === label) stopLetterSwap();
    };
    link.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') start();
    });
    link.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') stop();
    });
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) start();
    });
    link.addEventListener('blur', stop);
  });
  reduceMotion.addEventListener('change', stopLetterSwap);
  window.addEventListener('pagehide', () => {
    stopLetterSwap();
    clearTimeout(idleTimer);
    cancelAnimationFrame(scrollFrame);
    scrollFrame = undefined;
    activePointer = undefined;
    pointerOverHeader = false;
  });

  const setMenu = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    refreshHeader();
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      setMenu(!isMenuOpen());
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a[href]')) setMenu(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isMenuOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });
  }


  const pageLink = links.find((link) => link.getAttribute('aria-current') === 'page');
  const currentPath = () => location.pathname.replace(/\/$/, '/index.html');

  const sectionFor = (hash) => {
    try {
      return hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    } catch {
      return null;
    }
  };

  const updateCurrent = () => {
    const hash = location.hash;
    const sectionLink = hash && hash !== '#top' && links.find((link) =>
      link.pathname.replace(/\/$/, '/index.html') === currentPath() && link.hash === hash
    );
    links.forEach((link) => link.removeAttribute('aria-current'));
    (sectionLink || pageLink)?.setAttribute('aria-current', sectionLink ? 'location' : 'page');
  };

  if (header && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--measured-header', `${header.offsetHeight}px`);
    }).observe(header);
  }

  const scrollToSection = (target, behavior) => {
    if (target === document.body) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    target.scrollIntoView({ block: 'start', behavior });
  };

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    if (link.origin !== location.origin ||
        link.pathname.replace(/\/$/, '/index.html') !== currentPath() ||
        link.search !== location.search) return;
    const target = sectionFor(link.hash);
    if (!target) return;

    event.preventDefault();
    refreshHeader();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    updateCurrent();
    requestAnimationFrame(() => {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      scrollToSection(target, reduceMotion.matches ? 'instant' : 'smooth');
    });
  });

  const initialHash = location.hash;
  if (initialHash) {
    const alignInitialAnchor = () => {
      document.fonts.ready.then(() => requestAnimationFrame(() => {
        const target = sectionFor(initialHash);
        if (target && location.hash === initialHash) scrollToSection(target, 'instant');
      }));
    };
    if (document.readyState === 'complete') alignInitialAnchor();
    else window.addEventListener('load', alignInitialAnchor, { once: true });
  }
  window.addEventListener('hashchange', updateCurrent);
  window.addEventListener('popstate', updateCurrent);
  updateCurrent();

  document.querySelectorAll('[data-accordion]').forEach((accordion) => {
    const buttons = Array.from(accordion.querySelectorAll('.faq-question'));
    buttons.forEach((button) => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      if (!panel) return;
      panel.hidden = true;
      button.addEventListener('click', () => {
        const isExpanded = button.getAttribute('aria-expanded') === 'true';
        buttons.forEach((other) => {
          const otherPanel = document.getElementById(other.getAttribute('aria-controls'));
          other.setAttribute('aria-expanded', 'false');
          if (otherPanel) {
            otherPanel.classList.remove('is-open');
            otherPanel.hidden = true;
          }
        });
        if (!isExpanded) {
          button.setAttribute('aria-expanded', 'true');
          panel.hidden = false;
          requestAnimationFrame(() => panel.classList.add('is-open'));
        }
      });
    });
  });

  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if (reveals.length) {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      reveals.forEach((element) => element.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
      reveals.forEach((element) => observer.observe(element));
    }
  }

  const form = document.getElementById('contact-form');
  if (form) {
    const status = form.querySelector('.form-status');
    const fields = Array.from(form.querySelectorAll('input, select, textarea'));

    const getErrorElement = (field) => form.querySelector('[data-error-for="' + field.id + '"]');
    const showError = (field, message) => {
      const element = getErrorElement(field);
      if (element) element.textContent = message;
      field.classList.toggle('has-error', Boolean(message));
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    };

    const validateField = (field) => {
      const value = field.value.trim();
      if (field.hasAttribute('required') && !value) {
        showError(field, 'This field is required. Add a value or remove the request.');
        return false;
      }
      if (field.type === 'email' && value) {
        const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        if (!valid) {
          showError(field, 'Enter a valid email address, such as name@company.com.');
          return false;
        }
      }
      showError(field, '');
      return true;
    };

    fields.forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('has-error')) validateField(field);
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let valid = true;
      fields.forEach((field) => {
        if (!validateField(field)) valid = false;
      });

      if (!valid) {
        if (status) {
          status.textContent = 'Review the highlighted fields, then send the inquiry again.';
          status.className = 'form-status error';
        }
        const firstInvalid = fields.find((field) => field.classList.contains('has-error'));
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const company = String(data.get('company') || '').trim();
      const interest = String(data.get('interest') || '').trim();
      const message = String(data.get('message') || '').trim();
      const subject = encodeURIComponent('THE SECURIFY inquiry' + (interest ? ' — ' + interest : ''));
      const body = encodeURIComponent(
        'Name: ' + name + '\n' +
        'Work email: ' + email + '\n' +
        'Company: ' + (company || '-') + '\n' +
        'Interest: ' + (interest || '-') + '\n\n' +
        'Message:\n' + message
      );
      const mailto = 'mailto:' + contactEmail + '?subject=' + subject + '&body=' + body;

      if (status) {
        status.textContent = 'Opening your email client with the message details. If nothing opens, email ' + contactEmail + ' directly.';
        status.className = 'form-status success';
      }
      window.location.href = mailto;
      form.reset();
    });
  }
})();


  // Compliance Explorer
  (function () {
    var industrySel = document.getElementById('explorer-industry');
    var areaSel = document.getElementById('explorer-area');
    var typeSel = document.getElementById('explorer-type');
    var regEl = document.getElementById('explorer-regulation');
    if (!industrySel || !areaSel || !typeSel || !regEl) return;

    var DATA = {
      telecom: { label: 'Telecommunications', authority: 'Department of Telecommunications (DoT) / CERT-In', applicability: 'Telecom entities and network providers subject to DoT oversight.', regulations: ['DoT Telecom Cyber Security Rules, 2024 (as amended)', 'CERT-In Directions'], focus: 'Network security, cyber resilience and regulatory compliance.' },
      banking: { label: 'Banking & Financial Services', authority: 'Reserve Bank of India (RBI) / CERT-In', applicability: 'Banks and regulated financial institutions under RBI supervision.', regulations: ['Applicable RBI Cybersecurity & IT Governance Directions', 'DPDP Act'], focus: 'IT risk management, security audits and financial data protection.' },
      'capital-markets': { label: 'Capital Markets', authority: 'Securities and Exchange Board of India (SEBI)', applicability: 'Recognised market infrastructure institutions, intermediaries and regulated market participants.', regulations: ['SEBI Cybersecurity & Cyber Resilience Framework (CSCRF)'], focus: 'Cyber audits, vulnerability management and security governance.' },
      insurance: { label: 'Insurance', authority: 'Insurance Regulatory and Development Authority of India (IRDAI) / CERT-In', applicability: 'Insurers, intermediaries and regulated insurance entities.', regulations: ['IRDAI Information & Cyber Security Guidelines', 'DPDP Act'], focus: 'Information security, privacy and cyber risk management.' },
      fintech: { label: 'Fintech & Digital Payments', authority: 'RBI / PCI Security Standards Council', applicability: 'Payment aggregators, gateways, fintechs and entities handling payment data.', regulations: ['Applicable RBI Payment Security Directions', 'PCI DSS'], focus: 'Secure transactions, payment security and regulatory compliance.' },
      'it-saas': { label: 'IT, ITES & SaaS', authority: 'CERT-In / MeitY / International Standards Bodies', applicability: 'IT/ITES and SaaS providers handling customer, personal or regulated data.', regulations: ['CERT-In Directions', 'DPDP Act', 'ISO 27001', 'SOC 2'], focus: 'Information security, data privacy and audit readiness.' },
      healthcare: { label: 'Healthcare & Pharmaceuticals', authority: 'MeitY (DPDP) / CERT-In / International Standards Bodies', applicability: 'Healthcare providers, pharma companies and health-tech platforms processing health or personal data.', regulations: ['DPDP Act', 'CERT-In Directions', 'ISO 27001'], focus: 'Patient data protection, privacy and cybersecurity.' },
      manufacturing: { label: 'Manufacturing & Automotive', authority: 'CERT-In / International Standards Bodies', applicability: 'Manufacturers, OEMs and operators of industrial or connected systems.', regulations: ['CERT-In Directions', 'IEC 62443', 'ISO/SAE 21434'], focus: 'Industrial security, connected systems and supply chain risk.' },
      energy: { label: 'Energy, Power & Utilities', authority: 'Central Electricity Authority (CEA) / CERT-In', applicability: 'Power sector entities and critical utility infrastructure operators.', regulations: ['Applicable CEA Cybersecurity Guidelines', 'CERT-In Directions'], focus: 'Critical infrastructure security and operational resilience.' },
      government: { label: 'Government & Public Sector', authority: 'MeitY / CERT-In / Government Authorities', applicability: 'Government departments, public sector bodies and critical digital infrastructure.', regulations: ['IT Act', 'CERT-In Government Security Guidelines'], focus: 'Digital infrastructure protection and cybersecurity governance.' },
      ecommerce: { label: 'E-commerce & Retail', authority: 'MeitY (DPDP) / PCI SSC / CERT-In', applicability: 'E-commerce platforms and retailers handling customer and payment data.', regulations: ['DPDP Act', 'Applicable IT Rules', 'PCI DSS'], focus: 'Customer privacy, payment security and digital trust.' },
      ai: { label: 'AI & Emerging Technologies', authority: 'International Standards Bodies / CERT-In / NIST', applicability: 'Organisations developing, deploying or procuring AI and emerging-technology systems.', regulations: ['ISO 42001', 'CERT-In AI Security Auditing Guidelines', 'NIST AI RMF'], focus: 'Responsible AI, model governance and AI security.' },
      education: { label: 'Education & EdTech', authority: 'MeitY (DPDP) / CERT-In / International Standards Bodies', applicability: 'Educational institutions and EdTech platforms processing student or personal data.', regulations: ['DPDP Act', 'CERT-In Directions', 'ISO 27001'], focus: 'Student data privacy and secure learning platforms.' },
      logistics: { label: 'Logistics, Transportation & Digital Platforms', authority: 'MeitY (DPDP) / CERT-In', applicability: 'Logistics, transport and digital platform operators handling operational and personal data.', regulations: ['DPDP Act', 'CERT-In Directions', 'Applicable IT Rules'], focus: 'Supply chain security, digital resilience and data protection.' }
    };

    var AREA = {
      cybersecurity: { label: 'Cybersecurity', service: 'Cybersecurity risk assessment, controls review and audit readiness support.' },
      privacy: { label: 'Data Privacy', service: 'Data privacy assessment, DPDP readiness and privacy governance implementation.' },
      'ai-governance': { label: 'AI Governance', service: 'AI governance framework, model risk assessment and responsible AI compliance support.' },
      'supply-chain': { label: 'Software Supply Chain', service: 'SBOM management, open-source compliance and software supply chain security advisory.' }
    };

    var TYPE = {
      mandatory: { label: 'Mandatory', note: 'Mandatory (subject to notification, applicability and effective dates)' , obligationPrefix: 'Meet mandated requirements including' },
      conditional: { label: 'Conditional', note: 'Conditional (applies based on classification, thresholds or activity)', obligationPrefix: 'Address applicable requirements where triggered, including' },
      recommended: { label: 'Recommended', note: 'Recommended (good practice / certification readiness; not universally mandatory)', obligationPrefix: 'Adopt recognised best practices such as' }
    };

    var OBLIGATIONS = {
      cybersecurity: ['Establish security governance, risk management and defined technical controls.', 'Implement monitoring, incident response and periodic security testing.', 'Maintain evidence, reporting and audit readiness for applicable regulators.'],
      privacy: ['Map personal data flows and define lawful processing and notice practices.', 'Implement privacy controls, retention, access and breach-response processes.', 'Maintain records and readiness for data protection obligations and audits.'],
      'ai-governance': ['Define AI governance, accountability and acceptable-use policies.', 'Assess model risks, data controls, security and human oversight mechanisms.', 'Document controls and evidence for responsible AI and assurance reviews.'],
      'supply-chain': ['Maintain software/component inventory and SBOMs across critical products.', 'Assess open-source/license obligations and third-party supply chain risk.', 'Operationalise remediation, versioning and evidence for customer/regulator requests.']
    };

    function pickRegulation(d, area, type) {
      if (type === 'recommended') {
        if (area === 'ai-governance') return 'ISO 42001 / NIST AI RMF (responsible AI best practice)';
        if (area === 'supply-chain') return 'ISO 27001 / SBOM best practices (SPDX, CycloneDX)';
        if (area === 'privacy') return 'ISO 27701 / DPDP-aligned privacy program (best practice)';
        return 'ISO 27001 / IEC 62443 (security best practice)';
      }
      if (area === 'privacy') {
        var dp = d.regulations.filter(function (r) { return /DPDP|Privacy|Data Protection|IT Rules/i.test(r); });
        if (dp.length) return dp.join(', ');
      }
      if (area === 'ai-governance') {
        var ai = d.regulations.filter(function (r) { return /AI|ISO 42001|NIST/i.test(r); });
        if (ai.length) return ai.join(', ');
        return 'CERT-In security directions plus ISO 42001 / NIST AI RMF for AI governance';
      }
      if (area === 'supply-chain') {
        var sc = d.regulations.filter(function (r) { return /CERT-In|ISO 27001|IEC 62443|ISO\/SAE|SBOM/i.test(r); });
        if (sc.length) return sc.join(', ');
        return d.regulations.join(', ');
      }
      return d.regulations.join(', ');
    }

    function render() {
      var d = DATA[industrySel.value] || DATA.telecom;
      var a = AREA[areaSel.value] || AREA.cybersecurity;
      var t = TYPE[typeSel.value] || TYPE.mandatory;
      document.getElementById('explorer-regulation').textContent = pickRegulation(d, areaSel.value, typeSel.value);
      document.getElementById('explorer-authority').textContent = d.authority;
      document.getElementById('explorer-applicability').textContent = d.applicability + ' (Confirm applicability for your organisation.)';
      document.getElementById('explorer-reqtype').textContent = t.note;
      var obs = OBLIGATIONS[areaSel.value] || OBLIGATIONS.cybersecurity;
      var list = document.getElementById('explorer-obligations');
      list.innerHTML = '';
      var items = [t.obligationPrefix + ' ' + d.focus.toLowerCase().replace(/\.$/, '') + '.'].concat(obs);
      items.forEach(function (text) { var li = document.createElement('li'); li.textContent = text; list.appendChild(li); });
      document.getElementById('explorer-service').textContent = a.service + ' Tailored for ' + d.label.toLowerCase() + '.';
      var cta = document.getElementById('explorer-cta');
      var msg = 'Hello Securify, I would like a compliance assessment. Industry: ' + d.label + '; Area: ' + a.label + '; Requirement type: ' + t.label + '.';
      cta.setAttribute('href', '#contact');
      cta.dataset.explorerMessage = msg;
    }

    [industrySel, areaSel, typeSel].forEach(function (el) { el.addEventListener('change', render); });
    render();

    // Prefill contact message when CTA clicked
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-explorer-message]');
      if (t) {
        var msg = t.dataset.explorerMessage;
        var box = document.getElementById('message');
        var interest = document.getElementById('interest');
        if (interest) interest.value = 'Indian Regulatory Compliance';
        if (box && !box.value.trim()) box.value = msg;
      }
      var focusBtn = e.target.closest('[data-explorer-focus]');
      if (focusBtn) {
        setTimeout(function () { if (industrySel) industrySel.focus({ preventScroll: false }); }, 250);
      }
    });
  })();
