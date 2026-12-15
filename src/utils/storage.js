const DB_NAME = 'harsha_tattoos_db';
const DB_VERSION = 1;
const IMAGE_STORE = 'images';
const BOOKING_REF_STORE = 'booking_refs';

const BOOKINGS_KEY = 'harsha_bookings';
const IMAGE_META_KEY = 'harsha_image_slots_meta';
const ADMIN_SESSION_KEY = 'harsha_admin_session';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IMAGE_STORE)) {
        db.createObjectStore(IMAGE_STORE);
      }
      if (!db.objectStoreNames.contains(BOOKING_REF_STORE)) {
        db.createObjectStore(BOOKING_REF_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function putBlob(storeName, key, blob) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getBlob(storeName, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function deleteBlob(storeName, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// --- Website Image Slots (IndexedDB + localStorage metadata) ---

export function getImageSlotsMeta() {
  try {
    return JSON.parse(localStorage.getItem(IMAGE_META_KEY) || '{}');
  } catch {
    return {};
  }
}

export async function saveSiteImage(slotId, file) {
  await putBlob(IMAGE_STORE, slotId, file);
  const meta = getImageSlotsMeta();
  meta[slotId] = {
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(IMAGE_META_KEY, JSON.stringify(meta));
  window.dispatchEvent(new CustomEvent('harsha-images-updated', { detail: { slotId } }));
}

export async function getSiteImageBlob(slotId) {
  return getBlob(IMAGE_STORE, slotId);
}

export async function resetSiteImage(slotId) {
  await deleteBlob(IMAGE_STORE, slotId);
  const meta = getImageSlotsMeta();
  delete meta[slotId];
  localStorage.setItem(IMAGE_META_KEY, JSON.stringify(meta));
  window.dispatchEvent(new CustomEvent('harsha-images-updated', { detail: { slotId } }));
}

// --- Bookings (localStorage + IndexedDB for reference images) ---

export function getBookings() {
  try {
    return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
  } catch {
    return [];
  }
}

export async function saveBooking(booking, refFile = null) {
  const bookings = getBookings();
  const id = `bk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const record = {
    id,
    name: booking.name,
    email: booking.email,
    phone: booking.phone,
    style: booking.style,
    size: booking.size,
    placement: booking.placement,
    concept: booking.concept,
    hasRefImage: Boolean(refFile),
    refImageName: refFile ? refFile.name : '',
    createdAt: new Date().toISOString(),
    status: 'Pending',
  };

  if (refFile) {
    await putBlob(BOOKING_REF_STORE, id, refFile);
  }

  localStorage.setItem(BOOKINGS_KEY, JSON.stringify([record, ...bookings]));
  return record;
}

export function updateBookingStatus(id, status) {
  const bookings = getBookings();
  const updated = bookings.map((b) => (b.id === id ? { ...b, status } : b));
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
  return updated;
}

export async function getBookingRefBlob(bookingId) {
  return getBlob(BOOKING_REF_STORE, bookingId);
}

// --- Single-Admin Session (sessionStorage) ---

export function isAdminAuthenticated() {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed?.authenticated);
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(identifier) {
  sessionStorage.setItem(
    ADMIN_SESSION_KEY,
    JSON.stringify({
      authenticated: true,
      identifier,
      loginAt: new Date().toISOString(),
    })
  );
}

export function clearAdminSession() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}
