(() => {
  const storageKey = 'thesecurify-reviews-v1';
  const photoSize = 160;
  const maxPhotoBytes = 2 * 1024 * 1024;
  const sampleReviews = [
    {
      id: 'sample-alex', source: 'sample', status: 'published', showEmail: true,
      name: 'Alex Morgan', email: 'alex.morgan@example.com', profileImage: 'assets/images/review-alex.webp',
      description: 'A structured approach to understanding open-source dependencies and compliance requirements. The guidance makes complex software governance concepts easier to understand.'
    },
    {
      id: 'sample-sarah', source: 'sample', status: 'published', showEmail: true,
      name: 'Sarah Mitchell', email: 'sarah.mitchell@example.com', profileImage: 'assets/images/review-sarah.webp',
      description: 'Clear and practical guidance on SBOM management, software component visibility and supply chain transparency.'
    },
    {
      id: 'sample-daniel', source: 'sample', status: 'published', showEmail: true,
      name: 'Daniel Reed', email: 'daniel.reed@example.com', profileImage: 'assets/images/review-daniel.webp',
      description: 'A thoughtful approach to open-source governance, license obligations and building more manageable compliance processes.'
    }
  ];

  const cardElement = (tag, className, text) => {
    const element = document.createElement(tag);
    element.className = className;
    if (text) element.textContent = text;
    return element;
  };

  const maskedEmail = (email) => {
    const at = email.lastIndexOf('@');
    return at > 0 ? `${email[0]}•••${email.slice(at)}` : '';
  };

  const renderReview = (review) => {
    const sample = review.source === 'sample';
    const card = cardElement('article', 'review-card');
    const header = cardElement('div', 'review-card-top');
    const avatar = cardElement('span', 'review-avatar');
    avatar.setAttribute('aria-hidden', 'true');
    const initials = (review.name || '').trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
    avatar.textContent = initials;
    const profileSrc = review.profileImage || review.profileImageUrl || '';
    const safeSrc = sample || /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(profileSrc) || /^https:\/\//.test(profileSrc);
    if (safeSrc && profileSrc) {
      const image = document.createElement('img');
      image.alt = '';
      image.width = image.height = photoSize;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
      image.addEventListener('error', () => image.remove(), { once: true });
      image.src = profileSrc;
      avatar.append(image);
    }
    const identity = cardElement('div', 'review-person');
    const displayEmail = (review.status === 'published' && review.showEmail) ? (review.email || '') : maskedEmail(review.email || '');
    identity.append(cardElement('h3', 'review-name', review.name || ''), cardElement('p', 'review-email', displayEmail));
    const badgeText = sample ? 'Sample Review' : (review.source === 'api' ? 'Verified Review' : 'Local - Pending');
    header.append(avatar, identity, cardElement('span', 'review-badge', badgeText));
    const quote = cardElement('blockquote', 'review-quote');
    const mark = cardElement('span', 'review-quote-mark', '"');
    mark.setAttribute('aria-hidden', 'true');
    quote.append(mark, cardElement('p', 'review-text', review.description || ''));
    card.append(header, quote);
    return card;
  };

  const readSavedReviews = () => {
    const records = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(records)) throw new Error('Invalid review storage.');
    return records;
  };

  const apiBase = () => String(window.SECURIFY_API_BASE || '').replace(/\/$/, '');
  const apiUrl = (p) => apiBase() + p;

  const fetchApprovedReviews = async () => {
    const res = await fetch(apiUrl('/api/reviews?limit=20'), { method: 'GET', headers: { 'Accept': 'application/json' } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) return [];
    return Array.isArray(data.reviews) ? data.reviews : [];
  };

  const readPhoto = async (file) => {
    if (!file) return null;
    const types = ['image/jpeg', 'image/png', 'image/webp'];
    if (file.type && !types.includes(file.type)) throw new Error('Choose a JPG, PNG or WebP image.');
    if (file.size > maxPhotoBytes) throw new Error('Choose an image that is 2 MB or smaller.');

    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const startsWith = (...signature) => signature.every((byte, i) => byte === bytes[i]);
    const signatures = {
      'image/jpeg': startsWith(255, 216, 255),
      'image/png': startsWith(137, 80, 78, 71, 13, 10, 26, 10),
      'image/webp': startsWith(82, 73, 70, 70) && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
    };
    const detectedType = types.find(type => signatures[type]);
    if (!detectedType || (file.type && file.type !== detectedType)) {
      throw new Error('This file is not a readable JPG, PNG or WebP image.');
    }
    const imageFile = file.type ? file : new Blob([file], { type: detectedType });
    const url = URL.createObjectURL(imageFile);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = photoSize;
      const side = Math.min(image.naturalWidth, image.naturalHeight);
      canvas.getContext('2d').drawImage(image,
        (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side,
        0, 0, photoSize, photoSize);
      return { thumbnail: canvas.toDataURL('image/webp', 0.8), imageFile };
    } catch {
      throw new Error('This file is not a readable JPG, PNG or WebP image.');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const saveReview = async (review, file, endpoint) => {
    if (endpoint) {
      let profileImageUrl = '';
      let profileImagePublicId = '';
      if (file) {
        const media = new FormData();
        media.append('file', file, 'review-profile');
        const up = await fetch(apiUrl('/api/media/upload'), { method: 'POST', body: media });
        const upData = await up.json().catch(() => ({}));
        if (!up.ok || !upData.ok) {
          throw new Error((upData && upData.error) || 'Image upload failed. Your entries are preserved.');
        }
        profileImageUrl = upData.media?.url || '';
        profileImagePublicId = upData.media?.publicId || '';
      }

      const payload = {
        name: String(review.name || ''),
        email: String(review.email || ''),
        description: String(review.description || ''),
        consent: Boolean(review.consent),
        showEmail: Boolean(review.showEmail),
        profileImageUrl,
        profileImagePublicId
      };
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) {
        throw new Error((data && data.error) || 'Review could not be sent. Your entries are preserved.');
      }
      return;
    }
    const existing = readSavedReviews();
    if (existing.some(item => typeof item?.email === 'string' && item.email.toLowerCase() === review.email.toLowerCase() &&
      item.description === review.description)) {
      throw new Error('This review is already saved in this browser.');
    }
    existing.push(review);
    localStorage.setItem(storageKey, JSON.stringify(existing));
  };

  const dialog = document.getElementById('review-modal');
  const panel = dialog.querySelector('.review-modal-panel');
  const form = document.getElementById('review-form');
  const trigger = document.querySelector('[data-review-open]');
  const status = document.getElementById('review-status');
  const counter = document.getElementById('review-counter');
  const preview = document.getElementById('review-photo-preview');
  const previewImage = document.getElementById('review-photo-image');
  const submit = document.getElementById('review-submit');
  const viewport = window.visualViewport;
  const endpoint = window.TS_REVIEW_ENDPOINT || (apiBase() ? apiUrl('/api/reviews') : '');
  const { name, email, description, profileImage, consent, showEmail } = form.elements;
  let draftPhoto;
  let submitting = false;
  let backdropPressed = false;

  const renderApproved = (items) => {
    const published = items.map((r) => ({
      ...r,
      source: 'api',
      status: 'published',
      profileImage: r.profileImageUrl || ''
    }));
    document.getElementById('review-list').replaceChildren(...sampleReviews.map(renderReview), ...published.map(renderReview));
  };

  renderApproved([]);
  fetchApprovedReviews().then(renderApproved).catch(() => { /* keep samples */ });

  const refreshLocalReviews = () => {
    const container = document.getElementById('review-local');
    let reviews = [];
    try {
      reviews = readSavedReviews().filter(review => review?.source === 'local-demo' &&
        review.status === 'pending' && typeof review.name === 'string' &&
        typeof review.email === 'string' && typeof review.description === 'string');
    } catch {
      // Public sample reviews remain available if storage is disabled or unreadable.
    }
    document.getElementById('review-local-list').replaceChildren(...reviews.map(renderReview));
    container.hidden = !reviews.length;
  };
  refreshLocalReviews();

  const explanation = document.getElementById('review-modal-description');
  document.getElementById('review-publication').hidden = !endpoint;
  consent.disabled = !endpoint;
  if (endpoint) {
    explanation.textContent = 'Your review will be sent to The Securify for approval before publication.';
  } else {
    document.getElementById('review-email-privacy').textContent = 'Your email is masked in the local preview.';
  }

  const updateCounter = () => { counter.textContent = `${description.value.trim().length} / 1000`; };
  const setStatus = (message, type = '') => {
    status.textContent = message;
    status.className = `form-status review-status ${type}`.trim();
  };
  const showError = (field, error) => {
    document.getElementById(`${field.id}-error`).textContent = error;
    field.classList.toggle('has-error', Boolean(error));
    if (error) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !error;
  };

  const validate = (field) => {
    const value = field.value.trim();
    if (field === consent && !consent.checked) return showError(field, 'Confirm permission before submitting.');
    if (field.required && !value) return showError(field, 'This field is required.');
    if (field === email && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
      return showError(field, 'Enter a valid email address, such as name@example.com.');
    }
    if (field === description && (value.length < 20 || value.length > 1000)) {
      return showError(field, 'Enter a review between 20 and 1000 characters.');
    }
    return showError(field, '');
  };
  const requiredFields = [name, email, description, ...(endpoint ? [consent] : [])];
  for (const field of requiredFields) {
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) validate(field);
    });
  }
  description.addEventListener('input', updateCounter);

  const updatePhoto = () => {
    const file = profileImage.files[0];
    preview.hidden = !file;
    previewImage.hidden = true;
    previewImage.removeAttribute('src');
    showError(profileImage, '');
    const result = readPhoto(file).then(photo => photo || { thumbnail: null }, error => ({ error: error.message }));
    draftPhoto = { file, result };
    const current = draftPhoto;
    result.then(({ thumbnail, error }) => {
      if (draftPhoto !== current) return;
      showError(profileImage, error || '');
      if (thumbnail) {
        previewImage.src = thumbnail;
        previewImage.hidden = false;
      }
    });
    return result;
  };
  profileImage.addEventListener('change', updatePhoto);
  document.getElementById('review-photo-replace').addEventListener('click', () => profileImage.click());
  document.getElementById('review-photo-remove').addEventListener('click', () => {
    profileImage.value = '';
    updatePhoto();
    profileImage.focus({ preventScroll: true });
  });

  const syncViewport = () => {
    if (!viewport) return;
    dialog.style.setProperty('--review-viewport-top', `${viewport.offsetTop}px`);
    dialog.style.setProperty('--review-viewport-height', `${viewport.height}px`);
  };

  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    syncViewport();
    viewport?.addEventListener('resize', syncViewport);
    viewport?.addEventListener('scroll', syncViewport);
    document.body.classList.add('review-modal-open');
    if (!submitting) setStatus('');
    dialog.showModal();
    panel.scrollTop = 0;
    name.focus({ preventScroll: true });
  });
  dialog.querySelectorAll('[data-review-close]').forEach(button => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    viewport?.removeEventListener('resize', syncViewport);
    viewport?.removeEventListener('scroll', syncViewport);
    document.body.classList.remove('review-modal-open');
    trigger.focus({ preventScroll: true });
  });
  dialog.addEventListener('pointerdown', event => { backdropPressed = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (backdropPressed && event.target === dialog) dialog.close();
    backdropPressed = false;
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting) return;
    setStatus('');
    const invalidFields = requiredFields.filter(field => !validate(field));
    if (invalidFields.length) {
      invalidFields[0].focus();
      setStatus('Review the highlighted fields and try again.', 'error');
      return;
    }

    submitting = true;
    submit.disabled = true;
    const file = profileImage.files[0];
    const review = {
      id: globalThis.crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: name.value.trim(),
      email: email.value.trim(),
      description: description.value.trim(),
      consent: Boolean(endpoint && consent.checked),
      showEmail: showEmail.checked,
      status: 'pending',
      source: 'local-demo',
      createdAt: new Date().toISOString()
    };
    try {
      const photo = await (draftPhoto?.file === file && draftPhoto ? draftPhoto.result : updatePhoto());
      if (profileImage.files[0] !== file) {
        setStatus('Your photo selection changed. Submit again to include it.', 'error');
        return;
      }
      if (photo.error) {
        showError(profileImage, photo.error);
        profileImage.focus();
        setStatus('Replace or remove the highlighted image and try again.', 'error');
        return;
      }
      review.profileImage = photo.thumbnail;
      await saveReview(review, photo.imageFile, endpoint);
      form.reset();
      updateCounter();
      updatePhoto();
      refreshLocalReviews();
      setStatus(endpoint ? 'Your review was sent for approval.' :
        'Saved in this browser as pending. Your review is visible only here.', 'success');
    } catch (error) {
      const knownFailure = error.message === 'This review is already saved in this browser.' ||
        error.message === 'Review could not be sent. Your entries are preserved.';
      setStatus(knownFailure ? error.message : 'Your review could not be saved. Your entries are still here.', 'error');
    } finally {
      submitting = false;
      submit.disabled = false;
    }
  });
})();
