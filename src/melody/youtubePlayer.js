// MELODY WORLD — Official YouTube IFrame Player API Controller
// Plays authorized full-length YouTube uploads inside the embedded player with zero 30s limit.
// Never downloads, extracts, or stores copyrighted audio.

let ytApiPromise = null;

function loadYouTubeIframeApi() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    const timeoutId = window.setTimeout(() => {
      reject(new Error('YouTube IFrame API load timeout'));
    }, 6000);

    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeoutId);
      if (typeof prevReady === 'function') {
        try {
          prevReady();
        } catch {
          // ignore
        }
      }
      if (window.YT && typeof window.YT.Player === 'function') {
        resolve(window.YT);
      } else {
        reject(new Error('YT.Player missing after API load'));
      }
    };

    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeoutId);
        reject(new Error('Failed to load YouTube IFrame API script'));
      };
      document.head.appendChild(script);
    }
  }).catch((err) => {
    ytApiPromise = null;
    throw err;
  });

  return ytApiPromise;
}

export function getYouTubeErrorMessage(code) {
  switch (Number(code)) {
    case 101:
    case 150:
      return 'The official channel has disabled embedded playback on external websites for this track. Use the official YouTube or Apple Music link below to listen to the full song.';
    case 100:
      return 'This official YouTube upload is currently unavailable or private. Try the official streaming links below or listen to the 30s preview.';
    case 2:
    case 5:
      return 'The embedded YouTube player could not decode this stream in the current browser. Open the official YouTube link below to play the full track.';
    default:
      return 'Embedded full-song playback is unavailable for this track right now. Use the official streaming links below to listen.';
  }
}

export class MelodyYouTubeController {
  constructor() {
    this.player = null;
    this.activeSongId = null;
    this.activeVideoId = null;
    this.mountToken = 0;
    this.isReady = false;
    this.playerState = -1;
    this.desiredVolume = 80;
    this.desiredMuted = false;
  }

  play() {
    if (!this.player || !this.isReady) return;
    try {
      if (typeof this.player.playVideo === 'function') {
        this.player.playVideo();
      }
    } catch {
      // ignore
    }
  }

  pause() {
    if (!this.player || !this.isReady) return;
    try {
      if (typeof this.player.pauseVideo === 'function') {
        this.player.pauseVideo();
      }
    } catch {
      // ignore
    }
  }

  togglePlay() {
    if (!this.player || !this.isReady) return;
    if (this.playerState === 1 || this.playerState === 3) {
      this.pause();
    } else {
      this.play();
    }
  }

  seekTo(seconds) {
    if (!this.player || !this.isReady) return;
    const sec = Math.max(0, Number(seconds) || 0);
    try {
      if (typeof this.player.seekTo === 'function') {
        this.player.seekTo(sec, true);
      }
    } catch {
      // ignore
    }
  }

  setVolume(volPercent) {
    const pct = Math.min(100, Math.max(0, Math.round(Number(volPercent) || 0)));
    this.desiredVolume = pct;
    if (!this.player || !this.isReady) return;
    try {
      if (typeof this.player.setVolume === 'function') {
        this.player.setVolume(pct);
      }
    } catch {
      // ignore
    }
  }

  setMuted(muted) {
    this.desiredMuted = Boolean(muted);
    if (!this.player || !this.isReady) return;
    try {
      if (this.desiredMuted && typeof this.player.mute === 'function') {
        this.player.mute();
      } else if (!this.desiredMuted && typeof this.player.unMute === 'function') {
        this.player.unMute();
      }
    } catch {
      // ignore
    }
  }

  getCurrentTime() {
    if (!this.player || !this.isReady) return 0;
    try {
      return typeof this.player.getCurrentTime === 'function' ? Number(this.player.getCurrentTime() || 0) : 0;
    } catch {
      return 0;
    }
  }

  getDuration() {
    if (!this.player || !this.isReady) return 0;
    try {
      return typeof this.player.getDuration === 'function' ? Number(this.player.getDuration() || 0) : 0;
    } catch {
      return 0;
    }
  }

  destroy() {
    this.mountToken += 1;
    this.activeSongId = null;
    this.activeVideoId = null;
    this.isReady = false;
    this.playerState = -1;
    if (this.player) {
      try {
        if (typeof this.player.stopVideo === 'function') {
          this.player.stopVideo();
        }
        if (typeof this.player.destroy === 'function') {
          this.player.destroy();
        }
      } catch {
        // ignore cleanup errors
      }
      this.player = null;
    }
  }

  async mount(hostEl, songId, videoId, handlers = {}) {
    if (!hostEl) return;

    if (typeof handlers.initialVolume === 'number') {
      this.desiredVolume = Math.min(100, Math.max(0, Math.round(handlers.initialVolume * 100)));
    }
    if (typeof handlers.initialMuted === 'boolean') {
      this.desiredMuted = handlers.initialMuted;
    }

    const cleanId = String(videoId || '').trim();
    if (!/^[a-zA-Z0-9_-]{11}$/.test(cleanId)) {
      this.destroy();
      handlers.onError?.({
        code: 100,
        message: 'No valid official YouTube video is linked for this track yet. Use the official streaming link below.',
      });
      return;
    }

    // Keep playing seamlessly if same song & player already mounted inside hostEl
    if (
      this.activeSongId === songId &&
      this.activeVideoId === cleanId &&
      this.player &&
      hostEl.querySelector('iframe')
    ) {
      return;
    }

    this.destroy();
    const myToken = this.mountToken;
    this.activeSongId = songId;
    this.activeVideoId = cleanId;
    hostEl.innerHTML = '';

    const playerMount = document.createElement('div');
    playerMount.id = `mw-yt-inner-${myToken}`;
    playerMount.className = 'w-full h-full';
    hostEl.appendChild(playerMount);

    try {
      const YT = await loadYouTubeIframeApi();
      if (myToken !== this.mountToken || !hostEl.isConnected) return;

      const playerVars = {
        autoplay: 1,
        controls: 1,
        rel: 0,
        playsinline: 1,
        modestbranding: 1,
        fs: 1,
        enablejsapi: 1,
      };
      if (typeof window !== 'undefined' && window.location?.origin && window.location.origin.startsWith('http')) {
        playerVars.origin = window.location.origin;
      }

      this.player = new YT.Player(playerMount, {
        width: '100%',
        height: '100%',
        videoId: cleanId,
        playerVars,
        events: {
          onReady: (ev) => {
            if (myToken !== this.mountToken) return;
            this.isReady = true;
            try {
              ev.target.setVolume(this.desiredVolume);
              if (this.desiredMuted) ev.target.mute();
              else ev.target.unMute();
              ev.target.playVideo();
            } catch {
              // autoplay may require tap on strict mobile Safari; controls remain visible
            }
            handlers.onReady?.(ev);
          },
          onStateChange: (ev) => {
            if (myToken !== this.mountToken) return;
            this.playerState = ev.data;
            handlers.onStateChange?.(ev.data, ev);
          },
          onError: (ev) => {
            if (myToken !== this.mountToken) return;
            this.isReady = false;
            handlers.onError?.({
              code: ev.data,
              message: getYouTubeErrorMessage(ev.data),
            });
          },
        },
      });
    } catch {
      if (myToken !== this.mountToken || !hostEl.isConnected) return;
      hostEl.innerHTML = '';
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(cleanId)}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`;
      iframe.title = 'Official YouTube Full Song Player';
      iframe.className = 'w-full h-full border-0';
      iframe.setAttribute(
        'allow',
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      );
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.setAttribute('allowfullscreen', '');
      hostEl.appendChild(iframe);
      handlers.onReady?.(null);
    }
  }
}
