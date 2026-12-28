document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Menú móvil
  const toggle = document.querySelector('.nav-toggle');
  const topbar = document.querySelector('.topbar');
  if (toggle && topbar) {
    const setOpen = (open) => {
      topbar.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    topbar.querySelectorAll('.nav-links a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  // 2. Formulario de contacto: correo y WhatsApp con el resumen
  const form = document.getElementById('form-contacto');
  if (form) {
    const WA = 'https://wa.me/573167483852';
    const val = (n) => (form.elements[n] ? String(form.elements[n].value || '').trim() : '');
    const radio = (n) => {
      const el = form.querySelector('input[name="' + n + '"]:checked');
      return el ? el.value : '';
    };
    const summary = () => {
      const lines = ['Hola, quiero solicitar una propuesta o diagnóstico.', '', 'Soy: ' + radio('soy'), 'Necesito: ' + radio('activar')];
      if (val('nombre')) lines.push('Nombre: ' + val('nombre'));
      if (val('empresa')) lines.push('Empresa o marca: ' + val('empresa'));
      if (val('correo')) lines.push('Correo: ' + val('correo'));
      if (val('telefono')) lines.push('Teléfono: ' + val('telefono'));
      if (val('mensaje')) lines.push('', 'Mensaje: ' + val('mensaje'));
      return lines.join('\n');
    };
    const wa = document.getElementById('wa-resumen');
    const status = document.getElementById('form-status');
    const refresh = () => { if (wa) wa.href = WA + '?text=' + encodeURIComponent(summary()); };
    form.addEventListener('input', refresh);
    form.addEventListener('change', refresh);
    // Preselección desde la URL: contacto.html?soy=creador
    const pre = new URLSearchParams(location.search).get('soy');
    if (pre === 'creador') { const r = form.querySelector('input[name="soy"][value="Creador"]'); if (r) r.checked = true; }
    refresh();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const subject = 'Solicitud de propuesta' + (val('nombre') ? ' - ' + val('nombre') : '');
      window.location.href = 'mailto:info@ogeagency.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(summary());
      if (status) status.textContent = 'Se abrió tu aplicación de correo con el mensaje listo. Si no ocurrió, escríbenos por WhatsApp.';
    });
  }

  // 3. Efectos de movimiento (solo si la persona no pidió reducirlo)
  if (reduce || !('IntersectionObserver' in window)) return;

  const typeTargets = document.querySelectorAll('.bicolor-display, .mid-banner h2');

  const wrapWords = (el) => {
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        if (!text.trim()) return;
        const frag = document.createDocumentFragment();
        text.split(/(\s+)/).forEach((part) => {
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else if (part.length) {
            const span = document.createElement('span');
            span.className = 'type-word';
            span.textContent = part;
            frag.appendChild(span);
          }
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'IMG') {
        Array.from(node.childNodes).forEach(walk);
      }
    };
    walk(el);
  };

  typeTargets.forEach((el) => wrapWords(el));

  const typeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.type-word').forEach((w, i) => {
          setTimeout(() => w.classList.add('is-visible'), i * 55);
        });
        typeObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );
  typeTargets.forEach((el) => typeObserver.observe(el));

  const cards = document.querySelectorAll('.service-v-card, .detail-card, .case-main-card, .case-strip-card');
  cards.forEach((c) => c.classList.add('scroll-reveal'));

  const cardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        cardObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );
  cards.forEach((c) => cardObserver.observe(c));
});

// 4. Parallax suave en el fondo del Hero (respetando prefers-reduced-motion)
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroBg = document.querySelector('.reload-hero-bg img');
  if (prefersReduced || !heroBg) return;

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const offset = Math.min(window.scrollY * 0.35, 160);
          heroBg.style.setProperty('--parallax-y', `${offset}px`);
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
})();

// 5. Parallax suave en tarjetas de textos y datos
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const parallaxCards = document.querySelectorAll(
    '.hero-stat-white, .hero-stat-glass, .detail-card, .oge-glass-panel, .case-main-card, .case-strip-card'
  );
  parallaxCards.forEach((el) => el.classList.add('parallax-card'));

  const parallaxImgs = document.querySelectorAll(
    '.service-v-card img, .case-main-card img, .case-strip-card img'
  );

  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    parallaxCards.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        const speed = idx % 2 === 0 ? 18 : 26;
        el.style.setProperty('--card-parallax', `${(progress * speed).toFixed(1)}px`);
      }
    });
    parallaxImgs.forEach((img) => {
      const rect = img.parentElement.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        img.style.setProperty('--img-parallax', `${(progress * -28).toFixed(1)}px`);
      }
    });
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
  update();
})();

// 6. Tarjetas Bento interactivas: clic para desplegar + gradiente en oscuras
(() => {
  const detailCards = document.querySelectorAll('.detail-grid-3 .detail-card');
  detailCards.forEach((card) => {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-expanded', 'false');

    const toggle = () => {
      const expanded = card.classList.toggle('is-expanded');
      card.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    };

    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
})();
