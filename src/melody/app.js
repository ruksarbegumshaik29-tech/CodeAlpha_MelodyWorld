// MELODY WORLD ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Vanilla JS Application Controller with Firebase Auth & Protected Firestore Data

import { MelodyAudioEngine } from './audioEngine.js';
import {
  SONGS,
  formatTime,
  getFullAudioUrl,
  getPlayableAudioUrl,
  getPreviewAudioUrl,
  getVerifiedAudioDuration,
  hasVerifiedFullAudio,
} from './data.js';
import { HERO_SONGS, filterHeroSongs } from './heroesData.js';
import {
  loginWithEmail,
  loginWithGoogle,
  logoutFirebase,
  reloadVerifiedUser,
  resendVerificationEmail,
  sendResetPasswordEmail,
  signUpWithEmail,
  subscribeToAuth,
  updateFirebaseAuthProfile,
} from './firebase.js';
import {
  createUserPlaylist,
  deleteUploadedAudioBlob,
  deleteUserPlaylist,
  ensureFirestoreUserProfile,
  getPreferences,
  getUploadedTracksMeta,
  getUserFavorites,
  getUserPlaylists,
  getUserRecentlyPlayed,
  loadUploadedAudioBlob,
  recordUserPlay,
  savePreferences,
  saveUploadedAudioBlob,
  saveUploadedTracksMeta,
  setSongFavoriteInFirestore,
  updateFirestoreUserProfile,
  updatePlaylistSongsInFirestore,
} from './storage.js';
import {
  renderAuthLoading,
  renderHeroesHubResults,
  renderInlineYouTubeDock,
  renderSearchResultsMarkup,
  renderStreamModal,
  renderVerificationGate,
  renderWelcomePage,
  renderWorkspace,
} from './templates.js';
import { MelodyVisualizer } from './visualizer.js';
import { MelodyYouTubeController } from './youtubePlayer.js';

export function bootMelodyWorld() {
  const root = document.getElementById('app');
  if (!root) return;

  const audio = new MelodyAudioEngine();
  const visualizer = new MelodyVisualizer(audio);
  const ytController = new MelodyYouTubeController();

  let streamRoot = document.getElementById('mw-yt-modal-root');
  if (!streamRoot) {
    streamRoot = document.createElement('div');
    streamRoot.id = 'mw-yt-modal-root';
    document.body.appendChild(streamRoot);
  }
  let inlineRoot = document.getElementById('mw-yt-inline-root');
  if (!inlineRoot) {
    inlineRoot = document.createElement('div');
    inlineRoot.id = 'mw-yt-inline-root';
    document.body.appendChild(inlineRoot);
  }
  let renderedStreamSongId = null;
  let renderedInlineSongId = null;
  let ytProgressTimer = null;

  const state = {
    isGuest: false,
    authLoading: true,
    authUser: null,
    user: null,
    publicView: 'welcome',
    authMode: 'login',
    authError: '',
    authSuccess: '',
    authBusy: false,
    showPassword: false,
    isPreviewPlaying: false,
    pendingFavoriteLanguage: 'English',
    authDraft: { name: '', email: '', favoriteLanguage: 'English' },
    profileStatus: null,

    activeView: 'home',
    languageFilter: 'All',
    searchQuery: '',
    heroLanguageFilter: 'All',
    heroCategoryFilter: 'All',
    heroSearchQuery: '',
    activeHeroId: null,
    activeMovieId: null,
    activePlaylistId: null,
    activeArtistId: null,
    mobileMenuOpen: false,
    modal: null,

    favorites: [],
    playlists: [],
    recent: [],
    stats: { totalPlays: 0 },
    uploads: [],
    onlineMovieSongs: [],
    onlineMovieQuery: '',
    onlineMovieSearchStatus: 'idle',
    nonMovieSongs: [],
    nonMovieQuery: '',
    nonMovieSearchStatus: 'idle',

    queueIds: SONGS.map((s) => s.id),
    currentSongId: SONGS[0].id,
    isPlaying: false,
    currentTime: 0,
    duration: SONGS[0].duration,
    shuffle: false,
    repeat: 'off',
    volume: 0.8,
    muted: false,
    playbackSource: 'audio',
    youtubeInlineActive: false,
    streamEmbedError: null,
    youtubeAutoNext: true,
    toast: null,
  };

  function initGuestUser() {
    state.isGuest = true;
    state.authUser = {
      uid: 'guest_listener',
      email: 'guest@melodyworld.app',
      displayName: 'Guest Listener',
      emailVerified: true,
    };
    state.user = {
      uid: 'guest_listener',
      name: 'Guest Listener',
      email: 'guest@melodyworld.app',
      photoURL: '',
      favoriteLanguage: 'Telugu',
      totalPlays: 0,
      emailVerified: true,
    };
    try {
      const rawFavs = localStorage.getItem('mw_guest_favorites');
      state.favorites = rawFavs ? JSON.parse(rawFavs) : [];
    } catch {
      state.favorites = [];
    }
    try {
      const rawPlaylists = localStorage.getItem('mw_guest_playlists');
      state.playlists = rawPlaylists ? JSON.parse(rawPlaylists) : [];
    } catch {
      state.playlists = [];
    }
    state.recent = [];
    state.stats = { totalPlays: 0 };
    state.uploads = [];
    state.queueIds = getPlayableCatalogIds();
  }

  try {
    if (localStorage.getItem('mw_guest_session') === 'true') {
      initGuestUser();
    }
  } catch {
    // ignore storage exceptions
  }

  let toastTimer = null;

  function showToast(message) {
    state.toast = message;
    let el = document.getElementById('mw-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mw-toast';
      el.className =
        'fixed top-20 right-6 z-50 px-4 py-2.5 rounded-xl bg-[#15172b] border border-[#8b5cf6]/50 text-xs sm:text-sm font-medium text-white shadow-xl transition-opacity duration-200';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (el) el.style.opacity = '0';
    }, 2800);
  }

  const PROTECTED_ROUTE_TO_VIEW = {
    discover: 'home',
    home: 'home',
    heroes: 'heroes',
    hero: 'hero',
    languages: 'home',
    playlists: 'home',
    artists: 'home',
    search: 'search',
    favorites: 'favorites',
    favourites: 'favorites',
    recent: 'recent',
    upload: 'upload',
    profile: 'profile',
    playlist: 'playlist',
    artist: 'artist',
  };

  function getRouteParts() {
    const rawHash = (window.location.hash || '').replace(/^#\/?/, '').trim();
    if (rawHash) {
      const [head, ...rest] = rawHash.split('/').filter(Boolean);
      return { token: (head || '').toLowerCase(), param: rest.join('/') };
    }
    const rawPath = (window.location.pathname || '/').replace(/^\/+|\/+$/g, '').trim();
    if (rawPath && rawPath !== 'index.html') {
      const [head, ...rest] = rawPath.split('/').filter(Boolean);
      return { token: (head || '').toLowerCase(), param: rest.join('/') };
    }
    return { token: '', param: '' };
  }

  function setRouteHash(hashPath) {
    const normalized = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
    const targetUrl = window.location.pathname !== '/' ? `/${normalized}` : normalized;
    if (window.location.hash !== normalized || window.location.pathname !== '/') {
      try {
        window.history.replaceState(null, '', targetUrl);
      } catch {
        window.location.hash = normalized;
      }
    }
  }

  function applyRouteGuard(fromNavigationEvent = false) {
    if (state.authLoading) return;
    const { token, param } = getRouteParts();
    const isProtected = Boolean(PROTECTED_ROUTE_TO_VIEW[token]);

    if (state.isGuest && state.user) {
      if (isProtected) {
        const mappedView = PROTECTED_ROUTE_TO_VIEW[token];
        if (mappedView === 'playlist' && param) {
          state.activePlaylistId = param;
          state.activeView = 'playlist';
        } else if (mappedView === 'artist' && param) {
          state.activeArtistId = param;
          state.activeView = 'artist';
        } else if (mappedView === 'hero' && param) {
          state.activeHeroId = param;
          state.activeMovieId = null;
          state.activeView = 'hero';
        } else if (mappedView === 'playlist' && !state.activePlaylistId) {
          state.activeView = 'home';
        } else if (mappedView === 'artist' && !state.activeArtistId) {
          state.activeView = 'home';
        } else if (mappedView === 'hero' && !state.activeHeroId) {
          state.activeView = 'heroes';
        } else {
          state.activeView = mappedView;
        }
      } else {
        state.activeView = 'home';
        setRouteHash('#/discover');
      }
      if (fromNavigationEvent) render();
      return;
    }

    if (!state.authUser) {
      if (isProtected) {
        state.publicView = 'login';
        state.authMode = 'login';
        state.authError = 'Please log in to access Discover, Languages, Playlists, Artists, Favourites, and your Profile.';
        state.authSuccess = '';
        setRouteHash('#/login');
      } else if (token === 'login') {
        state.publicView = 'login';
        state.authMode = 'login';
      } else if (token === 'signup' || token === 'register') {
        state.publicView = 'signup';
        state.authMode = 'signup';
      } else if (token === 'forgot' || token === 'forgot-password') {
        state.publicView = 'forgot';
        state.authMode = 'forgot';
      } else {
        state.publicView = 'welcome';
        state.authMode = 'login';
        if (token && token !== 'welcome') {
          setRouteHash('#/welcome');
        }
      }
      if (fromNavigationEvent) render();
      return;
    }

    if (!state.authUser.emailVerified) {
      if (isProtected) {
        state.authError = 'Please verify your email address before accessing the music dashboard.';
      }
      setRouteHash('#/verify-email');
      if (fromNavigationEvent) render();
      return;
    }

    if (state.user) {
      if (isProtected) {
        const mappedView = PROTECTED_ROUTE_TO_VIEW[token];
        if (mappedView === 'playlist' && param) {
          state.activePlaylistId = param;
          state.activeView = 'playlist';
        } else if (mappedView === 'artist' && param) {
          state.activeArtistId = param;
          state.activeView = 'artist';
        } else if (mappedView === 'hero' && param) {
          state.activeHeroId = param;
          state.activeMovieId = null;
          state.activeView = 'hero';
        } else if (mappedView === 'playlist' && !state.activePlaylistId) {
          state.activeView = 'home';
        } else if (mappedView === 'artist' && !state.activeArtistId) {
          state.activeView = 'home';
        } else if (mappedView === 'hero' && !state.activeHeroId) {
          state.activeView = 'heroes';
        } else {
          state.activeView = mappedView;
        }
      } else {
        state.activeView = 'home';
        setRouteHash('#/discover');
      }
      if (fromNavigationEvent) render();
    }
  }

  function getAllSongs() {
    return [...state.uploads, ...SONGS, ...HERO_SONGS, ...(state.onlineMovieSongs || []), ...(state.nonMovieSongs || [])];
  }

  let onlineMovieSearchTimer = null;
  let onlineMovieSearchController = null;

  function scheduleOnlineMovieSearch(query) {
    const cleanQuery = (query || '').trim();
    clearTimeout(onlineMovieSearchTimer);

    if (onlineMovieSearchController) {
      onlineMovieSearchController.abort();
      onlineMovieSearchController = null;
    }

    if (cleanQuery.length < 2 || state.languageFilter === 'My Uploads') {
      state.onlineMovieSongs = [];
      state.onlineMovieQuery = '';
      state.onlineMovieSearchStatus = 'idle';
      return;
    }

    const supportedLanguages = ['All', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'English'];
    const lang = supportedLanguages.includes(state.languageFilter)
      ? state.languageFilter
      : 'All';


    state.onlineMovieSongs = [];
    state.onlineMovieQuery = cleanQuery;
    state.onlineMovieSearchStatus = 'loading';

    onlineMovieSearchTimer = setTimeout(async () => {
      const controller = new AbortController();
      onlineMovieSearchController = controller;

      try {
        const url = `/api/youtube-search?q=${encodeURIComponent(cleanQuery)}&language=${encodeURIComponent(lang)}`;
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || 'YouTube search failed.');
        }

        const data = await response.json();

        if (
          state.searchQuery.trim() !== cleanQuery ||
          state.languageFilter !== lang
        ) return;

        state.onlineMovieSongs = (data.results || [])
          .filter((video) => video.embeddable === true)
          .map((video) => ({
            id: `youtube-${video.videoId}`,
            title: video.title || 'Unknown Track',
            singer: video.channelTitle || 'YouTube',
            artist: video.channelTitle || 'YouTube',
            musicDirector: 'YouTube',
            movieName: cleanQuery,
            releaseYear: '',
            heroName: 'Various Artists',
            language: 'Unknown',
            category: 'Movie Song',
            previewAudioUrl: '',
            audioUrl: '',
            hasAudioPreview: false,
            youtubeId: video.videoId,
            youtubeVerified: true,
            youtubeUrl: video.watchUrl || `https://www.youtube.com/watch?v=${video.videoId}`,
            artworkUrl: video.thumbnail || '',
            isOnlineYoutubeSong: true,
            isOnlineMovieSong: false,
            isHeroMovieSong: true,
          }));

        state.onlineMovieQuery = cleanQuery;
        state.onlineMovieSearchStatus = 'done';
        syncSearchDomOnly();
      } catch (error) {
        if (error.name === 'AbortError') return;

        console.error('YouTube movie search error:', error);
        state.onlineMovieSongs = [];
        state.onlineMovieQuery = cleanQuery;
        state.onlineMovieSearchStatus = 'error';
        syncSearchDomOnly();
      }
    }, 550);
  }

  let nonMovieSearchController = null;
  async function loadNonMovieSongs() {
    if (nonMovieSearchController) {
      nonMovieSearchController.abort();
    }

    const supportedLanguages = ['Telugu', 'Hindi', 'Tamil', 'Kannada'];
    const language = supportedLanguages.includes(state.languageFilter)
      ? state.languageFilter
      : 'All';

    const query = language === 'Telugu'
      ? 'Telugu independent album non film songs Choosthu Choosthune Rojulu Gadichaye'
      : language === 'All'
        ? 'Telugu independent album songs non film music'
        : `${language} independent album songs non film music`;

    const controller = new AbortController();
    nonMovieSearchController = controller;

    state.nonMovieSongs = [];
    state.nonMovieQuery = query;
    state.nonMovieSearchStatus = 'loading';
    render();

    try {
      const url = `/api/youtube-search?q=${encodeURIComponent(query)}&language=${encodeURIComponent(language)}`;
      const response = await fetch(url, { signal: controller.signal });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Non-Movie search failed.');
      }

      const data = await response.json();

      if (nonMovieSearchController !== controller) return;

      state.nonMovieSongs = (data.results || [])
        .filter((video) => video.embeddable === true)
        .map((video) => ({
          id: `nonmovie-youtube-${video.videoId}`,
          title: video.title || 'Independent Song',
          singer: video.channelTitle || 'YouTube',
          artist: video.channelTitle || 'YouTube',
          musicDirector: 'Independent Music',
          movieName: 'Independent Music',
          releaseYear: '',
          heroName: '',
          language: language === 'All' ? 'Mixed' : language,
          category: 'Non-Movie Song',
          duration: 0,
          year: '',
          previewAudioUrl: '',
          audioUrl: '',
          hasAudioPreview: false,
          youtubeId: video.videoId,
          youtubeVerified: true,
          youtubeUrl: video.watchUrl || `https://www.youtube.com/watch?v=${video.videoId}`,
          artworkUrl: video.thumbnail || '',
          isOnlineYoutubeSong: true,
          isOnlineMovieSong: false,
          isHeroMovieSong: true,
          isDjMix: false,
          isNonMovieSong: true,
        }));

      state.nonMovieSearchStatus = 'done';
    } catch (error) {
      if (error.name === 'AbortError') return;

      console.error('Non-Movie search error:', error);
      state.nonMovieSongs = [];
      state.nonMovieSearchStatus = 'error';
    } finally {
      if (nonMovieSearchController === controller) {
        nonMovieSearchController = null;
        render();
      }
    }
  }
  function getPlayableCatalogIds() {
    return [...state.uploads, ...SONGS].map((s) => s.id);
  }

  function revokeUploadUrls() {
    for (const track of state.uploads) {
      if (track.audioUrl && track.audioUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(track.audioUrl);
        } catch {
          // ignore
        }
      }
    }
  }

  async function hydrateVerifiedUser(fbUser) {
    if (!fbUser || !fbUser.emailVerified) return;

    const pendingLangKey = `mw_lang_pending_${fbUser.uid}`;
    let preferredLang = state.pendingFavoriteLanguage || 'English';
    try {
      const savedLang = localStorage.getItem(pendingLangKey);
      if (savedLang) {
        preferredLang = savedLang;
        localStorage.removeItem(pendingLangKey);
      }
    } catch {
      // ignore storage errors
    }

    try {
      const profile = await ensureFirestoreUserProfile(fbUser, preferredLang);
      const [favorites, playlists, recent] = await Promise.all([
        getUserFavorites(fbUser.uid),
        getUserPlaylists(fbUser.uid),
        getUserRecentlyPlayed(fbUser.uid),
      ]);

      state.user = {
        ...profile,
        photoURL: profile.photoURL || fbUser.photoURL || '',
        emailVerified: true,
      };
      state.favorites = favorites;
      state.playlists = playlists;
      state.recent = recent;
      state.stats = { totalPlays: profile.totalPlays || 0 };
    } catch (error) {
      console.error('Failed to load Firestore profile/library:', error);
      state.user = {
        uid: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Listener',
        email: fbUser.email || '',
        photoURL: fbUser.photoURL || '',
        favoriteLanguage: preferredLang,
        totalPlays: 0,
        emailVerified: true,
      };
      showToast('Could not sync cloud library. Check your Firestore setup.');
    }

    const prefs = getPreferences(fbUser.uid);
    state.shuffle = Boolean(prefs.shuffle);
    state.repeat = prefs.repeat || 'off';
    state.volume = typeof prefs.volume === 'number' ? prefs.volume : 0.8;
    audio.setVolume(state.volume);

    revokeUploadUrls();
    const meta = getUploadedTracksMeta(fbUser.uid);
    const hydratedUploads = [];
    for (const item of meta) {
      const blob = await loadUploadedAudioBlob(item.id);
      if (blob) {
        hydratedUploads.push({
          ...item,
          audioUrl: URL.createObjectURL(blob),
        });
      }
    }
    state.uploads = hydratedUploads;
    state.queueIds = getPlayableCatalogIds();
  }

  function persistPrefs() {
    if (!state.user) return;
    savePreferences(state.user.uid, {
      shuffle: state.shuffle,
      repeat: state.repeat,
      volume: state.volume,
    });
  }

  function recordSongPlayHistory(songId) {
    if (!state.user || !songId) return;
    const filteredRecent = state.recent.filter((r) => r.songId !== songId);
    state.recent = [{ songId, playedMs: Date.now() }, ...filteredRecent].slice(0, 30);
    const nextTotalPlays = (state.stats.totalPlays || 0) + 1;
    state.stats = { totalPlays: nextTotalPlays };

    recordUserPlay(state.user.uid, songId, nextTotalPlays).catch((err) => {
      console.warn('Could not persist play history:', err);
    });
  }

  function stopYtProgressLoop() {
    if (ytProgressTimer) {
      window.clearInterval(ytProgressTimer);
      ytProgressTimer = null;
    }
  }

  function startYtProgressLoop() {
    stopYtProgressLoop();
    ytProgressTimer = window.setInterval(() => {
      if (state.playbackSource !== 'youtube' || !state.isPlaying) return;
      const cur = ytController.getCurrentTime();
      const dur = ytController.getDuration();
      if (dur > 0) {
        state.duration = Math.round(dur);
      }
      state.currentTime = cur;
      updateSeekDomOnly();
    }, 250);
  }

  function isHeroYtVerified(song) {
    return Boolean(song && song.youtubeId && song.youtubeVerified !== false);
  }

  function getNextHeroSongId(songId) {
    const song = HERO_SONGS.find((s) => s.id === songId);
    if (!song) return null;
    const sameContext = HERO_SONGS.filter((s) =>
      song.movieId ? s.movieId === song.movieId : s.heroId === song.heroId
    );
    const baseQueue = sameContext.length > 1 ? sameContext : HERO_SONGS.filter((s) => s.heroId === song.heroId);
    const verifiedQueue = baseQueue.filter((s) => isHeroYtVerified(s));
    const queue = verifiedQueue.length > 1 ? verifiedQueue : baseQueue;
    if (queue.length <= 1) return null;
    const idx = queue.findIndex((s) => s.id === songId);
    return queue[(idx + 1) % queue.length]?.id || null;
  }

  function getDefaultHeroQueue(song) {
    const sameMovie = HERO_SONGS.filter((s) => song.movieId && s.movieId === song.movieId);
    if (sameMovie.length > 1) return sameMovie.map((s) => s.id);
    return HERO_SONGS.filter((s) => s.heroId === song.heroId).map((s) => s.id);
  }

  function playHeroInlineById(songId, customQueueIds = null) {
    const allSongs = getAllSongs();
    const song = allSongs.find((s) => s.id === songId);
    if (!song) return;

    if (Array.isArray(customQueueIds) && customQueueIds.length) {
      state.queueIds = customQueueIds;
    } else if (!state.queueIds.includes(songId)) {
      state.queueIds = getDefaultHeroQueue(song);
    }

    const hasVerifiedYt = isHeroYtVerified(song);

    // Clicking the currently active inline YouTube song toggles Play/Pause seamlessly
    if (
      state.currentSongId === song.id &&
      state.playbackSource === 'youtube' &&
      state.youtubeInlineActive &&
      state.modal?.type !== 'stream-embed'
    ) {
      if (!hasVerifiedYt) {
        showToast('Full-Song Source UNVERIFIED for this track.');
        return;
      }
      if (state.streamEmbedError && state.streamEmbedError.songId === song.id) {
        showToast('Embedding is restricted for this video. Use the official YouTube link in the player.');
        return;
      }
      if (state.isPlaying) {
        state.isPlaying = false;
        ytController.pause();
        stopYtProgressLoop();
      } else {
        state.isPlaying = true;
        ytController.play();
        startYtProgressLoop();
      }
      render();
      return;
    }

    // Stop any previous <audio> or modal YouTube playback and start the new Full Song inline
    audio.pause();
    stopYtProgressLoop();
    if (state.modal?.type === 'stream-embed') {
      ytController.destroy();
      state.modal = null;
      renderedStreamSongId = null;
    }

    state.currentSongId = song.id;
    state.playbackSource = 'youtube';
    state.youtubeInlineActive = true;
    state.isPlaying = hasVerifiedYt;
    state.currentTime = 0;
    state.duration = hasVerifiedYt ? song.duration || 0 : 0;
    if (!hasVerifiedYt) {
      ytController.destroy();
      state.streamEmbedError = {
        songId: song.id,
        code: 100,
        message: 'Full-Song Source UNVERIFIED for this track. Try a verified song or 30s Preview if available.',
      };
      showToast('Full-Song Source UNVERIFIED for this track.');
    } else {
      state.streamEmbedError = null;
    }
    renderedInlineSongId = null;
    recordSongPlayHistory(song.id);
    render();
  }

  function openHeroFullSong(songId) {
    const song = getAllSongs().find((s) => s.id === songId);
    if (!song) return;
    audio.pause();
    stopYtProgressLoop();
    if (state.youtubeInlineActive) {
      ytController.destroy();
      state.youtubeInlineActive = false;
      renderedInlineSongId = null;
    }
    if (!state.queueIds.includes(song.id)) {
      state.queueIds = getDefaultHeroQueue(song);
    }
    const hasVerifiedYt = isHeroYtVerified(song);
    state.currentSongId = song.id;
    state.playbackSource = 'youtube';
    state.isPlaying = hasVerifiedYt;
    state.currentTime = 0;
    state.duration = hasVerifiedYt ? song.duration || 0 : 0;
    if (!hasVerifiedYt) {
      ytController.destroy();
      state.streamEmbedError = {
        songId: song.id,
        code: 100,
        message: 'Full-Song Source UNVERIFIED for this track. Try a verified song or 30s Preview if available.',
      };
      showToast('Full-Song Source UNVERIFIED for this track.');
    } else {
      state.streamEmbedError = null;
    }
    state.modal = { type: 'stream-embed', songId: song.id };
    renderedStreamSongId = null;
    recordSongPlayHistory(song.id);
    render();
  }

  function playFullAudioById(songId, customQueueIds = null) {
    const allSongs = getAllSongs();
    const song = allSongs.find((s) => s.id === songId);
    if (!song) return;

    stopYtProgressLoop();
    if (state.modal?.type === 'stream-embed' || state.youtubeInlineActive) {
      ytController.destroy();
      state.modal = null;
      state.youtubeInlineActive = false;
      state.streamEmbedError = null;
      renderedStreamSongId = null;
      renderedInlineSongId = null;
    }

    const fullUrl = getFullAudioUrl(song);
    if (!fullUrl) {
      audio.pause();
      state.playbackSource = 'audio';
      state.isPlaying = false;
      state.currentSongId = song.id;
      state.currentTime = 0;
      state.duration = getVerifiedAudioDuration(song);
      showToast('Audio playback unavailable for this track.');
      render();
      return;
    }

    if (Array.isArray(customQueueIds) && customQueueIds.length) {
      state.queueIds = customQueueIds;
    } else if (!state.queueIds.includes(songId)) {
      state.queueIds = getPlayableCatalogIds();
    }

    if (
      state.currentSongId === song.id &&
      state.playbackSource === 'audio' &&
      audio.currentSong?.id === song.id &&
      audio.playbackKind === 'full'
    ) {
      audio.togglePlay();
      return;
    }

    state.playbackSource = 'audio';
    state.currentSongId = song.id;
    state.currentTime = 0;
    state.duration = getVerifiedAudioDuration(song);
    audio.playSong(song, { mode: 'full' });
    recordSongPlayHistory(song.id);
    render();
  }

  function playPreviewById(songId, customQueueIds = null) {
    const allSongs = getAllSongs();
    const song = allSongs.find((s) => s.id === songId);
    if (!song) return;

    stopYtProgressLoop();
    if (state.modal?.type === 'stream-embed' || state.youtubeInlineActive) {
      ytController.destroy();
      state.modal = null;
      state.youtubeInlineActive = false;
      state.streamEmbedError = null;
      renderedStreamSongId = null;
      renderedInlineSongId = null;
    }

    const previewUrl = getPreviewAudioUrl(song) || song.audioUrl;
    if (!previewUrl) {
      showToast('30s audio preview is unavailable for this track.');
      return;
    }

    if (Array.isArray(customQueueIds) && customQueueIds.length) {
      state.queueIds = customQueueIds;
    } else if (!state.queueIds.includes(songId)) {
      state.queueIds = song.isHeroMovieSong
        ? getDefaultHeroQueue(song)
        : getPlayableCatalogIds();
    }

    if (
      state.currentSongId === song.id &&
      state.playbackSource === 'audio' &&
      audio.currentSong?.id === song.id &&
      audio.playbackKind === 'preview'
    ) {
      audio.togglePlay();
      return;
    }

    state.playbackSource = 'audio';
    state.currentSongId = song.id;
    state.currentTime = 0;
    state.duration = getVerifiedAudioDuration(song) || 30;
    audio.playSong(song, { mode: 'preview' });
    showToast('Playing 30s Apple Music audio preview.');
    recordSongPlayHistory(song.id);
    render();
  }

  function playSongById(songId, customQueueIds = null) {
    const allSongs = getAllSongs();
    const song = allSongs.find((s) => s.id === songId);
    if (!song) return;

    if (song.isHeroMovieSong) {
      playHeroInlineById(song.id, customQueueIds);
      return;
    }

    playFullAudioById(song.id, customQueueIds);
  }

  function playFullSongById(songId, customQueueIds = null) {
    playSongById(songId, customQueueIds);
  }

  function playNext(autoEnded = false) {
    const allSongs = getAllSongs();
    const queue = state.queueIds.length ? state.queueIds : allSongs.map((s) => s.id);
    if (!queue.length) return;

    if (autoEnded && state.repeat === 'one') {
      if (state.playbackSource === 'youtube') {
        ytController.seekTo(0);
        ytController.play();
        state.currentTime = 0;
        state.isPlaying = true;
        startYtProgressLoop();
        render();
        return;
      }
      audio.seekTo(0);
      const cur = allSongs.find((s) => s.id === state.currentSongId);
      audio.playSong(cur, { mode: hasVerifiedFullAudio(cur) ? 'full' : 'preview' });
      return;
    }

    const isYtMode = state.playbackSource === 'youtube';
    const playableQueue = queue.filter((id) => {
      const s = allSongs.find((track) => track.id === id);
      if (!s) return false;
      if (isYtMode) return Boolean(isHeroYtVerified(s) || getPlayableAudioUrl(s));
      return Boolean(getPlayableAudioUrl(s));
    });
    const activeQueue = playableQueue.length ? playableQueue : queue;

    const currentIndex = activeQueue.indexOf(state.currentSongId);
    if (state.shuffle && activeQueue.length > 1) {
      let nextIdx = currentIndex;
      while (nextIdx === currentIndex) {
        nextIdx = Math.floor(Math.random() * activeQueue.length);
      }
      playSongById(activeQueue[nextIdx], activeQueue);
      return;
    }

    const nextIndex = currentIndex + 1;
    if (nextIndex < activeQueue.length) {
      playSongById(activeQueue[nextIndex], activeQueue);
    } else if (state.repeat === 'all' || !autoEnded) {
      playSongById(activeQueue[0], activeQueue);
    } else {
      state.isPlaying = false;
      stopYtProgressLoop();
      render();
    }
  }

  function playPrev() {
    if (state.currentTime > 4) {
      if (state.playbackSource === 'youtube') {
        ytController.seekTo(0);
        state.currentTime = 0;
        updateSeekDomOnly();
      } else {
        audio.seekTo(0);
      }
      return;
    }
    const allSongs = getAllSongs();
    const queue = state.queueIds.length ? state.queueIds : allSongs.map((s) => s.id);
    if (!queue.length) return;
    const isYtMode = state.playbackSource === 'youtube';
    const playableQueue = queue.filter((id) => {
      const s = allSongs.find((track) => track.id === id);
      if (!s) return false;
      if (isYtMode) return Boolean(isHeroYtVerified(s) || getPlayableAudioUrl(s));
      return Boolean(getPlayableAudioUrl(s));
    });
    const activeQueue = playableQueue.length ? playableQueue : queue;
    const idx = activeQueue.indexOf(state.currentSongId);
    const prevIdx = idx <= 0 ? activeQueue.length - 1 : idx - 1;
    playSongById(activeQueue[prevIdx], activeQueue);
  }

  function updateSeekDomOnly() {
    const currentEl = document.getElementById('mw-time-current');
    const totalEl = document.getElementById('mw-time-total');
    const slider = document.getElementById('mw-seek-slider');
    const modalCurrent = document.getElementById('mw-modal-time-current');
    const modalTotal = document.getElementById('mw-modal-time-total');
    const modalSlider = document.getElementById('mw-modal-seek-slider');

    const dur = Math.max(1, state.duration || 1);
    const pct = Math.min(100, Math.max(0, (state.currentTime / dur) * 100));

    if (currentEl) currentEl.textContent = formatTime(state.currentTime);
    if (totalEl) totalEl.textContent = formatTime(state.duration);
    if (slider) {
      slider.max = String(dur);
      slider.value = String(state.currentTime);
      slider.style.setProperty('--progress', `${pct}%`);
    }
    if (modalCurrent) modalCurrent.textContent = formatTime(state.currentTime);
    if (modalTotal) modalTotal.textContent = formatTime(state.duration);
    if (modalSlider) {
      modalSlider.max = String(dur);
      modalSlider.value = String(state.currentTime);
      modalSlider.style.setProperty('--progress', `${pct}%`);
    }
  }

  async function handleFileUploads(fileList) {
    if (!fileList || !fileList.length || !state.user) return;
    const langSelect = document.getElementById('upload-language');
    const artistInput = document.getElementById('upload-artist');
    const chosenLanguage = langSelect ? langSelect.value : 'English';
    const customArtist = artistInput ? artistInput.value.trim() : '';

    let addedCount = 0;
    const newUploadsMeta = getUploadedTracksMeta(state.user.uid);

    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith('audio/') && !/\.(mp3|wav|ogg|m4a|flac)$/i.test(file.name)) {
        continue;
      }

      const rawBase = file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ').trim();
      let title = rawBase;
      let artist = customArtist || 'Local Upload';
      if (!customArtist && rawBase.includes(' - ')) {
        const parts = rawBase.split(' - ');
        artist = parts[0].trim() || artist;
        title = parts.slice(1).join(' - ').trim() || rawBase;
      }

      const id = `upload-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const audioUrl = URL.createObjectURL(file);

      const duration = await new Promise((resolve) => {
        const probe = new Audio();
        probe.preload = 'metadata';
        probe.src = audioUrl;
        probe.onloadedmetadata = () => resolve(Math.round(probe.duration || 60));
        probe.onerror = () => resolve(60);
      });

      await saveUploadedAudioBlob(id, file);

      const trackObj = {
        id,
        title,
        artist,
        artistId: '',
        album: 'Personal MP3 Library',
        language: chosenLanguage,
        category: 'Uploaded MP3',
        year: new Date().getFullYear(),
        duration,
        mood: 'Personal',
        isUpload: true,
        palette: ['#ec4899', '#8b5cf6', '#111229'],
        audioUrl,
      };

      const { audioUrl: _omit, ...metaOnly } = trackObj;
      newUploadsMeta.unshift(metaOnly);
      state.uploads.unshift(trackObj);
      addedCount++;
    }

    if (addedCount > 0) {
      saveUploadedTracksMeta(state.user.uid, newUploadsMeta);
      state.queueIds = getAllSongs().map((s) => s.id);
      showToast(`Added ${addedCount} audio ${addedCount === 1 ? 'track' : 'tracks'} to your library. Click Play anytime to listen.`);
      render();
    } else {
      showToast('Please select valid MP3, WAV, OGG, or M4A audio files.');
    }
  }

  function render(preserveInputId = null) {
    let focusInfo = null;
    const activeEl = document.activeElement;
    if (
      preserveInputId &&
      activeEl &&
      (activeEl.id === 'mw-header-search' || activeEl.id === 'mw-search-page-input')
    ) {
      focusInfo = {
        id: activeEl.id,
        start: activeEl.selectionStart,
        end: activeEl.selectionEnd,
      };
    }

    if (state.authLoading || (state.authUser && state.authUser.emailVerified && !state.user)) {
      root.innerHTML = renderAuthLoading(
        state.authUser ? 'Loading your Melody World library...' : 'Restoring your secure listening session...'
      );
    } else if (!state.authUser) {
      root.innerHTML = renderWelcomePage(state);
    } else if (!state.authUser.emailVerified) {
      root.innerHTML = renderVerificationGate(state);
    } else {
      root.innerHTML = renderWorkspace(state, getAllSongs());
    }

    if (focusInfo) {
      const nextEl = document.getElementById(focusInfo.id);
      if (nextEl) {
        nextEl.focus();
        if (typeof focusInfo.start === 'number') {
          nextEl.setSelectionRange(focusInfo.start, focusInfo.end);
        }
      }
    }

    syncStreamModalPortal();
    syncInlineYouTubePortal();


    if (state.user && state.authUser?.emailVerified && state.activeView === 'private') {
      if (state.nonMovieSearchStatus === 'idle') {
        void loadNonMovieSongs();
      }
    }
  }

  function syncInlineYouTubePortal() {
    const canShowInline =
      Boolean(state.user) &&
      !state.authLoading &&
      state.authUser?.emailVerified &&
      state.youtubeInlineActive &&
      state.playbackSource === 'youtube' &&
      state.modal?.type !== 'stream-embed';

    if (!canShowInline) {
      if (renderedInlineSongId !== null || inlineRoot.innerHTML !== '') {
        if (state.modal?.type !== 'stream-embed') {
          ytController.destroy();
          stopYtProgressLoop();
        }
        inlineRoot.innerHTML = '';
        renderedInlineSongId = null;
      }
      return;
    }

    const allSongs = getAllSongs();
    const song = allSongs.find((s) => s.id === state.currentSongId);
    if (!song || !song.isHeroMovieSong) {
      ytController.destroy();
      stopYtProgressLoop();
      inlineRoot.innerHTML = '';
      renderedInlineSongId = null;
      return;
    }

    if (renderedInlineSongId !== song.id) {
      inlineRoot.innerHTML = renderInlineYouTubeDock(state, allSongs);
      renderedInlineSongId = song.id;

      const hostEl = document.getElementById('mw-yt-inline-host');
      const hasVerifiedYt = isHeroYtVerified(song);
      const hasPresetError = state.streamEmbedError && state.streamEmbedError.songId === song.id;
      if (hostEl && hasVerifiedYt && !hasPresetError) {
        ytController.mount(hostEl, song.id, song.youtubeId, {
          initialVolume: state.volume,
          initialMuted: state.muted,
          onReady: () => {
            if (!state.isPlaying || state.currentSongId !== song.id) {
              ytController.pause();
              return;
            }
            const dur = ytController.getDuration();
            if (dur > 0) {
              state.duration = Math.round(dur);
              updateSeekDomOnly();
            }
            startYtProgressLoop();
          },
          onStateChange: (ytState) => {
            if (state.playbackSource !== 'youtube' || state.currentSongId !== song.id) return;
            if (ytState === 1) {
              const dur = ytController.getDuration();
              if (dur > 0) state.duration = Math.round(dur);
              if (!state.isPlaying) {
                state.isPlaying = true;
                render();
              }
              startYtProgressLoop();
            } else if (ytState === 2) {
              stopYtProgressLoop();
              if (state.isPlaying) {
                state.isPlaying = false;
                render();
              }
            } else if (ytState === 0) {
              stopYtProgressLoop();
              playNext(true);
            }
          },
          onError: ({ code, message }) => {
            stopYtProgressLoop();
            state.isPlaying = false;
            state.streamEmbedError = { songId: song.id, code, message };
            const host = document.getElementById('mw-yt-inline-host');
            const fallback = document.getElementById('mw-yt-inline-fallback');
            if (host) host.classList.add('hidden');
            if (fallback) {
              fallback.classList.remove('hidden');
              fallback.classList.add('flex');
              const msgEl = fallback.querySelector('p.line-clamp-3');
              if (msgEl) msgEl.textContent = message;
            }
            showToast('YouTube embedding restricted for this track ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â use the official YouTube link.');
            render();
          },
        });
      } else if (!hasVerifiedYt) {
        state.isPlaying = false;
        state.streamEmbedError = {
          songId: song.id,
          code: 100,
          message: 'Full-Song Source UNVERIFIED for this track. Try a verified song or 30s Preview if available.',
        };
      }
    }
  }

  function syncStreamModalPortal() {
    const canShowStream =
      Boolean(state.user) &&
      !state.authLoading &&
      state.authUser?.emailVerified &&
      state.modal?.type === 'stream-embed';

    if (!canShowStream) {
      if (renderedStreamSongId !== null || streamRoot.innerHTML !== '') {
        if (!state.youtubeInlineActive) {
          ytController.destroy();
          stopYtProgressLoop();
        }
        streamRoot.innerHTML = '';
        renderedStreamSongId = null;
      }
      return;
    }

    const allSongs = getAllSongs();
    const song = allSongs.find((s) => s.id === state.modal.songId);
    if (!song) {
      ytController.destroy();
      stopYtProgressLoop();
      streamRoot.innerHTML = '';
      renderedStreamSongId = null;
      return;
    }

    if (renderedStreamSongId !== song.id) {
      streamRoot.innerHTML = renderStreamModal(state, allSongs);
      renderedStreamSongId = song.id;

      const hostEl = document.getElementById('mw-yt-player-host');
      const hasVerifiedYt = isHeroYtVerified(song);
      const hasPresetError = state.streamEmbedError && state.streamEmbedError.songId === song.id;
      if (hostEl && hasVerifiedYt && !hasPresetError) {
        ytController.mount(hostEl, song.id, song.youtubeId, {
          initialVolume: state.volume,
          initialMuted: state.muted,
          onReady: () => {
            const dur = ytController.getDuration();
            if (dur > 0) {
              state.duration = Math.round(dur);
              updateSeekDomOnly();
            }
            startYtProgressLoop();
          },
          onStateChange: (ytState) => {
            if (ytState === 1) {
              const dur = ytController.getDuration();
              if (dur > 0) state.duration = Math.round(dur);
              if (!state.isPlaying) {
                state.isPlaying = true;
                render();
              }
              startYtProgressLoop();
            } else if (ytState === 2) {
              stopYtProgressLoop();
              if (state.isPlaying) {
                state.isPlaying = false;
                render();
              }
            } else if (ytState === 0 && state.youtubeAutoNext !== false && state.modal?.type === 'stream-embed') {
              stopYtProgressLoop();
              const nextId = getNextHeroSongId(song.id);
              if (nextId) {
                openHeroFullSong(nextId);
              }
            }
          },
          onError: ({ code, message }) => {
            stopYtProgressLoop();
            state.isPlaying = false;
            state.streamEmbedError = { songId: song.id, code, message };
            const host = document.getElementById('mw-yt-player-host');
            const fallback = document.getElementById('mw-yt-fallback');
            if (host) host.classList.add('hidden');
            if (fallback) {
              fallback.classList.remove('hidden');
              fallback.classList.add('flex');
              const msgEl = fallback.querySelector('p.text-xs.sm\\:text-sm');
              if (msgEl) msgEl.textContent = message;
            }
            render();
          },
        });
      }
      return;
    }

    // Update lightweight modal button states in-place so YouTube playback is never interrupted
    const favBtn = streamRoot.querySelector('[data-action="toggle-favorite"]');
    if (favBtn) {
      const isFav = state.favorites.includes(song.id);
      favBtn.classList.toggle('text-[#ec4899]', isFav);
      favBtn.classList.toggle('text-white', !isFav);
      const svg = favBtn.querySelector('svg');
      if (svg) {
        svg.setAttribute('fill', isFav ? 'currentColor' : 'none');
      }
      const label = favBtn.querySelector('span');
      if (label) label.textContent = isFav ? 'Favourited' : 'Favourite';
    }
    const autoBtn = streamRoot.querySelector('[data-action="toggle-yt-autonext"]');
    if (autoBtn) {
      const autoNext = state.youtubeAutoNext !== false;
      autoBtn.setAttribute('aria-pressed', autoNext ? 'true' : 'false');
      autoBtn.textContent = `Auto-Next: ${autoNext ? 'On' : 'Off'}`;
      autoBtn.className = `px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
        autoNext
          ? 'bg-[#8b5cf6]/20 border-[#8b5cf6]/45 text-[#c4b5fd]'
          : 'bg-white/5 border-white/10 text-[#727794] hover:text-white'
      }`;
    }
  }

  function syncSearchDomOnly(sourceInputId = null) {
    const hasQuery = Boolean((state.searchQuery || '').trim()) || Boolean(state.searchQuery);
    const headerInput = document.getElementById('mw-header-search');
    const pageInput = document.getElementById('mw-search-page-input');
    const headerClear = document.getElementById('mw-header-clear-btn');
    const pageClear = document.getElementById('mw-page-clear-btn');
    const resultsContainer = document.getElementById('mw-search-results-container');

    if (headerInput && sourceInputId !== 'mw-header-search') {
      headerInput.value = state.searchQuery;
    }
    if (pageInput && sourceInputId !== 'mw-search-page-input') {
      pageInput.value = state.searchQuery;
    }
    if (headerClear) {
      headerClear.classList.toggle('hidden', !hasQuery);
      headerClear.classList.toggle('inline-flex', hasQuery);
    }
    if (pageClear) {
      pageClear.classList.toggle('hidden', !hasQuery);
      pageClear.classList.toggle('inline-flex', hasQuery);
    }
    if (resultsContainer) {
      resultsContainer.innerHTML = renderSearchResultsMarkup(state, getAllSongs());
    }
  }

  function syncHeroSearchDomOnly() {
    const hasQuery = Boolean(state.heroSearchQuery);
    const clearBtn = document.getElementById('mw-hero-clear-btn');
    const resultsEl = document.getElementById('mw-heroes-results-container');
    if (clearBtn) {
      clearBtn.classList.toggle('hidden', !hasQuery);
      clearBtn.classList.toggle('inline-flex', hasQuery);
    }
    if (resultsEl) {
      resultsEl.innerHTML = renderHeroesHubResults(state);
    }
  }

  // Subscribe to AudioEngine events
  audio.subscribe((event, payload) => {
    if (event === 'timeupdate') {
      state.currentTime = payload.currentTime;
      state.duration = payload.duration;
      updateSeekDomOnly();
    } else if (event === 'statechange') {
      state.isPlaying = payload.isPlaying;
      state.isPreviewPlaying = !state.user && payload.isPlaying;
      render();
    } else if (event === 'error') {
      showToast(payload);
    } else if (event === 'ended') {
      if (!state.user) {
        state.isPreviewPlaying = false;
        render();
      } else {
        playNext(true);
      }
    }
  });

  // Delegated click handler (shared between main #app and #mw-yt-modal-root)
  async function handleDelegatedClick(e) {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;

    if (action === 'set-public-view') {
      const nextPublic = target.dataset.publicView || 'welcome';
      state.publicView = nextPublic;
      state.authMode = nextPublic === 'signup' ? 'signup' : nextPublic === 'forgot' ? 'forgot' : 'login';
      state.authError = '';
      state.authSuccess = '';
      const hashMap = {
        welcome: '#/welcome',
        login: '#/login',
        signup: '#/signup',
        forgot: '#/forgot-password',
      };
      setRouteHash(hashMap[nextPublic] || '#/welcome');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action === 'toggle-auth-mode') {
      const mode = target.dataset.mode || 'login';
      state.authMode = mode;
      state.publicView = mode === 'signup' ? 'signup' : mode === 'forgot' ? 'forgot' : 'login';
      state.authError = '';
      state.authSuccess = '';
      setRouteHash(mode === 'signup' ? '#/signup' : mode === 'forgot' ? '#/forgot-password' : '#/login');
      render();
      return;
    }

    if (action === 'toggle-password-visibility') {
      state.showPassword = !state.showPassword;
      render();
      return;
    }

    if (action === 'focus-auth-card') {
      state.publicView = 'login';
      state.authMode = 'login';
      setRouteHash('#/login');
      render();
      return;
    }

    if (action === 'google-login') {
      state.authBusy = true;
      state.authError = '';
      state.authSuccess = '';
      render();
      const res = await loginWithGoogle();
      state.authBusy = false;
      if (!res.ok) {
        state.authError = res.error;
        render();
      } else {
        showToast(`Signed in as ${res.user.displayName || res.user.email}`);
      }
      return;
    }

    if (action === 'check-verification') {
      state.authBusy = true;
      state.authError = '';
      state.authSuccess = '';
      render();
      const res = await reloadVerifiedUser();
      if (!res.ok) {
        state.authBusy = false;
        state.authError = res.error;
        render();
        return;
      }
      if (!res.verified) {
        state.authBusy = false;
        state.authError =
          'Email is not verified yet. Click the verification link in your email inbox, then press this button again.';
        render();
        return;
      }
      state.authUser = res.user;
      await hydrateVerifiedUser(res.user);
      state.authBusy = false;
      state.authSuccess = '';
      state.activeView = 'home';
      setRouteHash('#/discover');
      render();
      showToast(`Email verified! Welcome, ${state.user?.name || 'Listener'}`);
      return;
    }

    if (action === 'resend-verification') {
      state.authBusy = true;
      state.authError = '';
      state.authSuccess = '';
      render();
      const res = await resendVerificationEmail();
      state.authBusy = false;
      if (res.ok) {
        state.authSuccess = res.message;
      } else {
        state.authError = res.error;
      }
      render();
      return;
    }

    if (action === 'logout') {
      audio.pause();
      stopYtProgressLoop();
      ytController.destroy();
      state.isGuest = false;
      try {
        localStorage.removeItem('mw_guest_session');
      } catch {}
      state.authUser = null;
      state.user = null;
      state.favorites = [];
      state.playlists = [];
      state.recent = [];
      state.authError = '';
      state.authSuccess = '';
      state.publicView = 'welcome';
      state.authMode = 'login';
      state.activeView = 'home';
      state.modal = null;
      state.playbackSource = 'audio';
      state.streamEmbedError = null;
      setRouteHash('#/welcome');
      await logoutFirebase();
      showToast('Signed out securely');
      render();
      return;
    }

    if (action === 'continue-as-guest') {
      try {
        localStorage.setItem('mw_guest_session', 'true');
      } catch {}
      initGuestUser();
      state.authError = '';
      state.authSuccess = '';
      state.activeView = 'home';
      setRouteHash('#/discover');
      showToast('Welcome, Guest Listener! Enjoy exploring Melody World.');
      render();
      return;
    }

    if (action === 'set-avatar-preset') {
      const urlInput = document.getElementById('profile-photo-url');
      if (urlInput) {
        urlInput.value = target.dataset.url || '';
        urlInput.focus();
      }
      return;
    }

    if (action === 'navigate') {
      const nextView = target.dataset.view || 'home';
      state.activeView = nextView;
      state.mobileMenuOpen = false;
      state.profileStatus = null;
      setRouteHash(nextView === 'home' ? '#/discover' : `#/${nextView}`);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action === 'open-mobile-menu') {
      state.mobileMenuOpen = true;
      render();
      return;
    }

    if (action === 'close-mobile-menu') {
      state.mobileMenuOpen = false;
      render();
      return;
    }

    if (action === 'set-language-filter') {
      state.languageFilter = target.dataset.language || 'All';
      state.heroLanguageFilter = state.languageFilter;
      scheduleOnlineMovieSearch(state.searchQuery);
      render();
      return;
    }

    if (action === 'clear-search') {
      state.searchQuery = '';
      clearTimeout(onlineMovieSearchTimer);
      if (onlineMovieSearchController) onlineMovieSearchController.abort();
      state.onlineMovieSongs = [];
      state.onlineMovieQuery = '';
      state.onlineMovieSearchStatus = 'idle';
      if (state.activeView === 'search') {
        syncSearchDomOnly();
        const pageInput = document.getElementById('mw-search-page-input');
        const headerInput = document.getElementById('mw-header-search');
        if (pageInput) pageInput.focus();
        else if (headerInput) headerInput.focus();
      } else {
        render();
      }
      return;
    }

    if (action === 'play-song') {
      if (
        e.target.closest(
          '[data-action="toggle-favorite"], [data-action="open-artist"], [data-action="open-add-to-playlist"], [data-action="remove-from-playlist"], [data-action="delete-upload"], [data-action="play-preview"], [data-action="play-full-song"], [data-action="open-stream-embed"]'
        )
      ) {
        return;
      }
      const listContainer = target.closest('[data-queue-ids]');
      const queueIds = listContainer?.dataset.queueIds
        ? listContainer.dataset.queueIds.split(',').filter(Boolean)
        : null;
      playSongById(target.dataset.songId, queueIds);
      return;
    }

    if (action === 'play-full-song') {
      const listContainer = target.closest('[data-queue-ids]');
      const queueIds = listContainer?.dataset.queueIds
        ? listContainer.dataset.queueIds.split(',').filter(Boolean)
        : null;
      playFullSongById(target.dataset.songId, queueIds);
      return;
    }

    if (action === 'play-preview') {
      const listContainer = target.closest('[data-queue-ids]');
      const queueIds = listContainer?.dataset.queueIds
        ? listContainer.dataset.queueIds.split(',').filter(Boolean)
        : null;
      playPreviewById(target.dataset.songId, queueIds);
      return;
    }

    if (action === 'close-inline-youtube') {
      stopYtProgressLoop();
      ytController.destroy();
      state.youtubeInlineActive = false;
      state.isPlaying = false;
      state.playbackSource = 'audio';
      state.streamEmbedError = null;
      renderedInlineSongId = null;
      render();
      return;
    }

    if (action === 'play-queue') {
      const ids = (target.dataset.songIds || '').split(',').filter(Boolean);
      if (ids.length) {
        playSongById(ids[0], ids);
      }
      return;
    }

    if (action === 'toggle-play') {
      if (state.playbackSource === 'youtube') {
        const curSong = getAllSongs().find((s) => s.id === state.currentSongId);
        if (!curSong) return;
        if (state.youtubeInlineActive || state.modal?.type === 'stream-embed') {
          if (state.streamEmbedError && state.streamEmbedError.songId === curSong.id) {
            showToast('Embedding is restricted for this video. Use the official YouTube link.');
            return;
          }
          if (state.isPlaying) {
            state.isPlaying = false;
            ytController.pause();
            stopYtProgressLoop();
          } else {
            state.isPlaying = true;
            ytController.play();
            startYtProgressLoop();
          }
          render();
        } else {
          playHeroInlineById(curSong.id);
        }
        return;
      }
      if (!audio.currentSong) {
        const first = getAllSongs().find((s) => s.id === state.currentSongId) || getAllSongs()[0];
        if (first) playSongById(first.id);
      } else {
        audio.togglePlay();
      }
      return;
    }

    if (action === 'next-song') {
      playNext(false);
      return;
    }

    if (action === 'prev-song') {
      playPrev();
      return;
    }

    if (action === 'toggle-shuffle') {
      state.shuffle = !state.shuffle;
      persistPrefs();
      showToast(state.shuffle ? 'Shuffle enabled' : 'Shuffle off');
      render();
      return;
    }

    if (action === 'cycle-repeat') {
      const order = ['off', 'all', 'one'];
      state.repeat = order[(order.indexOf(state.repeat) + 1) % order.length];
      persistPrefs();
      const labels = { off: 'Repeat off', all: 'Repeat all', one: 'Repeat current track' };
      showToast(labels[state.repeat]);
      render();
      return;
    }

    if (action === 'toggle-mute') {
      audio.toggleMute();
      state.muted = audio.muted;
      ytController.setMuted(state.muted);
      render();
      return;
    }

    if (action === 'toggle-favorite') {
      if (!state.user && !state.isGuest) return;
      const songId = target.dataset.songId;
      const wasFav = state.favorites.includes(songId);
      const nextFavorites = wasFav
        ? state.favorites.filter((id) => id !== songId)
        : [songId, ...state.favorites];
      state.favorites = nextFavorites;
      render();

      if (state.isGuest) {
        try {
          localStorage.setItem('mw_guest_favorites', JSON.stringify(nextFavorites));
        } catch {}
        showToast(!wasFav ? 'Added to Favourites' : 'Removed from Favourites');
        return;
      }

      try {
        await setSongFavoriteInFirestore(state.user.uid, songId, !wasFav);
        showToast(!wasFav ? 'Added to Favourites' : 'Removed from Favourites');
      } catch {
        state.favorites = wasFav
          ? [songId, ...state.favorites.filter((id) => id !== songId)]
          : state.favorites.filter((id) => id !== songId);
        render();
        showToast('Could not update Favourites. Please try again.');
      }
      return;
    }

    if (action === 'open-playlist') {
      state.activePlaylistId = target.dataset.playlistId;
      state.activeView = 'playlist';
      state.mobileMenuOpen = false;
      setRouteHash(`#/playlist/${state.activePlaylistId}`);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action === 'open-artist') {
      state.activeArtistId = target.dataset.artistId;
      state.activeView = 'artist';
      state.mobileMenuOpen = false;
      setRouteHash(`#/artist/${state.activeArtistId}`);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action === 'open-heroes-hub') {
      state.heroLanguageFilter = target.dataset.heroLanguage || 'All';
      state.languageFilter = state.heroLanguageFilter;
      state.heroCategoryFilter = 'All';
      state.heroSearchQuery = '';
      state.activeView = 'heroes';
      state.mobileMenuOpen = false;
      setRouteHash('#/heroes');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action === 'open-hero') {
      state.activeHeroId = target.dataset.heroId;
      state.activeMovieId = target.dataset.movieId || null;
      state.heroCategoryFilter = 'All';
      state.activeView = 'hero';
      state.mobileMenuOpen = false;
      setRouteHash(`#/hero/${state.activeHeroId}`);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action === 'select-hero-movie') {
      const movieId = target.dataset.movieId;
      state.activeMovieId = movieId;
      state.heroCategoryFilter = 'All';
      render();
      const movieEl = document.getElementById(`movie-${movieId}`);
      if (movieEl) {
        movieEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (action === 'set-hero-language') {
      state.heroLanguageFilter = target.dataset.heroLanguage || 'All';
      state.languageFilter = state.heroLanguageFilter;
      render();
      return;
    }

    if (action === 'set-hero-category') {
      state.heroCategoryFilter = target.dataset.heroCategory || 'All';
      render();
      return;
    }

    if (action === 'clear-hero-search') {
      state.heroSearchQuery = '';
      const heroInput = document.getElementById('mw-hero-search');
      if (heroInput) {
        heroInput.value = '';
        heroInput.focus();
      }
      syncHeroSearchDomOnly();
      return;
    }

    if (action === 'reset-hero-filters') {
      state.heroLanguageFilter = 'All';
      state.languageFilter = 'All';
      state.heroCategoryFilter = 'All';
      state.heroSearchQuery = '';
      render();
      return;
    }

    if (action === 'open-stream-embed') {
      const songId = target.dataset.songId;
      openHeroFullSong(songId);
      return;
    }

    if (action === 'toggle-yt-autonext') {
      state.youtubeAutoNext = state.youtubeAutoNext === false;
      showToast(state.youtubeAutoNext ? 'YouTube Auto-Next enabled' : 'YouTube Auto-Next off');
      render();
      return;
    }

    if (action === 'open-visualizer') {
      state.modal = { type: 'visualizer' };
      render();
      return;
    }

    if (action === 'open-create-playlist') {
      state.modal = { type: 'create-playlist' };
      render();
      return;
    }

    if (action === 'open-add-to-playlist') {
      state.modal = { type: 'add-to-playlist', songId: target.dataset.songId };
      render();
      return;
    }

    if (action === 'add-song-to-playlist') {
      if (!state.user) return;
      const playlistId = target.dataset.playlistId;
      const songId = target.dataset.songId;
      const pl = state.playlists.find((p) => p.id === playlistId);
      if (!pl) return;

      const updatedIds = pl.songIds.includes(songId) ? pl.songIds : [...pl.songIds, songId];
      if (state.isGuest) {
        state.playlists = state.playlists.map((p) => (p.id === playlistId ? { ...p, songIds: updatedIds } : p));
        try {
          localStorage.setItem('mw_guest_playlists', JSON.stringify(state.playlists));
        } catch {}
        state.modal = null;
        showToast('Song saved to playlist');
        render();
        return;
      }
      try {
        const savedIds = await updatePlaylistSongsInFirestore(state.user.uid, playlistId, updatedIds);
        state.playlists = state.playlists.map((p) => (p.id === playlistId ? { ...p, songIds: savedIds } : p));
        state.modal = null;
        showToast('Song saved to playlist');
        render();
      } catch {
        showToast('Could not save song to playlist.');
      }
      return;
    }

    if (action === 'remove-from-playlist') {
      if (!state.user) return;
      const playlistId = target.dataset.playlistId;
      const songId = target.dataset.songId;
      const pl = state.playlists.find((p) => p.id === playlistId);
      if (!pl) return;

      const updatedIds = pl.songIds.filter((id) => id !== songId);
      if (state.isGuest) {
        state.playlists = state.playlists.map((p) => (p.id === playlistId ? { ...p, songIds: updatedIds } : p));
        try {
          localStorage.setItem('mw_guest_playlists', JSON.stringify(state.playlists));
        } catch {}
        showToast('Removed from playlist');
        render();
        return;
      }
      try {
        const savedIds = await updatePlaylistSongsInFirestore(state.user.uid, playlistId, updatedIds);
        state.playlists = state.playlists.map((p) => (p.id === playlistId ? { ...p, songIds: savedIds } : p));
        showToast('Removed from playlist');
        render();
      } catch {
        showToast('Could not remove song from playlist.');
      }
      return;
    }

    if (action === 'delete-playlist') {
      if (!state.user) return;
      const playlistId = target.dataset.playlistId;
      if (state.isGuest) {
        state.playlists = state.playlists.filter((p) => p.id !== playlistId);
        try {
          localStorage.setItem('mw_guest_playlists', JSON.stringify(state.playlists));
        } catch {}
        state.activeView = 'home';
        state.activePlaylistId = null;
        showToast('Playlist deleted');
        render();
        return;
      }
      try {
        await deleteUserPlaylist(state.user.uid, playlistId);
        state.playlists = state.playlists.filter((p) => p.id !== playlistId);
        state.activeView = 'home';
        state.activePlaylistId = null;
        showToast('Playlist deleted');
        render();
      } catch {
        showToast('Could not delete playlist.');
      }
      return;
    }

    if (action === 'delete-upload') {
      if (!state.user) return;
      const songId = target.dataset.songId;
      state.uploads = state.uploads.filter((s) => s.id !== songId);
      const meta = getUploadedTracksMeta(state.user.uid).filter((m) => m.id !== songId);
      saveUploadedTracksMeta(state.user.uid, meta);
      await deleteUploadedAudioBlob(songId);
      if (state.currentSongId === songId) {
        audio.pause();
        state.currentSongId = SONGS[0].id;
      }
      showToast('Uploaded track removed');
      render();
      return;
    }

    if (action === 'close-modal') {
      if (state.modal?.type === 'stream-embed') {
        stopYtProgressLoop();
        ytController.destroy();
        state.isPlaying = false;
        state.playbackSource = 'audio';
      }
      state.modal = null;
      state.streamEmbedError = null;
      render();
    }
  }

  root.addEventListener('click', handleDelegatedClick);
  streamRoot.addEventListener('click', handleDelegatedClick);
  inlineRoot.addEventListener('click', handleDelegatedClick);

  // Form submissions (Firebase Auth, Forgot Password, Create Playlist, Edit Profile)
  root.addEventListener('submit', async (e) => {
    const form = e.target;

    if (form.id === 'mw-auth-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get('email') || '');
      const password = String(fd.get('password') || '');
      const name = String(fd.get('name') || state.authDraft.name || '');
      const favoriteLanguage = String(fd.get('favoriteLanguage') || state.authDraft.favoriteLanguage || 'English');
      state.authDraft = { name, email, favoriteLanguage };

      state.authError = '';
      state.authSuccess = '';
      state.authBusy = true;
      render();

      if (state.authMode === 'signup') {
        const confirmPassword = String(fd.get('confirmPassword') || '');
        state.pendingFavoriteLanguage = favoriteLanguage;

        const res = await signUpWithEmail({ name, email, password, confirmPassword });
        state.authBusy = false;

        if (!res.ok) {
          state.authError = res.error;
          render();
          return;
        }

        try {
          localStorage.setItem(`mw_lang_pending_${res.user.uid}`, favoriteLanguage);
        } catch {
          // ignore
        }

        state.isPreviewPlaying = false;
        audio.pause();
        state.authUser = res.user;
        state.authSuccess = res.message;
        state.authDraft = { name: '', email: '', favoriteLanguage: 'English' };
        setRouteHash('#/verify-email');
        render();
        return;
      }

      const res = await loginWithEmail({ email, password });
      state.authBusy = false;

      if (!res.ok) {
        state.authError = res.error;
        render();
        return;
      }

      state.isPreviewPlaying = false;
      audio.pause();
      state.authUser = res.user;
      state.authDraft = { name: '', email: '', favoriteLanguage: 'English' };

      if (!res.user.emailVerified) {
        state.authError = 'Please verify your email address before opening your account.';
        render();
        return;
      }

      showToast(`Welcome back, ${res.user.displayName || res.user.email}`);
      return;
    }

    if (form.id === 'mw-forgot-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get('email') || '');
      state.authDraft = { ...state.authDraft, email };

      state.authError = '';
      state.authSuccess = '';
      state.authBusy = true;
      render();

      const res = await sendResetPasswordEmail(email);
      state.authBusy = false;
      if (!res.ok) {
        state.authError = res.error;
      } else {
        state.authSuccess = res.message;
      }
      render();
      return;
    }

    if (form.id === 'mw-create-playlist-form') {
      e.preventDefault();
      if (!state.user) return;
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const description = String(fd.get('description') || '').trim();
      if (!name) {
        showToast('Please enter a playlist name.');
        return;
      }

      if (state.isGuest) {
        const created = {
          id: `pl_guest_${Date.now()}`,
          name,
          description,
          songIds: [],
          createdAt: Date.now(),
        };
        state.playlists = [created, ...state.playlists];
        try {
          localStorage.setItem('mw_guest_playlists', JSON.stringify(state.playlists));
        } catch {}
        state.modal = null;
        state.activeView = 'playlist';
        state.activePlaylistId = created.id;
        showToast(`Created playlist "${created.name}"`);
        render();
        return;
      }

      try {
        const created = await createUserPlaylist(state.user.uid, { name, description });
        if (created) {
          state.playlists = [created, ...state.playlists];
          state.modal = null;
          state.activeView = 'playlist';
          state.activePlaylistId = created.id;
          showToast(`Created playlist "${created.name}"`);
          render();
        }
      } catch {
        showToast('Could not create playlist.');
      }
      return;
    }

    if (form.id === 'mw-profile-form') {
      e.preventDefault();
      if (!state.user) return;
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const favoriteLanguage = String(fd.get('favoriteLanguage') || 'English');
      const photoURL = String(fd.get('photoURL') || '').trim();

      if (name.length < 2) {
        state.profileStatus = { type: 'error', text: 'Display name must be at least 2 characters.' };
        showToast('Name must be at least 2 characters.');
        render();
        return;
      }

      if (
        photoURL &&
        !/^https?:\/\//i.test(photoURL) &&
        !photoURL.startsWith('/src/assets/')
      ) {
        state.profileStatus = {
          type: 'error',
          text: 'Profile picture URL must start with https:// or use a studio preset.',
        };
        showToast('Invalid profile picture URL.');
        render();
        return;
      }

      try {
        const authRes = await updateFirebaseAuthProfile({ name, photoURL });
        if (!authRes.ok) {
          state.profileStatus = { type: 'error', text: authRes.error || 'Could not update auth profile.' };
          showToast(authRes.error || 'Could not update auth profile.');
          render();
          return;
        }
        const saved = await updateFirestoreUserProfile(state.user.uid, {
          name,
          photoURL,
          favoriteLanguage,
        });
        state.user = {
          ...state.user,
          name: saved.name,
          photoURL: saved.photoURL,
          favoriteLanguage: saved.favoriteLanguage,
        };
        state.profileStatus = { type: 'success', text: 'Profile updated in Firebase Authentication & Cloud Firestore.' };
        showToast('Profile settings saved');
        render();
      } catch {
        state.profileStatus = { type: 'error', text: 'Could not save profile changes to Cloud Firestore.' };
        showToast('Could not save profile changes.');
        render();
      }
    }
  });

  // Live input handling (Search, Seekbar, Volume)
  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'mw-header-search' || el.id === 'mw-search-page-input') {
      state.searchQuery = el.value;
      scheduleOnlineMovieSearch(state.searchQuery);
      if (state.activeView !== 'search') {
        state.activeView = 'search';
        render(el.id);
      } else {
        syncSearchDomOnly(el.id);
      }
      return;
    }

    if (el.id === 'mw-hero-search') {
      state.heroSearchQuery = el.value;
      syncHeroSearchDomOnly();
      return;
    }

    if (el.id === 'mw-seek-slider' || el.id === 'mw-modal-seek-slider') {
      const sec = parseFloat(el.value);
      if (Number.isFinite(sec)) {
        if (state.playbackSource === 'youtube') {
          ytController.seekTo(sec);
          state.currentTime = sec;
          updateSeekDomOnly();
        } else if (!audio.currentSong) {
          const song = getAllSongs().find((s) => s.id === state.currentSongId);
          if (song) {
            audio.playSong(song).then(() => audio.seekTo(sec));
          }
        } else {
          audio.seekTo(sec);
        }
      }
      return;
    }

    if (el.id === 'mw-volume-slider') {
      const vol = parseFloat(el.value);
      if (Number.isFinite(vol)) {
        audio.setVolume(vol);
        state.volume = audio.volume;
        state.muted = audio.muted;
        ytController.setVolume(vol * 100);
        ytController.setMuted(state.muted);
        el.style.setProperty('--progress', `${vol * 100}%`);
        persistPrefs();
      }
    }
  });

  // File Input Change (MP3 Upload)
  root.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'mw-mp3-file-input') {
      handleFileUploads(e.target.files);
      e.target.value = '';
    }
  });

  // Drag-and-Drop MP3 Upload
  root.addEventListener('dragover', (e) => {
    if (e.target.closest('#mw-dropzone')) {
      e.preventDefault();
      e.target.closest('#mw-dropzone').classList.add('border-[#ec4899]', 'bg-[#15172b]');
    }
  });
  root.addEventListener('dragleave', (e) => {
    if (e.target.closest('#mw-dropzone')) {
      e.target.closest('#mw-dropzone').classList.remove('border-[#ec4899]', 'bg-[#15172b]');
    }
  });
  root.addEventListener('drop', (e) => {
    const zone = e.target.closest('#mw-dropzone');
    if (zone) {
      e.preventDefault();
      zone.classList.remove('border-[#ec4899]', 'bg-[#15172b]');
      handleFileUploads(e.dataTransfer?.files);
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.modal) {
      if (state.modal.type === 'stream-embed') {
        stopYtProgressLoop();
        ytController.destroy();
        state.isPlaying = false;
        state.playbackSource = 'audio';
      }
      state.modal = null;
      state.streamEmbedError = null;
      render();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!state.user || state.modal?.type === 'stream-embed') return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (state.playbackSource === 'youtube') {
        if (state.isPlaying) {
          state.isPlaying = false;
          ytController.pause();
          stopYtProgressLoop();
        } else {
          state.isPlaying = true;
          ytController.play();
          startYtProgressLoop();
        }
        render();
      } else if (!audio.currentSong) {
        playSongById(state.currentSongId);
      } else {
        audio.togglePlay();
      }
    } else if (e.code === 'ArrowRight') {
      if (state.playbackSource === 'youtube') {
        const nextSec = state.currentTime + 5;
        ytController.seekTo(nextSec);
        state.currentTime = nextSec;
        updateSeekDomOnly();
      } else {
        audio.seekTo(state.currentTime + 5);
      }
    } else if (e.code === 'ArrowLeft') {
      const prevSec = Math.max(0, state.currentTime - 5);
      if (state.playbackSource === 'youtube') {
        ytController.seekTo(prevSec);
        state.currentTime = prevSec;
        updateSeekDomOnly();
      } else {
        audio.seekTo(prevSec);
      }
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
      state.muted = audio.muted;
      ytController.setMuted(state.muted);
      render();
    }
  });

  // Enforce protected routes on manual hash/URL navigation
  window.addEventListener('hashchange', () => applyRouteGuard(true));

  // Subscribe to persistent Firebase Authentication session
  render();
  visualizer.start();

  subscribeToAuth(async (fbUser) => {
    state.authLoading = false;

    if (!fbUser) {
      revokeUploadUrls();
      stopYtProgressLoop();
      ytController.destroy();
      state.authUser = null;
      state.user = null;
      state.favorites = [];
      state.playlists = [];
      state.recent = [];
      state.stats = { totalPlays: 0 };
      state.uploads = [];
      state.activeView = 'home';
      state.modal = null;
      state.youtubeInlineActive = false;
      state.playbackSource = 'audio';
      state.streamEmbedError = null;
      state.authBusy = false;
      audio.pause();
      applyRouteGuard(false);
      render();
      return;
    }

    state.authUser = fbUser;
    state.isPreviewPlaying = false;

    if (!fbUser.emailVerified) {
      stopYtProgressLoop();
      ytController.destroy();
      state.user = null;
      state.youtubeInlineActive = false;
      state.playbackSource = 'audio';
      state.authBusy = false;
      audio.pause();
      applyRouteGuard(false);
      render();
      return;
    }

    state.authError = '';
    await hydrateVerifiedUser(fbUser);
    state.authBusy = false;
    applyRouteGuard(false);
    render();
  });
}









