(() => {
  const dockStorageKey = 'thesecurify-contact-dock-position-v1';

  const initFooterMap = () => {
    const map = document.getElementById('footer-map');
    if (!map?.dataset.mapSrc || !map.dataset.mapHref) return;
    map.hidden = false;
    const link = document.createElement('a');
    link.className = 'footer-map-link';
    link.href = map.dataset.mapHref;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open in Google Maps';
    const iframe = document.createElement('iframe');
    iframe.src = map.dataset.mapSrc;
    iframe.title = map.dataset.mapTitle || 'THE SECURIFY location map';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.setAttribute('allowfullscreen', '');
    map.textContent = '';
    map.append(iframe, link);
  };

  const initContactDock = () => {
    const dock = document.getElementById('contact-dock');
    if (!dock) return;

    const viewport = window.visualViewport;
    const header = document.querySelector('.site-header');
    let drag = null;
    let position = null;
    let suppressClick = false;

    const place = (left, top) => {
      const bounds = dock.getBoundingClientRect();
      const safe = getComputedStyle(dock, '::before');
      const x = viewport?.offsetLeft || 0;
      const y = viewport?.offsetTop || 0;
      const minX = x + parseFloat(safe.paddingLeft);
      const minY = Math.max(y + parseFloat(safe.paddingTop), header?.getBoundingClientRect().bottom + 8 || 0);
      const maxX = x + (viewport?.width ?? innerWidth) - bounds.width - parseFloat(safe.paddingRight);
      const maxY = y + (viewport?.height ?? innerHeight) - bounds.height - parseFloat(safe.paddingBottom);
      const next = {
        left: Math.max(minX, Math.min(left, maxX)),
        top: Math.max(Math.min(minY, maxY), Math.min(top, maxY))
      };
      dock.style.inset = `${next.top}px auto auto ${next.left}px`;
      return next;
    };

    const constrain = () => {
      if (drag?.moved) return;
      if (position) place(position.left, position.top);
      else if (viewport && (viewport.height < innerHeight - 1 || viewport.width < innerWidth - 1)) {
        place(Infinity, Infinity);
      } else {
        dock.style.removeProperty('inset');
      }
    };

    dock.addEventListener('dragstart', (event) => event.preventDefault());
    dock.addEventListener('pointerdown', (event) => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      const { left, top } = dock.getBoundingClientRect();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left, top, moved: false };
    });

    window.addEventListener('pointermove', (event) => {
      if (drag?.id !== event.pointerId) return;
      const x = event.clientX - drag.x;
      const y = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(x, y) < 5) return;
      if (!drag.moved) {
        drag.moved = true;
        dock.setPointerCapture(event.pointerId);
        dock.classList.add('is-dragging');
      }
      place(drag.left + x, drag.top + y);
    });

    const finishDrag = (event) => {
      if (drag?.id !== event.pointerId) return;
      const finished = drag;
      drag = null;
      dock.classList.remove('is-dragging');
      if (!finished.moved) return;
      suppressClick = true;
      const { left, top } = dock.getBoundingClientRect();
      position = { left, top };
      try {
        localStorage.setItem(dockStorageKey, JSON.stringify(position));
      } catch {
        // The current position still works when browser storage is unavailable.
      }
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    dock.addEventListener('lostpointercapture', finishDrag);
    dock.addEventListener('click', (event) => {
      if (!suppressClick || event.detail === 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    }, { capture: true });

    try {
      const saved = JSON.parse(localStorage.getItem(dockStorageKey));
      if (Number.isFinite(saved?.left) && Number.isFinite(saved?.top)) position = saved;
    } catch {
      // Use the CSS default when browser storage is unavailable.
    }

    // Give links, form controls and diagrams priority at the default dock edge.
    const obstacles = document.querySelectorAll(
      'main a, main button, main input, main textarea, main select, .hero-visual, .evidence-copy p, .signal-list, .consultation-visual, .footer-map iframe'
    );
    let settleTimer;
    const avoidContent = () => {
      if (position || drag || dock.contains(document.activeElement) || dock.matches(':hover')) return;
      if (window.matchMedia('(min-width: 821px)').matches) return;
      const preferred = place(Infinity, Infinity);
      const dockRect = dock.getBoundingClientRect();
      const minTop = Math.max(header?.getBoundingClientRect().bottom || 0, viewport?.offsetTop || 0) + 8;
      const zones = [...obstacles].map((element) => element.getBoundingClientRect()).filter((rect) =>
        rect.height && rect.right > dockRect.left - 6 && rect.left < dockRect.right + 6 &&
        rect.bottom > minTop && rect.top < preferred.top + dockRect.height
      );
      let top = preferred.top;
      // Move up past a collision and check the next candidate against every visible obstacle.
      for (const rect of zones.sort((a, b) => b.top - a.top)) {
        if (top < rect.bottom + 6 && top + dockRect.height > rect.top - 6) {
          top = rect.top - dockRect.height - 6;
        }
      }
      if (top >= minTop && top !== preferred.top) place(preferred.left, top);
    };

    window.addEventListener('resize', () => { constrain(); avoidContent(); });
    viewport?.addEventListener('resize', constrain);
    viewport?.addEventListener('scroll', constrain);
    window.addEventListener('scroll', () => {
      if (position) return;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(avoidContent, 120);
    }, { passive: true });
    constrain();
    avoidContent();
    document.fonts?.ready.then(avoidContent);
  };

  initFooterMap();
  initContactDock();
})();
