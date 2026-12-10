(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const HISTORY_KEY = 'mealScan.history.v2';
  const PROFILE_KEY = 'mealScan.profile.v2';
  const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
  let selectedImage = null;
  let previewUrl = null;
  let history = read(HISTORY_KEY, []);
  let profile = read(PROFILE_KEY, { allergies: '', preferences: '' });

  function read(key, fallback) {
    try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; }
    catch { return fallback; }
  }
  function persist() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      return true;
    } catch {
      toast('Device storage is full. Try removing older records or using a smaller photo.');
      return false;
    }
  }
  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }
  function toast(message) {
    const el = $('toast'); el.textContent = message; el.classList.add('show');
    window.clearTimeout(toast.timer); toast.timer = window.setTimeout(() => el.classList.remove('show'), 2600);
  }
  function scrollTo(id) { $(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function makeId() { return window.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(16).slice(2); }

  $('startScan').addEventListener('click', () => scrollTo('scanner'));
  $('viewHistory').addEventListener('click', () => scrollTo('history'));
  $('foodImage').addEventListener('change', event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) { toast('Choose a JPG, PNG or WEBP image.'); event.target.value = ''; return; }
    if (file.size > MAX_IMAGE_BYTES) { toast('That image is larger than 8 MB. Choose a smaller photo.'); event.target.value = ''; return; }
    selectedImage = file;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    $('imagePreview').src = previewUrl;
    $('imagePreview').hidden = false;
    $('saveScan').disabled = false;
  });

  $('saveScan').addEventListener('click', async () => {
    if (!selectedImage) return;
    const name = $('foodName').value.trim() || 'Untitled food record';
    const notes = $('foodNotes').value.trim();
    $('saveScan').disabled = true;
    try {
      const dataUrl = await compressImage(selectedImage);
      const item = { id: makeId(), name, notes, createdAt: new Date().toISOString(), image: dataUrl };
      history.unshift(item);
      history = history.slice(0, 25);
      if (!persist()) { history.shift(); return; }
      renderHistory();
      $('foodName').value = ''; $('foodNotes').value = '';
      $('foodImage').value = ''; selectedImage = null;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = null; $('imagePreview').src = ''; $('imagePreview').hidden = true;
      toast('Food record saved on this device.');
      scrollTo('history');
    } catch (error) {
      console.error(error); toast('Could not save this photo. Try another image.');
    } finally { $('saveScan').disabled = !selectedImage; }
  });

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      const url = URL.createObjectURL(file);
      image.onload = () => {
        const scale = Math.min(1, 900 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        if (!context) { URL.revokeObjectURL(url); reject(new Error('Canvas unavailable')); return; }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.76));
      };
      image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image could not be read')); };
      image.src = url;
    });
  }

  function renderHistory() {
    const container = $('historyList');
    if (!history.length) {
      container.innerHTML = '<div class="empty-card"><span>◷</span><b>Your journal starts here.</b><p>Save your first food record and it will appear in this space.</p></div>';
      return;
    }
    container.innerHTML = history.map(item => `
      <article class="history-card">
        ${item.image ? `<img src="${item.image}" alt="Photo of ${escapeHTML(item.name)}" loading="lazy">` : '<div class="no-photo">✳</div>'}
        <div class="history-card-body"><strong>${escapeHTML(item.name)}</strong><p>${escapeHTML(new Date(item.createdAt).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}))}</p><button type="button" data-record="${escapeHTML(item.id)}">View record →</button></div>
      </article>`).join('');
    container.querySelectorAll('[data-record]').forEach(button => button.addEventListener('click', () => openRecord(button.dataset.record)));
  }

  function openRecord(id) {
    const item = history.find(entry => entry.id === id);
    if (!item) return;
    $('recordDetails').innerHTML = `
      <p class="eyebrow dark">FOOD JOURNAL ENTRY</p><h2>${escapeHTML(item.name)}</h2>
      ${item.image ? `<img class="record-photo" src="${item.image}" alt="Photo of ${escapeHTML(item.name)}">` : ''}
      <p class="muted">${escapeHTML(new Date(item.createdAt).toLocaleString())}</p>
      <p class="record-copy">${escapeHTML(item.notes || 'No additional notes were added.')}</p>
      <p class="tiny-note">This is a saved journal entry, not an AI food identification or nutrition report.</p>
      <button class="text-link" id="deleteRecord" type="button">Delete this record</button>`;
    $('recordDialog').showModal();
    $('deleteRecord').addEventListener('click', () => {
      history = history.filter(entry => entry.id !== id);
      persist(); renderHistory(); $('recordDialog').close(); toast('Record deleted.');
    });
  }
  $('closeRecord').addEventListener('click', () => $('recordDialog').close());
  $('clearHistory').addEventListener('click', () => {
    if (!history.length) return;
    if (window.confirm('Delete all food journal records from this device?')) {
      history = []; persist(); renderHistory(); toast('Journal cleared.');
    }
  });

  function showProfile() {
    $('allergies').value = profile.allergies || '';
    $('preferences').value = profile.preferences || '';
    $('profileDialog').showModal();
  }
  ['openProfile','editProfile','navProfile'].forEach(id => $(id).addEventListener('click', showProfile));
  $('profileForm').addEventListener('submit', event => {
    if (event.submitter?.value !== 'save') return;
    event.preventDefault();
    profile = { allergies: $('allergies').value.trim(), preferences: $('preferences').value.trim() };
    if (!persist()) return;
    updateProfileSummary(); $('profileDialog').close(); toast('Food profile saved.');
  });
  function updateProfileSummary() {
    const parts = [];
    if (profile.allergies) parts.push('Allergies noted: ' + profile.allergies);
    if (profile.preferences) parts.push('Preferences: ' + profile.preferences);
    $('profileSummary').textContent = parts.join(' · ') || 'Add allergies and dietary preferences to your private profile.';
  }

  document.querySelectorAll('.mobile-nav a').forEach(link => link.addEventListener('click', () => {
    document.querySelectorAll('.mobile-nav a').forEach(item => item.classList.remove('active'));
    link.classList.add('active');
  }));
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline support unavailable:', error)));
  renderHistory(); updateProfileSummary();
})();