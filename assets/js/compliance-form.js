(() => {
  const openBtn = document.getElementById('open-compliance-modal');
  const modal = document.getElementById('compliance-modal');
  const form = document.getElementById('compliance-form');
  if (!openBtn || !modal || !form) return;

  const closeBtn = modal.querySelector('[data-cc-close]');
  const statusEl = modal.querySelector('.cc-status');
  const submitBtn = modal.querySelector('.cc-submit');
  const submitLabel = submitBtn ? submitBtn.querySelector('.cc-submit-label') : null;

  const getError = (name) => modal.querySelector('[data-cc-error-for="' + name + '"]');
  const setError = (name, msg) => {
    const el = getError(name);
    const field = form.elements[name];
    if (el) el.textContent = msg || '';
    if (field && field.setAttribute) {
      if (msg) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
  };
  const clearErrors = () => ['name','email','organization','sector','notes'].forEach((n) => setError(n, ''));

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  function validate() {
    clearErrors();
    let ok = true;
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const organization = form.elements.organization.value.trim();
    const sector = form.elements.sector.value.trim();
    const notes = form.elements.notes.value.trim();

    if (!name) { setError('name', 'Name is required.'); ok = false; }
    if (!email) { setError('email', 'Email is required.'); ok = false; }
    else if (!isEmail(email)) { setError('email', 'Enter a valid email address.'); ok = false; }
    if (!organization) { setError('organization', 'Organization is required.'); ok = false; }
    if (!sector) { setError('sector', 'Please select a sector.'); ok = false; }
    if (notes.length > 2000) { setError('notes', 'Notes must be 2000 characters or fewer.'); ok = false; }
    return ok;
  }

  function setStatus(msg, type) {
    if (!statusEl) return;
    statusEl.textContent = msg || '';
    statusEl.className = 'cc-status' + (type ? ' cc-status-' + type : '');
  }

  function setLoading(loading) {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.setAttribute('aria-busy', loading ? 'true' : 'false');
    if (submitLabel) submitLabel.textContent = loading ? 'Sending...' : 'Submit request';
  }

  function openModal() {
    setStatus('', '');
    clearErrors();
    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
    const first = form.elements.name;
    if (first) first.focus({ preventScroll: true });
  }

  function closeModal() {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
    openBtn.focus({ preventScroll: true });
  }

  openBtn.addEventListener('click', (e) => { e.preventDefault(); openModal(); });
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeModal();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('', '');
    if (!validate()) {
      setStatus('Please fix the highlighted fields.', 'error');
      const firstInvalid = modal.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const payload = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      organization: form.elements.organization.value.trim(),
      sector: form.elements.sector.value.trim(),
      notes: form.elements.notes.value.trim()
    };

    setLoading(true);
    try {
      const base = String(window.SECURIFY_API_BASE || '').replace(/\/$/, '');
      const resp = await fetch(base + '/api/compliance-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        const msg = (data && data.error) ? data.error : 'Something went wrong. Please try again.';
        setStatus(msg, 'error');
        return;
      }
      form.reset();
      clearErrors();
      setStatus('Thank you. Your request has been received and a confirmation email has been sent.', 'success');
    } catch (err) {
      setStatus('Unable to send right now. Please check your connection and try again.', 'error');
    } finally {
      setLoading(false);
    }
  });
})();
