import { users, places as seedPlaces } from './mock.js';

const els = {
  map: document.getElementById('map'),
  q: document.getElementById('q'),
  btnClear: document.getElementById('btnClear'),
  btnAdd: document.getElementById('btnAdd'),
  chips: document.getElementById('chips'),

  sheet: document.getElementById('sheet'),
  sheetHandle: document.getElementById('sheetHandle'),
  placeName: document.getElementById('placeName'),
  placeAddr: document.getElementById('placeAddr'),
  btnSave: document.getElementById('btnSave'),
  savedBy: document.getElementById('savedBy'),
  savedByTxt: document.getElementById('savedByTxt'),
  tags: document.getElementById('tags'),
  note: document.getElementById('note'),
  btnOpenMaps: document.getElementById('btnOpenMaps'),
  btnEdit: document.getElementById('btnEdit'),

  toast: document.getElementById('toast'),

  btnFriends: document.getElementById('btnFriends'),
  friendsModal: document.getElementById('friendsModal'),
  btnCloseFriends: document.getElementById('btnCloseFriends'),
  friendsList: document.getElementById('friendsList'),

  editModal: document.getElementById('editModal'),
  btnCloseEdit: document.getElementById('btnCloseEdit'),
  fName: document.getElementById('fName'),
  fTags: document.getElementById('fTags'),
  fNote: document.getElementById('fNote'),
  btnSaveEdit: document.getElementById('btnSaveEdit'),
  btnCancelEdit: document.getElementById('btnCancelEdit'),
};

const STORAGE_KEY = 'leresto-proto:v1';

function loadPlaces() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedPlaces;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return seedPlaces;
    return parsed;
  } catch {
    return seedPlaces;
  }
}

function savePlaces() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.places));
}

const state = {
  filter: 'all', // all|friends|me
  me: 'me',
  places: loadPlaces(),
  selectedId: null,
  query: '',
};

const map = L.map('map', { zoomControl: true });
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);
map.setView([48.2082, 16.3738], 12);

const markers = new Map();

function userById(id) {
  return users.find(u => u.id === id) || users[0];
}

function toast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => els.toast.classList.add('hidden'), 1600);
}

function computeVisiblePlaces() {
  const q = state.query.trim().toLowerCase();
  return state.places.filter(p => {
    if (state.filter === 'me' && p.owner !== state.me) return false;
    if (state.filter === 'friends' && p.owner === state.me) return false;
    if (q) {
      const hay = `${p.title} ${p.address} ${(p.tags||[]).join(' ')} ${p.note||''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function syncMarkers() {
  const visible = computeVisiblePlaces();
  const visibleIds = new Set(visible.map(p => p.id));

  for (const [id, m] of markers.entries()) {
    if (!visibleIds.has(id)) {
      map.removeLayer(m);
      markers.delete(id);
    }
  }

  for (const p of visible) {
    if (markers.has(p.id)) continue;
    const owner = userById(p.owner);

    const icon = L.divIcon({
      className: 'lr-pin',
      html: `
        <div class="lr-pin__bubble" style="border-color:${owner.color};">
          <div class="lr-pin__avatar" style="background:${owner.color}22;color:#0b1220">${owner.initials}</div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36],
    });

    const m = L.marker([p.lat, p.lng], { icon }).addTo(map);
    m.on('click', () => selectPlace(p.id, true));
    markers.set(p.id, m);
  }
}

function selectPlace(id, pan) {
  const p = state.places.find(x => x.id === id);
  if (!p) return;
  state.selectedId = id;

  els.placeName.textContent = p.title;
  els.placeAddr.textContent = p.address || '';

  // saved by
  els.savedBy.innerHTML = '';
  const sb = Array.from(new Set(p.savedBy || [p.owner]));
  sb.slice(0, 6).forEach(uid => {
    const u = userById(uid);
    const d = document.createElement('div');
    d.className = 'ava';
    d.style.background = '#fff';
    d.style.boxShadow = `0 0 0 3px ${u.color}22`;
    d.textContent = u.initials;
    els.savedBy.appendChild(d);
  });
  els.savedByTxt.textContent = sb.length === 1 ? `Ajouté par ${userById(sb[0]).name}` : `Sauvegardé par ${sb.length} amis`;

  // tags
  els.tags.innerHTML = '';
  (p.tags || []).slice(0, 8).forEach(t => {
    const s = document.createElement('span');
    s.className = 'tag';
    s.textContent = t;
    els.tags.appendChild(s);
  });

  els.note.textContent = p.note || '—';

  els.btnSave.textContent = (p.savedBy || []).includes(state.me) ? 'Saved' : 'Save';

  if (pan) {
    map.panTo([p.lat, p.lng], { animate: true, duration: 0.35 });
  }
  setSheet('mid');
}

function setSheet(mode) {
  els.sheet.classList.remove('sheet--peek', 'sheet--mid', 'sheet--full');
  els.sheet.classList.add(`sheet--${mode}`);
}

// Sheet gestures (simple): tap handle cycles
els.sheetHandle.addEventListener('click', () => {
  if (els.sheet.classList.contains('sheet--peek')) setSheet('mid');
  else if (els.sheet.classList.contains('sheet--mid')) setSheet('full');
  else setSheet('peek');
});

// Chips
els.chips.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-filter]');
  if (!btn) return;
  state.filter = btn.getAttribute('data-filter');
  for (const b of els.chips.querySelectorAll('.chip')) b.classList.remove('chip--active');
  btn.classList.add('chip--active');
  syncMarkers();
  toast(state.filter === 'all' ? 'Tout' : state.filter === 'me' ? 'Tes lieux' : 'Lieux des amis');
});

// Search
els.q.addEventListener('input', () => {
  state.query = els.q.value;
  syncMarkers();
});

els.btnClear.addEventListener('click', () => {
  els.q.value = '';
  state.query = '';
  syncMarkers();
});

// Add pin at center (prototype)
els.btnAdd.addEventListener('click', () => {
  const c = map.getCenter();
  const id = crypto.randomUUID();
  const p = {
    id,
    title: 'New place',
    address: 'Edit details…',
    lat: c.lat,
    lng: c.lng,
    tags: ['new'],
    note: '',
    owner: state.me,
    savedBy: [state.me],
  };
  state.places.unshift(p);
  savePlaces();
  syncMarkers();
  selectPlace(id, true);
  openEdit();
});

// Friends modal (mock)
els.btnFriends.addEventListener('click', () => {
  renderFriends();
  els.friendsModal.classList.remove('hidden');
});

els.btnCloseFriends.addEventListener('click', () => els.friendsModal.classList.add('hidden'));
els.friendsModal.addEventListener('click', (e) => { if (e.target === els.friendsModal) els.friendsModal.classList.add('hidden'); });

function renderFriends() {
  els.friendsList.innerHTML = '';
  users.filter(u => u.id !== 'me').forEach(u => {
    const d = document.createElement('div');
    d.className = 'friend';
    d.innerHTML = `
      <div class="friend__left">
        <div class="ava" style="box-shadow:0 0 0 3px ${u.color}22">${u.initials}</div>
        <div>
          <div class="friend__name">${u.name}</div>
          <div class="friend__meta">Mutual friend · mock</div>
        </div>
      </div>
      <button class="btn btn--ghost" type="button">View pins</button>
    `;
    d.querySelector('button').addEventListener('click', () => {
      els.friendsModal.classList.add('hidden');
      // zoom to first place by that friend
      const p = state.places.find(p => p.owner === u.id);
      if (p) {
        map.setView([p.lat, p.lng], 14);
        selectPlace(p.id, true);
      } else {
        toast('No pins yet (mock)');
      }
    });
    els.friendsList.appendChild(d);
  });
}

// Save toggles "savedBy" for me
els.btnSave.addEventListener('click', () => {
  const p = state.places.find(x => x.id === state.selectedId);
  if (!p) return;
  p.savedBy = p.savedBy || [];
  const i = p.savedBy.indexOf(state.me);
  if (i >= 0) p.savedBy.splice(i, 1);
  else p.savedBy.unshift(state.me);
  savePlaces();
  selectPlace(p.id, false);
  toast(i >= 0 ? 'Removed' : 'Saved');
});

els.btnOpenMaps.addEventListener('click', () => {
  const p = state.places.find(x => x.id === state.selectedId);
  if (!p) return;
  const url = `https://maps.apple.com/?ll=${encodeURIComponent(p.lat+','+p.lng)}&q=${encodeURIComponent(p.title)}`;
  window.open(url, '_blank');
});

els.btnEdit.addEventListener('click', () => openEdit());

function openEdit() {
  const p = state.places.find(x => x.id === state.selectedId);
  if (!p) return;
  els.fName.value = p.title;
  els.fTags.value = (p.tags || []).join(', ');
  els.fNote.value = p.note || '';
  els.editModal.classList.remove('hidden');
  setTimeout(() => els.fName.focus(), 50);
}

function closeEdit() {
  els.editModal.classList.add('hidden');
}

els.btnCloseEdit.addEventListener('click', closeEdit);
els.btnCancelEdit.addEventListener('click', closeEdit);
els.editModal.addEventListener('click', (e) => { if (e.target === els.editModal) closeEdit(); });

els.btnSaveEdit.addEventListener('click', () => {
  const p = state.places.find(x => x.id === state.selectedId);
  if (!p) return;
  p.title = els.fName.value.trim() || p.title;
  p.tags = els.fTags.value.split(',').map(s => s.trim()).filter(Boolean);
  p.note = els.fNote.value.trim();
  savePlaces();
  selectPlace(p.id, false);
  closeEdit();
  toast('Updated');
});

// Inject pin styles for Leaflet divIcon
const style = document.createElement('style');
style.textContent = `
  .lr-pin { background: transparent; border: none; }
  .lr-pin__bubble { width: 34px; height: 34px; border-radius: 16px 16px 16px 2px; background: rgba(255,255,255,0.95); border: 2px solid rgba(14,165,164,0.35); box-shadow: 0 10px 30px rgba(2,6,23,0.18); transform: rotate(0deg); display:grid; place-items:center; }
  .lr-pin__avatar { width: 22px; height: 22px; border-radius: 999px; display:grid; place-items:center; font-weight: 900; font-size: 10px; }
`;
document.head.appendChild(style);

// init
syncMarkers();
setSheet('peek');
// select first place for nice first impression
if (state.places[0]) selectPlace(state.places[0].id, false);

// Resize fix
window.addEventListener('resize', () => setTimeout(() => map.invalidateSize(), 60), { passive: true });
