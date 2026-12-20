
// MELODY WORLD — Firestore Protected User Data + IndexedDB MP3 Audio Store + Non-Sensitive UI Preferences

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from './firebase.js';

const DB_NAME = 'melody_world_uploads_db';
const DB_STORE = 'audio_files';
const ALLOWED_LANGUAGES = [
  'Telugu',
  'English',
  'Hindi',
  'Tamil',
  'Malayalam',
  'Kannada',
  'Punjabi',
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('LocalStorage write warning:', err);
  }
}

function normalizeLanguage(lang) {
  return ALLOWED_LANGUAGES.includes(lang) ? lang : 'English';
}

function isValidFirestoreId(id) {
  return typeof id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

function sanitizeSongIds(songIds) {
  if (!Array.isArray(songIds)) return [];

  const seen = new Set();
  const out = [];

  for (const id of songIds) {
    if (isValidFirestoreId(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);

      if (out.length >= 200) break;
    }
  }

  return out;
}

// Ensure verified user profile exists in Firestore (/users/{uid})
export async function ensureFirestoreUserProfile(
  firebaseUser,
  preferredLanguage = 'English'
) {
  const uid = firebaseUser.uid;
  const path = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let snap;

  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap && snap.exists()) {
    const data = snap.data();

    return {
      uid: data.uid || uid,
      name: data.name || firebaseUser.displayName || 'Listener',
      email: data.email || firebaseUser.email || '',
      photoURL: data.photoURL || firebaseUser.photoURL || '',
      favoriteLanguage: normalizeLanguage(data.favoriteLanguage),
      favoriteArtists: sanitizeSongIds(data.favoriteArtists),
      favoriteHeroes: sanitizeSongIds(data.favoriteHeroes),
      totalPlays:
        typeof data.totalPlays === 'number' ? data.totalPlays : 0,
      emailVerified: Boolean(firebaseUser.emailVerified),
    };
  }

  const displayName = (
    firebaseUser.displayName ||
    firebaseUser.email?.split('@')[0] ||
    'Listener'
  ).slice(0, 100);

  const email = (firebaseUser.email || '').slice(0, 200);
  const photoURL = (firebaseUser.photoURL || '').slice(0, 500);
  const favoriteLanguage = normalizeLanguage(preferredLanguage);

  const profilePayload = {
    uid,
    name: displayName,
    email,
    photoURL,
    favoriteLanguage,
    favoriteArtists: [],
    favoriteHeroes: [],
    totalPlays: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(userRef, profilePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    uid,
    name: displayName,
    email,
    photoURL,
    favoriteLanguage,
    favoriteArtists: [],
    favoriteHeroes: [],
    totalPlays: 0,
    emailVerified: Boolean(firebaseUser.emailVerified),
  };
}

// Update user profile and music preferences
export async function updateFirestoreUserProfile(
  uid,
  {
    name,
    photoURL,
    favoriteLanguage,
    favoriteArtists,
    favoriteHeroes,
  }
) {
  const path = `users/${uid}`;

  const cleanName = (name || '').trim().slice(0, 100);
  const cleanPhoto = (photoURL || '').trim().slice(0, 500);
  const cleanLang = normalizeLanguage(favoriteLanguage);

  const cleanArtists = sanitizeSongIds(favoriteArtists);
  const cleanHeroes = sanitizeSongIds(favoriteHeroes);

  try {
    await updateDoc(doc(db, 'users', uid), {
      name: cleanName,
      photoURL: cleanPhoto,
      favoriteLanguage: cleanLang,
      favoriteArtists: cleanArtists,
      favoriteHeroes: cleanHeroes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return {
    name: cleanName,
    photoURL: cleanPhoto,
    favoriteLanguage: cleanLang,
    favoriteArtists: cleanArtists,
    favoriteHeroes: cleanHeroes,
  };
}

// Protected Favorites (/users/{uid}/favorites/{songId})
export async function getUserFavorites(uid) {
  const path = `users/${uid}/favorites`;

  try {
    const q = query(
      collection(db, 'users', uid, 'favorites'),
      where('ownerId', '==', uid)
    );

    const snap = await getDocs(q);

    const items = snap.docs.map((d) => ({
      songId: d.data().songId,
      ms: d.data().createdAt?.toMillis?.() || 0,
    }));

    items.sort((a, b) => b.ms - a.ms);

    return items.map((i) => i.songId);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function setSongFavoriteInFirestore(
  uid,
  songId,
  shouldBeFavorite
) {
  if (!isValidFirestoreId(uid) || !isValidFirestoreId(songId)) {
    throw new Error('Invalid user or song identifier.');
  }

  const path = `users/${uid}/favorites/${songId}`;
  const favRef = doc(db, 'users', uid, 'favorites', songId);

  if (shouldBeFavorite) {
    try {
      await setDoc(favRef, {
        songId,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await deleteDoc(favRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

// Protected Custom Playlists (/users/{uid}/playlists/{playlistId})
export async function getUserPlaylists(uid) {
  const path = `users/${uid}/playlists`;

  try {
    const q = query(
      collection(db, 'users', uid, 'playlists'),
      where('ownerId', '==', uid)
    );

    const snap = await getDocs(q);

    const list = snap.docs.map((d) => {
      const data = d.data();

      return {
        id: data.id || d.id,
        ownerId: data.ownerId,
        name: data.name,
        description: data.description || '',
        songIds: Array.isArray(data.songIds) ? data.songIds : [],
        createdMs: data.createdAt?.toMillis?.() || 0,
      };
    });

    list.sort((a, b) => b.createdMs - a.createdMs);

    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function createUserPlaylist(
  uid,
  { name, description = '' }
) {
  const cleanName = (name || '').trim().slice(0, 100);

  if (!cleanName) return null;

  const cleanDesc = (description || '').trim().slice(0, 300);

  const playlistId = `pl-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;

  const path = `users/${uid}/playlists/${playlistId}`;

  try {
    await setDoc(doc(db, 'users', uid, 'playlists', playlistId), {
      id: playlistId,
      ownerId: uid,
      name: cleanName,
      description: cleanDesc,
      songIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: playlistId,
    ownerId: uid,
    name: cleanName,
    description: cleanDesc,
    songIds: [],
    createdMs: Date.now(),
  };
}

export async function updatePlaylistSongsInFirestore(
  uid,
  playlistId,
  songIds
) {
  if (!isValidFirestoreId(uid) || !isValidFirestoreId(playlistId)) {
    throw new Error('Invalid playlist identifier.');
  }

  const bounded = sanitizeSongIds(songIds);
  const path = `users/${uid}/playlists/${playlistId}`;

  try {
    await updateDoc(doc(db, 'users', uid, 'playlists', playlistId), {
      songIds: bounded,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return bounded;
}

export async function deleteUserPlaylist(uid, playlistId) {
  const path = `users/${uid}/playlists/${playlistId}`;

  try {
    await deleteDoc(doc(db, 'users', uid, 'playlists', playlistId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Protected Recently Played (/users/{uid}/recent/{songId}) & Play Counter
export async function getUserRecentlyPlayed(uid) {
  const path = `users/${uid}/recent`;

  try {
    const q = query(
      collection(db, 'users', uid, 'recent'),
      where('ownerId', '==', uid)
    );

    const snap = await getDocs(q);

    const items = snap.docs.map((d) => ({
      songId: d.data().songId,
      playedMs: d.data().playedAt?.toMillis?.() || 0,
    }));

    items.sort((a, b) => b.playedMs - a.playedMs);

    return items.slice(0, 30);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function recordUserPlay(uid, songId, nextTotalPlays) {
  if (!isValidFirestoreId(uid) || !isValidFirestoreId(songId)) return;

  const recentPath = `users/${uid}/recent/${songId}`;

  try {
    await setDoc(doc(db, 'users', uid, 'recent', songId), {
      songId,
      ownerId: uid,
      playedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, recentPath);
  }

  const userPath = `users/${uid}`;

  try {
    await updateDoc(doc(db, 'users', uid), {
      totalPlays: Math.max(0, Math.floor(nextTotalPlays)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

// Non-sensitive playback UI preferences (volume, shuffle, repeat)
export function getPreferences(userId) {
  return readJson(`mw_prefs_${userId}`, {
    shuffle: false,
    repeat: 'off',
    volume: 0.8,
  });
}

export function savePreferences(userId, prefs) {
  writeJson(`mw_prefs_${userId}`, prefs);
}

// Uploaded MP3 Metadata + Audio Blob Persistence (IndexedDB)
export function getUploadedTracksMeta(userId) {
  return readJson(`mw_uploads_${userId}`, []);
}

export function saveUploadedTracksMeta(userId, tracks) {
  writeJson(`mw_uploads_${userId}`, tracks);
}

function openAudioDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const req = indexedDB.open(DB_NAME, 1);

    req.onupgradeneeded = () => {
      const database = req.result;

      if (!database.objectStoreNames.contains(DB_STORE)) {
        database.createObjectStore(DB_STORE);
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveUploadedAudioBlob(trackId, blob) {
  try {
    const database = await openAudioDb();

    await new Promise((resolve, reject) => {
      const tx = database.transaction(DB_STORE, 'readwrite');

      tx.objectStore(DB_STORE).put(blob, trackId);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    return true;
  } catch {
    return false;
  }
}

export async function loadUploadedAudioBlob(trackId) {
  try {
    const database = await openAudioDb();

    return await new Promise((resolve, reject) => {
      const tx = database.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get(trackId);

      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteUploadedAudioBlob(trackId) {
  try {
    const database = await openAudioDb();

    await new Promise((resolve, reject) => {
      const tx = database.transaction(DB_STORE, 'readwrite');

      tx.objectStore(DB_STORE).delete(trackId);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}
