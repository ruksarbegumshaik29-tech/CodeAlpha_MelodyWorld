// MELODY WORLD ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â HTML Template Renderers (Welcome/Auth, Workspace Views, Player Dock, Visualizer Studio)

import {
  ARTISTS,
  GENERATED_ART,
  LANGUAGES,
  POPULAR_PLAYLISTS,
  escapeHtml,
  filterCatalogSongs,
  formatTime,
  getPreviewAudioUrl,
  getVerifiedAudioDuration,
  hasVerifiedFullAudio,
  renderArtworkHtml,
} from './data.js';
import {
  HERO_ART,
  HERO_CATEGORIES,
  HERO_LANGUAGES,
  HERO_MOVIES,
  HERO_SONGS,
  SOUTH_INDIAN_HEROES,
  filterHeroSongs,
  filterHeroes,
  filterMovies,
} from './heroesData.js';
import { ICONS } from './icons.js';

const GOOGLE_ICON = `<svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"/></svg>`;

export function renderUserAvatarHtml(user, sizeClass = 'w-8 h-8 rounded-full shrink-0', textClass = 'text-xs') {
  const initial = (user?.name || user?.email || 'M')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  if (user?.photoURL) {
    return `
      <span class="relative overflow-hidden inline-flex items-center justify-center bg-[#15172b] ${sizeClass}">
        <img
          src="${escapeHtml(user.photoURL)}"
          alt="${escapeHtml(user.name || 'Profile')}"
          referrerpolicy="no-referrer"
          class="w-full h-full object-cover"
          onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
        />
        <span
          class="w-full h-full hidden items-center justify-center font-display font-bold text-white ${textClass}"
          style="background: linear-gradient(135deg, #8b5cf6, #ec4899);"
        >
          ${escapeHtml(initial)}
        </span>
      </span>
    `;
  }

  return `
    <span
      class="inline-flex items-center justify-center font-display font-bold text-white ${sizeClass} ${textClass}"
      style="background: linear-gradient(135deg, #8b5cf6, #ec4899);"
    >
      ${escapeHtml(initial)}
    </span>
  `;
}

export function renderAuthLoading(message = 'Restoring your secure listening session...') {
  return `
    <div class="min-h-screen mw-ambient-backdrop flex items-center justify-center p-6">
      <div class="mw-card p-8 text-center max-w-sm w-full space-y-3">
        <div class="font-display text-2xl font-bold tracking-tight text-white">MELODY WORLD</div>
        <p class="text-sm text-[#a8acc7]">${escapeHtml(message)}</p>
      </div>
    </div>
  `;
}

export function renderVerificationGate(state) {
  const { authUser, authError, authSuccess, authBusy } = state;

  return `
    <div class="min-h-screen mw-ambient-backdrop flex flex-col">
      <header class="w-full border-b border-white/10 bg-[#070710]/80 backdrop-blur-md">
        <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <span class="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            MELODY WORLD
          </span>
          <button
            type="button"
            data-action="logout"
            class="mw-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main class="flex-1 flex items-center justify-center p-6">
        <div class="mw-card p-8 sm:p-10 max-w-lg w-full space-y-6">
          <div>
            <p class="text-xs font-medium text-[#c4b5fd] mb-2">Email Verification Required</p>
            <h1 class="font-display text-2xl sm:text-3xl font-bold text-white">Verify your email address</h1>
            <p class="text-sm text-[#a8acc7] mt-2 leading-relaxed">
              We sent a verification link to <span class="text-white font-medium">${escapeHtml(
                authUser?.email || ''
              )}</span>. Open your inbox and click the link to protect your personal playlists and favourites.
            </p>
          </div>

          ${
            authError
              ? `<div role="alert" class="px-4 py-3 rounded-xl bg-[#ec4899]/15 border border-[#ec4899]/40 text-sm text-pink-200">${escapeHtml(
                  authError
                )}</div>`
              : ''
          }
          ${
            authSuccess
              ? `<div role="status" class="px-4 py-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-sm text-emerald-200">${escapeHtml(
                  authSuccess
                )}</div>`
              : ''
          }

          <div class="space-y-3">
            <button
              type="button"
              data-action="check-verification"
              ${authBusy ? 'disabled' : ''}
              class="w-full mw-btn-glow py-3 px-4 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              ${authBusy ? 'Checking Verification...' : "I've Verified ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â Open Melody World"}
            </button>

            <button
              type="button"
              data-action="resend-verification"
              ${authBusy ? 'disabled' : ''}
              class="w-full mw-btn-secondary py-2.5 px-4 rounded-xl text-sm font-medium cursor-pointer disabled:opacity-60"
            >
              Resend Verification Email
            </button>
          </div>

          <p class="text-xs text-[#727794] text-center">
            Tip: Check your spam or promotions folder if you do not see the email within a minute.
          </p>
        </div>
      </main>
    </div>
  `;
}

export function renderWelcomePage(state) {
  const {
    publicView = 'welcome',
    authError,
    authSuccess,
    authBusy,
    showPassword,
    authDraft = {},
  } = state;
  const draftName = authDraft.name || '';
  const draftEmail = authDraft.email || '';
  const draftLang = authDraft.favoriteLanguage || 'English';

  const isWelcome = publicView === 'welcome';
  const isLogin = publicView === 'login';
  const isSignup = publicView === 'signup';
  const isForgot = publicView === 'forgot';

  return `
    <div class="min-h-screen mw-ambient-backdrop flex flex-col">
      <!-- Public Header: Wordmark + Login & Sign Up actions only -->
      <header class="w-full border-b border-white/10 bg-[#070710]/85 backdrop-blur-md sticky top-0 z-30">
        <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            data-action="set-public-view"
            data-public-view="welcome"
            class="font-display text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2.5"
          >
            <span
              class="w-8 h-8 rounded-lg inline-flex items-center justify-center text-white shrink-0"
              style="background: linear-gradient(135deg, #8b5cf6, #ec4899, #3b82f6);"
            >
              ${ICONS.music}
            </span>
            <span>MELODY WORLD</span>
          </button>

          <div class="flex items-center gap-3 shrink-0">
            <button
              type="button"
              data-action="set-public-view"
              data-public-view="login"
              class="${
                isLogin ? 'mw-btn-glow' : 'mw-btn-secondary'
              } px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              data-action="set-public-view"
              data-public-view="signup"
              class="${
                isSignup ? 'mw-btn-glow' : isWelcome ? 'mw-btn-glow' : 'mw-btn-secondary'
              } px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      ${
        isWelcome
          ? `
        <!-- Pure Welcome / Landing Page Only (No catalog, playlists, artists, or language grids) -->
        <main class="flex-1 max-w-6xl w-full mx-auto px-6 py-10 sm:py-16 flex items-center">
          <section class="w-full rounded-3xl overflow-hidden border border-white/15 relative min-h-[520px] sm:min-h-[560px] flex items-end shadow-[0_24px_80px_rgba(139,92,246,0.22)]">
            <img
              src="${GENERATED_ART.heroStage}"
              alt="Melody World glowing concert stage"
              referrerpolicy="no-referrer"
              class="absolute inset-0 w-full h-full object-cover"
              onerror="this.style.display='none'"
            />
            <div
              class="absolute inset-0"
              style="background: linear-gradient(135deg, rgba(7,7,16,0.88) 0%, rgba(20,13,44,0.72) 48%, rgba(7,7,16,0.96) 100%);"
            ></div>

            <div class="relative z-10 w-full p-8 sm:p-14 lg:p-16">
              <div class="max-w-2xl space-y-6">
                <p class="text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#c4b5fd]">
                  Welcome to Melody World
                </p>
                <h1 class="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.06]">
                  Every Language. Every Mood. <span class="mw-gradient-text">Every Melody.</span>
                </h1>
                <p class="text-base sm:text-lg text-[#cbd0ea] leading-relaxed">
                  Step into your personal dark-neon music sanctuary. Sign in or create an account to unlock multi-language streaming, custom cloud playlists, favourites, and the live audio visualizer studio.
                </p>

                <div class="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    data-action="set-public-view"
                    data-public-view="login"
                    class="mw-btn-glow px-8 py-3.5 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer min-w-[150px]"
                  >
                    <span>Login</span>
                  </button>
                  <button
                    type="button"
                    data-action="set-public-view"
                    data-public-view="signup"
                    class="mw-btn-secondary px-8 py-3.5 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer min-w-[150px] border-[#ec4899]/50 hover:border-[#ec4899]"
                  >
                    <span>Sign Up</span>
                  </button>
                </div>

                <p class="text-xs text-[#a8acc7] pt-2">
                  Protected by Firebase Authentication ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Private playlists &amp; favourites saved per verified account
                </p>
              </div>
            </div>
          </section>
        </main>
      `
          : `
        <!-- Standalone Login / Registration / Forgot Password View -->
        <main class="flex-1 w-full px-6 py-10 sm:py-16 flex items-center justify-center">
          <div id="mw-auth-card" class="w-full max-w-md mw-card p-7 sm:p-9 shadow-[0_24px_70px_rgba(7,7,16,0.75)]">
            <div class="flex items-center justify-between gap-4 mb-5">
              <button
                type="button"
                data-action="set-public-view"
                data-public-view="welcome"
                class="text-xs font-medium text-[#a8acc7] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span aria-hidden="true">&larr;</span>
                <span>Back to Welcome</span>
              </button>
              <span class="text-xs font-medium text-[#c4b5fd]">
                ${isForgot ? 'Password Recovery' : isSignup ? 'New Account' : 'Member Login'}
              </span>
            </div>

            <h1 class="font-display text-2xl sm:text-3xl font-bold text-white mb-1.5">
              ${
                isForgot
                  ? 'Reset your password'
                  : isSignup
                  ? 'Create your account'
                  : 'Welcome back'
              }
            </h1>
            <p class="text-sm text-[#a8acc7] mb-6">
              ${
                isForgot
                  ? 'Enter your registered email address and we will send a password reset link.'
                  : isSignup
                  ? 'Register with email verification to unlock MELODY WORLD.'
                  : 'Log in to access your music dashboard, playlists, and favourites.'
              }
            </p>

            ${
              authError
                ? `<div role="alert" class="mb-4 px-4 py-3 rounded-xl bg-[#ec4899]/15 border border-[#ec4899]/40 text-sm text-pink-200">${escapeHtml(
                    authError
                  )}</div>`
                : ''
            }
            ${
              authSuccess
                ? `<div role="status" class="mb-4 px-4 py-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-sm text-emerald-200">${escapeHtml(
                    authSuccess
                  )}</div>`
                : ''
            }

            ${
              isForgot
                ? `
              <form id="mw-forgot-form" class="space-y-4" novalidate>
                <div>
                  <label for="forgot-email" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Registered Email Address</label>
                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    required
                    value="${escapeHtml(draftEmail)}"
                    placeholder="you@example.com"
                    class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  ${authBusy ? 'disabled' : ''}
                  class="w-full mw-btn-glow py-3 px-4 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  ${authBusy ? 'Sending Reset Link...' : 'Send Password Reset Email'}
                </button>
                <button
                  type="button"
                  data-action="set-public-view"
                  data-public-view="login"
                  class="w-full mw-btn-secondary py-2.5 px-4 rounded-xl text-sm font-medium cursor-pointer"
                >
                  Back to Login
                </button>
              </form>
            `
                : isSignup
                ? `
              <form id="mw-auth-form" class="space-y-3.5" novalidate>
                <div>
                  <label for="auth-name" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Full Name</label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    required
                    value="${escapeHtml(draftName)}"
                    placeholder="e.g. Riya Verma"
                    class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
                  />
                </div>

                <div>
                  <label for="auth-email" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Email Address</label>
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    required
                    value="${escapeHtml(draftEmail)}"
                    placeholder="you@example.com"
                    class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
                  />
                </div>

                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <label for="auth-password" class="block text-xs font-medium text-[#a8acc7]">Password</label>
                    <span class="text-[11px] text-[#727794]">8+ chars, letter &amp; number</span>
                  </div>
                  <div class="relative">
                    <input
                      id="auth-password"
                      name="password"
                      type="${showPassword ? 'text' : 'password'}"
                      required
                      placeholder="Create a strong password"
                      class="w-full px-4 py-2.5 pr-11 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
                    />
                    <button
                      type="button"
                      data-action="toggle-password-visibility"
                      aria-label="Toggle password visibility"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-[#a8acc7] hover:text-white p-1 cursor-pointer"
                    >
                      ${ICONS.eye}
                    </button>
                  </div>
                </div>

                <div>
                  <label for="auth-confirm-password" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Confirm Password</label>
                  <input
                    id="auth-confirm-password"
                    name="confirmPassword"
                    type="${showPassword ? 'text' : 'password'}"
                    required
                    placeholder="Re-enter your password"
                    class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
                  />
                </div>

                <div>
                  <label for="auth-language" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Primary Music Language</label>
                  <select
                    id="auth-language"
                    name="favoriteLanguage"
                    class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white focus:border-[#a855f7] focus:outline-none"
                  >
                    ${LANGUAGES.filter((l) => l !== 'All')
                      .map((l) => `<option value="${l}" ${draftLang === l ? 'selected' : ''}>${l}</option>`)
                      .join('')}
                  </select>
                </div>

                <button
                  type="submit"
                  ${authBusy ? 'disabled' : ''}
                  class="w-full mw-btn-glow py-3 px-4 rounded-xl text-sm font-semibold cursor-pointer mt-1 disabled:opacity-60"
                >
                  ${authBusy ? 'Creating Account...' : 'Sign Up & Send Verification'}
                </button>
              </form>

              <div class="my-4 flex items-center gap-3">
                <div class="h-px flex-1 bg-white/10"></div>
                <span class="text-xs text-[#727794]">or</span>
                <div class="h-px flex-1 bg-white/10"></div>
              </div>

              <button
                type="button"
                data-action="google-login"
                ${authBusy ? 'disabled' : ''}
                class="w-full mw-btn-secondary py-2.5 px-4 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                ${GOOGLE_ICON}
                <span>Continue with Google</span>
              </button>

              <p class="text-xs text-center text-[#a8acc7] mt-5">
                Already have an account?
                <button
                  type="button"
                  data-action="set-public-view"
                  data-public-view="login"
                  class="text-[#f472b6] hover:text-white font-semibold ml-1 cursor-pointer"
                >
                  Login
                </button>
              </p>
            `
                : `
              <form id="mw-auth-form" class="space-y-4" novalidate>
                <div>
                  <label for="auth-email" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Email Address</label>
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    required
                    value="${escapeHtml(draftEmail)}"
                    placeholder="you@example.com"
                    class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
                  />
                </div>

                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <label for="auth-password" class="block text-xs font-medium text-[#a8acc7]">Password</label>
                    <button
                      type="button"
                      data-action="set-public-view"
                      data-public-view="forgot"
                      class="text-xs text-[#c4b5fd] hover:text-white cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div class="relative">
                    <input
                      id="auth-password"
                      name="password"
                      type="${showPassword ? 'text' : 'password'}"
                      required
                      placeholder="Enter your password"
                      class="w-full px-4 py-2.5 pr-11 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
                    />
                    <button
                      type="button"
                      data-action="toggle-password-visibility"
                      aria-label="Toggle password visibility"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-[#a8acc7] hover:text-white p-1 cursor-pointer"
                    >
                      ${ICONS.eye}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  ${authBusy ? 'disabled' : ''}
                  class="w-full mw-btn-glow py-3 px-4 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  ${authBusy ? 'Signing In...' : 'Login'}
                </button>
              </form>

              <div class="my-4 flex items-center gap-3">
                <div class="h-px flex-1 bg-white/10"></div>
                <span class="text-xs text-[#727794]">or</span>
                <div class="h-px flex-1 bg-white/10"></div>
              </div>

              <button
                type="button"
                data-action="google-login"
                ${authBusy ? 'disabled' : ''}
                class="w-full mw-btn-secondary py-2.5 px-4 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                ${GOOGLE_ICON}
                <span>Sign in with Google</span>
              </button>

              <p class="text-xs text-center text-[#a8acc7] mt-5">
                New to MELODY WORLD?
                <button
                  type="button"
                  data-action="set-public-view"
                  data-public-view="signup"
                  class="text-[#f472b6] hover:text-white font-semibold ml-1 cursor-pointer"
                >
                  Sign Up
                </button>
              </p>
            `
            }
          </div>
        </main>
      `
      }

      <footer class="border-t border-white/10 py-5 px-6 text-xs text-[#727794]">
        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>MELODY WORLD ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Every Language. Every Mood. Every Melody.</span>
          <span>Secured by Firebase Authentication</span>
        </div>
      </footer>
    </div>
  `;
}

function renderSongCard(song, state) {
  const isCurrent = state.currentSongId === song.id;
  const isPlaying = isCurrent && state.isPlaying;
  const isFav = state.favorites.includes(song.id);

  return `
    <article
      class="mw-card mw-card-interactive p-3.5 group cursor-pointer ${isPlaying ? 'is-playing border-[#a855f7]/60' : ''}"
      data-action="play-song"
      data-song-id="${escapeHtml(song.id)}"
    >
      <div class="relative mb-3">
        ${renderArtworkHtml(song, 'aspect-square rounded-xl')}
        <button
          type="button"
          aria-label="${isPlaying ? 'Pause' : 'Play'} ${escapeHtml(song.title)}"
          class="mw-card-play mw-btn-glow absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
        >
          ${isPlaying ? ICONS.pause : ICONS.play}
        </button>
      </div>
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <h3 class="font-display font-semibold text-sm text-white truncate">${escapeHtml(song.title)}</h3>
          <button
            type="button"
            data-action="open-artist"
            data-artist-id="${escapeHtml(song.artistId || '')}"
            class="text-xs text-[#a8acc7] hover:text-white hover:underline truncate block max-w-full text-left mt-0.5 cursor-pointer"
          >
            ${escapeHtml(song.artist)}
          </button>
        </div>
        <button
          type="button"
          data-action="toggle-favorite"
          data-song-id="${escapeHtml(song.id)}"
          aria-label="${isFav ? 'Remove from favourites' : 'Add to favourites'}"
          class="p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
            isFav ? 'text-[#ec4899]' : 'text-[#727794] hover:text-white'
          }"
        >
          ${isFav ? ICONS.heartFilled : ICONS.heart}
        </button>
      </div>
      <div class="mt-2 flex items-center justify-between text-xs text-[#727794]">
        <span class="truncate">${escapeHtml(song.language)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(String(song.year || 2026))}</span>
        <span class="font-mono-tabular shrink-0">${formatTime(getVerifiedAudioDuration(song))}</span>
      </div>
    </article>
  `;
}

export function renderTrackTable(songs, state, options = {}) {
  const { showRemoveFromPlaylist = null, showDeleteUpload = false, showShortPreviewLabel = false, emptyMessage = 'No tracks match your selection.' } =
    options;

  if (!songs.length) {
    return `
      <div class="mw-card p-8 text-center">
        <p class="text-sm text-[#a8acc7]">${escapeHtml(emptyMessage)}</p>
      </div>
    `;
  }

  return `
    <div class="mw-card overflow-hidden" data-queue-ids="${escapeHtml(songs.map((s) => s.id).join(','))}">
      <div class="divide-y divide-white/[0.06]">
        ${songs
          .map((song, idx) => {
            const isCurrent = state.currentSongId === song.id;
            const isPlaying = isCurrent && state.isPlaying;
            const isFav = state.favorites.includes(song.id);
            const isFullTrack = hasVerifiedFullAudio(song);
            const hasVerifiedYt = Boolean(song.youtubeId && song.youtubeVerified !== false);
            const previewUrl = getPreviewAudioUrl(song);
            const verifiedDuration = song.isHeroMovieSong
              ? hasVerifiedYt
                ? Number(song.duration) || 0
                : getVerifiedAudioDuration(song)
              : getVerifiedAudioDuration(song);

            return `
              <div
                class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4 px-3 sm:px-4 py-2.5 hover:bg-white/[0.04] transition-colors group ${
                  isCurrent ? 'bg-[#8b5cf6]/10' : ''
                }"
              >
                <div class="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    data-action="play-song"
                    data-song-id="${escapeHtml(song.id)}"
                    aria-label="${isPlaying ? 'Pause' : 'Play'} ${escapeHtml(song.title)}"
                    class="w-9 h-9 flex items-center justify-center rounded-lg shrink-0 cursor-pointer transition-colors ${
                      isPlaying
                        ? 'mw-btn-glow'
                        : isCurrent
                        ? 'bg-[#15172b] border border-[#f472b6]/60 text-[#f472b6]'
                        : 'bg-[#15172b] border border-white/10 text-white hover:border-[#8b5cf6]/60'
                    }"
                  >
                    ${isPlaying ? ICONS.pause : ICONS.play}
                  </button>

                  <span class="hidden sm:inline font-mono-tabular text-xs text-[#727794] w-5 text-center shrink-0">${idx + 1}</span>

                  <div
                    data-action="play-song"
                    data-song-id="${escapeHtml(song.id)}"
                    class="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                  >
                    ${renderArtworkHtml(song, 'w-10 h-10 rounded-lg shrink-0')}
                    <div class="min-w-0">
                      <div class="text-sm font-medium truncate ${isCurrent ? 'text-[#f472b6]' : 'text-white'}">
                        ${escapeHtml(song.title)}
                      </div>
                      <div class="text-xs text-[#a8acc7] truncate">
                        ${
                          song.isHeroMovieSong
                            ? `${escapeHtml(song.singer || song.artist)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(
                                song.movieName || song.album || ''
                              )} (${escapeHtml(String(song.releaseYear || song.year || ''))}) ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${
                                hasVerifiedYt ? 'YouTube Full Video' : 'Full-Song Source UNVERIFIED'
                              }`
                            : `${escapeHtml(song.artist)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(song.language)}${
                                song.album ? ` ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(song.album)}` : ''
                              }`
                        }
                      </div>
                    </div>
                  </div>
                </div>

                <div class="hidden md:block text-xs text-[#727794] whitespace-nowrap shrink-0">
                  ${escapeHtml(song.category || (song.isUpload ? 'Uploaded MP3' : 'Studio'))}
                </div>

                <div class="flex flex-wrap items-center gap-1.5 shrink-0 ${
                  song.isHeroMovieSong ? 'w-full sm:w-auto justify-end' : ''
                }">
                  ${
                    song.isHeroMovieSong
                      ? `
                    ${
                      hasVerifiedYt
                        ? `
                      <button
                        type="button"
                        data-action="play-song"
                        data-song-id="${escapeHtml(song.id)}"
                        class="mw-btn-glow px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        ${isCurrent && state.playbackSource === 'youtube' && isPlaying ? ICONS.pause : ICONS.play}
                        <span>${isCurrent && state.playbackSource === 'youtube' && isPlaying ? 'Pause Full Song' : 'Full Song'}</span>
                      </button>
                    `
                        : `
                      <span class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 border border-amber-400/35 text-amber-300 whitespace-nowrap shrink-0">
                        UNVERIFIED
                      </span>
                    `
                    }
                    ${
                      song.hasAudioPreview && (song.previewAudioUrl || song.audioUrl)
                        ? `
                      <button
                        type="button"
                        data-action="play-preview"
                        data-song-id="${escapeHtml(song.id)}"
                        class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          isCurrent && state.playbackSource === 'audio' && isPlaying
                            ? 'bg-[#ec4899]/25 border border-[#ec4899]/60 text-[#f472b6]'
                            : 'mw-btn-secondary text-[#c4b5fd]'
                        }"
                      >
                        ${isCurrent && state.playbackSource === 'audio' && isPlaying ? 'Pause Preview' : showShortPreviewLabel ? 'Preview' : '30s Preview'}
                      </button>
                    `
                        : ''
                    }
                    ${
                      song.youtubeUrl
                        ? `
                      <a
                        href="${escapeHtml(song.youtubeUrl)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="mw-btn-secondary px-2 py-1.5 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <span>YouTube</span>
                        ${ICONS.externalLink}
                      </a>
                    `
                        : ''
                    }
                    ${
                      song.appleMusicUrl
                        ? `
                      <a
                        href="${escapeHtml(song.appleMusicUrl)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="mw-btn-secondary px-2 py-1.5 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <span>Apple Music</span>
                        ${ICONS.externalLink}
                      </a>
                    `
                        : ''
                    }
                  `
                      : ''
                  }
                  <button
                    type="button"
                    data-action="toggle-favorite"
                    data-song-id="${escapeHtml(song.id)}"
                    aria-label="${isFav ? 'Remove from favourites' : 'Add to favourites'}"
                    class="p-2 rounded-lg transition-colors cursor-pointer ${
                      isFav ? 'text-[#ec4899]' : 'text-[#727794] hover:text-white'
                    }"
                  >
                    ${isFav ? ICONS.heartFilled : ICONS.heart}
                  </button>
                  <button
                    type="button"
                    data-action="open-add-to-playlist"
                    data-song-id="${escapeHtml(song.id)}"
                    aria-label="Add to playlist"
                    title="Add to playlist"
                    class="p-2 rounded-lg text-[#727794] hover:text-white transition-colors cursor-pointer"
                  >
                    ${ICONS.listPlus}
                  </button>
                  ${
                    showRemoveFromPlaylist
                      ? `
                    <button
                      type="button"
                      data-action="remove-from-playlist"
                      data-playlist-id="${escapeHtml(showRemoveFromPlaylist)}"
                      data-song-id="${escapeHtml(song.id)}"
                      aria-label="Remove from playlist"
                      title="Remove from playlist"
                      class="p-2 rounded-lg text-[#727794] hover:text-[#ec4899] transition-colors cursor-pointer"
                    >
                      ${ICONS.trash}
                    </button>
                  `
                      : ''
                  }
                  ${
                    showDeleteUpload && song.isUpload
                      ? `
                    <button
                      type="button"
                      data-action="delete-upload"
                      data-song-id="${escapeHtml(song.id)}"
                      aria-label="Delete uploaded track"
                      title="Delete uploaded track"
                      class="p-2 rounded-lg text-[#727794] hover:text-[#ec4899] transition-colors cursor-pointer"
                    >
                      ${ICONS.trash}
                    </button>
                  `
                      : ''
                  }
                  <span class="font-mono-tabular text-xs text-[#a8acc7] w-11 text-right">${
                    verifiedDuration ? formatTime(verifiedDuration) : 'ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â'
                  }</span>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}


function renderHomeView(state, allSongs) {
  const availableLanguages = ['All', 'Telugu', 'Hindi', 'Tamil', 'Kannada'];
  const selectedLanguage = availableLanguages.includes(state.languageFilter)
    ? state.languageFilter
    : 'All';

  const cinemaSongs = filterHeroSongs('', selectedLanguage, 'All');

  return `
    <div class="space-y-8">
      <section class="relative overflow-hidden rounded-3xl border border-white/10 p-7 md:p-10"
        style="background:linear-gradient(120deg,#241044,#17152f 55%,#32133c)">
        <div class="relative z-10 max-w-2xl">
          <span class="text-xs font-bold tracking-[0.25em] text-purple-300 uppercase">
            YOUR MUSIC UNIVERSE
          </span>
          <h1 class="font-display text-3xl md:text-5xl font-bold text-white mt-3">
            Discover Your Sound.
          </h1>
          <p class="text-sm md:text-base text-purple-100/70 mt-3">
            Find your favourite songs, artists and movie soundtracks.
            Music for every moment.
          </p>
          <div class="flex flex-wrap gap-3 mt-6">
            <span class="mw-btn-glow px-4 py-2 rounded-xl text-sm font-semibold">
              ${cinemaSongs.length.toLocaleString()} Songs
            </span>
            <button type="button" data-action="navigate" data-view="search"
              class="mw-btn-secondary px-4 py-2 rounded-xl text-sm cursor-pointer">
              ${ICONS.search} Explore Music
            </button>
          </div>
        </div>
      </section>

      ${renderHeroesHubView(state, false)}
    </div>
  `;
}
export function renderSearchResultsMarkup(state, allSongs) {
  const rawQuery = state.searchQuery || '';
  const q = rawQuery.trim().toLowerCase();
  const lang = state.languageFilter || 'All';

  const heroLangFilter = ['Telugu', 'Hindi', 'Tamil', 'Kannada', 'All'].includes(lang)
    ? lang
    : '__none__';

  const matchingHeroes =
    lang === 'My Uploads' || heroLangFilter === '__none__'
      ? []
      : filterHeroes(rawQuery, heroLangFilter);

  const matchingMovies =
    lang === 'My Uploads' || heroLangFilter === '__none__' || !q
      ? []
      : filterMovies(rawQuery, heroLangFilter);

  const matchingHeroSongs =
    lang === 'My Uploads' || heroLangFilter === '__none__' || !q
      ? []
      : filterHeroSongs(rawQuery, heroLangFilter, 'All');
const onlineMovieSongs =
  state.onlineMovieQuery === rawQuery.trim()
    ? (state.onlineMovieSongs || [])
    : [];
  const totalSongCount = matchingHeroSongs.length + onlineMovieSongs.length;

  const filterSummary = q
    ? `${totalSongCount} ${
        totalSongCount === 1 ? 'song' : 'songs'
      } matching "${rawQuery.trim()}"${
        lang !== 'All' ? ` in ${lang}` : ' across all languages'
      }`
    : 'Search movie songs by title, singer, or movie name';
    const noMovieResults =
  q &&
  !matchingHeroSongs.length &&
  !matchingHeroes.length &&
  !matchingMovies.length &&
  !onlineMovieSongs.length &&
  state.onlineMovieSearchStatus !== 'loading';
  
  return `
    <div class="space-y-8">

      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-[#a8acc7]">
          ${escapeHtml(filterSummary)}
        </p>

        ${
          q || lang !== 'All'
            ? `
          <div class="flex items-center gap-2">
            ${
              q
                ? `<button type="button" data-action="clear-search" class="text-xs font-medium text-[#f472b6] hover:text-white cursor-pointer whitespace-nowrap">Clear search</button>`
                : ''
            }

            ${
              q && lang !== 'All'
                ? `<span class="text-xs text-[#727794]" aria-hidden="true">ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â·</span>`
                : ''
            }

            ${
              lang !== 'All'
                ? `<button type="button" data-action="set-language-filter" data-language="All" class="text-xs font-medium text-[#60a5fa] hover:text-white cursor-pointer whitespace-nowrap">Show all languages</button>`
                : ''
            }
          </div>
        `
            : ''
        }
      </div>

      ${
        matchingHeroes.length && q
          ? `
        <section>
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-display text-lg font-bold text-white">Cinema Heroes</h3>
            <span class="text-xs text-[#727794] font-mono-tabular">${matchingHeroes.length} heroes</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            ${matchingHeroes.map((h) => renderHeroCard(h)).join('')}
          </div>
        </section>
      `
          : ''
      }

      ${
        matchingMovies.length
          ? `
        <section>
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-display text-lg font-bold text-white">Movies</h3>
            <span class="text-xs text-[#727794] font-mono-tabular">${matchingMovies.length} films</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            ${matchingMovies.map((m) => renderMoviePosterCard(m, { openHeroOnClick: true })).join('')}
          </div>
        </section>
      `
          : ''
      }

      ${
        matchingHeroSongs.length
          ? `
        <section>
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-display text-lg font-bold text-white">Movie Songs</h3>
            <span class="text-xs text-[#727794] font-mono-tabular">${matchingHeroSongs.length} tracks</span>
          </div>

          ${renderHeroSongTable(matchingHeroSongs, state, {
            showMovieAndHero: true,
          })}
        </section>
      `
          : ''
      }

      ${
        onlineMovieSongs.length
          ? `
        <section>
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-display text-lg font-bold text-white">Movie Songs</h3>
            <span class="text-xs text-[#727794] font-mono-tabular">${onlineMovieSongs.length} tracks</span>
          </div>
          <p class="text-xs text-[#a8acc7] mb-3">
            Explore movie songs with artwork and full-length YouTube playback.
          </p>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" data-queue-ids="${escapeHtml(onlineMovieSongs.map((song) => song.id).join(','))}">
            ${onlineMovieSongs.map((song) => renderSongCard(song, state)).join('')}
          </div>
        </section>
      `
          : ''
      }

      ${
        q && state.onlineMovieSearchStatus === 'loading'
          ? `
        <div class="mw-card p-5 text-center text-sm text-[#a8acc7]">
          Searching YouTube for movie songs...
        </div>
      `
          : ''
      }
      ${
        noMovieResults
          ? `
        <section>
          <div class="mw-card p-8 sm:p-10 text-center space-y-4">
            <div class="w-12 h-12 rounded-2xl bg-[#8b5cf6]/15 text-[#c4b5fd] flex items-center justify-center mx-auto">
              ${ICONS.search}
            </div>

            <div class="max-w-md mx-auto space-y-1.5">
              <h4 class="font-display text-lg font-semibold text-white">No movie songs found</h4>
              <p class="text-sm text-[#a8acc7]">
                No movie songs matched "${escapeHtml(rawQuery.trim())}"${
                  lang !== 'All' ? ` in ${escapeHtml(lang)}` : ''
                }. Try searching by song title, singer name, or movie name.
              </p>
            </div>

            <button
              type="button"
              data-action="clear-search"
              class="mw-btn-glow px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        </section>
      `
          : ''
      }

    </div>
  `;
}



function renderSearchView(state, allSongs) {
  const rawQuery = state.searchQuery || '';
  const lang = state.languageFilter || 'All';

  return `
    <div class="space-y-8">
      <div class="mw-card p-5 space-y-4">
        <div class="relative">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-[#a8acc7]">${ICONS.search}</span>
          <input
            id="mw-search-page-input" style="pointer-events:auto;user-select:text;-webkit-user-select:text;position:relative;z-index:20;" style="pointer-events:auto;user-select:text;-webkit-user-select:text;position:relative;z-index:20;"
            type="text"
            inputmode="search"
            autocomplete="off"
            value="${escapeHtml(rawQuery)}"
            placeholder="Search by song title, singer, or movie name..."
            class="w-full pl-11 pr-24 py-3 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#ec4899] focus:outline-none"
          />
          <button
            id="mw-page-clear-btn"
            type="button"
            data-action="clear-search"
            aria-label="Clear search"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer ${
              rawQuery ? 'inline-flex items-center gap-1' : 'hidden'
            }"
          >
            <span>Clear</span>
          </button>
        </div>
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          ${[...LANGUAGES, 'My Uploads']
            .map(
              (l) => `
            <button
              type="button"
              data-action="set-language-filter"
              data-language="${l}"
              class="px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                lang === l
                  ? 'mw-btn-glow'
                  : 'bg-[#070710] text-[#a8acc7] border border-white/10 hover:text-white'
              }"
            >
              ${l}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div id="mw-search-results-container">
        ${renderSearchResultsMarkup(state, allSongs)}
      </div>
    </div>
  `;
}
function renderFavoritesView(state, allSongs) {
  const favSongs = state.favorites
    .map((id) => allSongs.find((s) => s.id === id))
    .filter(Boolean);

  return `
    <div class="space-y-6">
      <div class="mw-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#22123c] via-[#15132b] to-[#0e1429]">
        <div>
          <p class="text-xs font-medium text-[#f472b6] mb-1">Personal Collection</p>
          <h2 class="font-display text-3xl font-bold text-white">Favourite Songs</h2>
          <p class="text-sm text-[#a8acc7] mt-1 font-mono-tabular">${favSongs.length} saved tracks</p>
        </div>
        ${
          favSongs.length
            ? `
          <button
            type="button"
            data-action="play-queue"
            data-song-ids="${escapeHtml(favSongs.map((s) => s.id).join(','))}"
            class="mw-btn-glow px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ${ICONS.play}
            <span>Play Favourites</span>
          </button>
        `
            : ''
        }
      </div>

      ${renderTrackTable(favSongs, state, {
        emptyMessage: 'You have not added any favourite songs yet. Tap the heart icon on any track to save it here.',
      })}
    </div>
  `;
}

function renderRecentView(state, allSongs) {
  const recentSongs = state.recent
    .map((entry) => {
      const song = allSongs.find((s) => s.id === entry.songId);
      return song ? { ...song, playedAt: entry.playedAt } : null;
    })
    .filter(Boolean);

  return `
    <div class="space-y-6">
      <div class="mw-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[#60a5fa] mb-1">Listening History</p>
          <h2 class="font-display text-3xl font-bold text-white">Recently Played</h2>
          <p class="text-sm text-[#a8acc7] mt-1 font-mono-tabular">${recentSongs.length} tracks in history</p>
        </div>
        ${
          recentSongs.length
            ? `
          <button
            type="button"
            data-action="play-queue"
            data-song-ids="${escapeHtml(recentSongs.map((s) => s.id).join(','))}"
            class="mw-btn-glow px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ${ICONS.play}
            <span>Replay History</span>
          </button>
        `
            : ''
        }
      </div>

      ${renderTrackTable(recentSongs, state, {
        emptyMessage: 'Play any song to start building your Recently Played timeline.',
      })}
    </div>
  `;
}

function renderPlaylistView(state, allSongs) {
  const editorial = POPULAR_PLAYLISTS.find((p) => p.id === state.activePlaylistId);
  const custom = state.playlists.find((p) => p.id === state.activePlaylistId);
  const playlist = editorial || custom;

  if (!playlist) {
    return `<div class="mw-card p-8 text-sm text-[#a8acc7]">Playlist not found.</div>`;
  }

  const isCustom = Boolean(custom);
  const songs = playlist.songIds.map((id) => allSongs.find((s) => s.id === id)).filter(Boolean);

  return `
    <div class="space-y-6">
      <div class="mw-card p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6 bg-gradient-to-br from-[#1b1436] via-[#111226] to-[#0b0d1b]">
        <div class="flex flex-col sm:flex-row sm:items-center gap-5">
          ${renderArtworkHtml(playlist, 'w-28 h-28 rounded-2xl shrink-0')}
          <div>
            <p class="text-xs font-medium text-[#c4b5fd] mb-1">${isCustom ? 'Custom Playlist' : 'Curated Playlist'}</p>
            <h2 class="font-display text-3xl font-bold text-white">${escapeHtml(playlist.title || playlist.name)}</h2>
            <p class="text-sm text-[#a8acc7] mt-1">${escapeHtml(
              playlist.subtitle || playlist.description || 'Personal mix saved in your library'
            )}</p>
            <p class="text-xs text-[#727794] mt-2 font-mono-tabular">${songs.length} songs</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3 shrink-0">
          ${
            songs.length
              ? `
            <button
              type="button"
              data-action="play-queue"
              data-song-ids="${escapeHtml(songs.map((s) => s.id).join(','))}"
              class="mw-btn-glow px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              ${ICONS.play}
              <span>Play All</span>
            </button>
          `
              : ''
          }
          ${
            isCustom
              ? `
            <button
              type="button"
              data-action="delete-playlist"
              data-playlist-id="${escapeHtml(playlist.id)}"
              class="mw-btn-secondary px-4 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap hover:text-[#ec4899] cursor-pointer"
            >
              ${ICONS.trash}
              <span>Delete Playlist</span>
            </button>
          `
              : ''
          }
        </div>
      </div>

      ${renderTrackTable(songs, state, {
        showRemoveFromPlaylist: isCustom ? playlist.id : null,
        emptyMessage: isCustom
          ? 'This playlist is empty. Click the + playlist button next to any song to add tracks here.'
          : 'No songs in this playlist.',
      })}
    </div>
  `;
}

function renderArtistView(state, allSongs) {
  const artist = ARTISTS.find((a) => a.id === state.activeArtistId) || ARTISTS[0];
  const songs = allSongs.filter((s) => s.artistId === artist.id || s.artist === artist.name);

  return `
    <div class="space-y-6">
      <div class="mw-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-br from-[#191438] via-[#101224] to-[#0a0c18]">
        <div class="flex flex-col sm:flex-row sm:items-center gap-6">
          ${renderArtworkHtml(artist, 'w-28 h-28 rounded-full shrink-0')}
          <div>
            <p class="text-xs font-medium text-[#60a5fa] mb-1">${escapeHtml(artist.primaryLanguage)} Artist ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(
              artist.monthlyListeners
            )}</p>
            <h2 class="font-display text-3xl font-bold text-white">${escapeHtml(artist.name)}</h2>
            <p class="text-sm text-[#a8acc7] mt-2 max-w-2xl leading-relaxed">${escapeHtml(artist.bio)}</p>
          </div>
        </div>
        ${
          songs.length
            ? `
          <button
            type="button"
            data-action="play-queue"
            data-song-ids="${escapeHtml(songs.map((s) => s.id).join(','))}"
            class="mw-btn-glow px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ${ICONS.play}
            <span>Play Discography</span>
          </button>
        `
            : ''
        }
      </div>

      <section>
        <h3 class="font-display text-xl font-bold text-white mb-4">Tracks by ${escapeHtml(artist.name)}</h3>
        ${renderTrackTable(songs, state)}
      </section>
    </div>
  `;
}

function renderUploadView(state, allSongs) {
  const uploads = allSongs.filter((s) => s.isUpload);

  return `
    <div class="space-y-8">
      <div class="mw-card p-6 sm:p-8">
        <h2 class="font-display text-2xl font-bold text-white mb-2">Upload Your MP3 & Audio Files</h2>
        <p class="text-sm text-[#a8acc7] mb-6">
          Import local MP3, WAV, OGG, or M4A tracks directly into your browser library. Uploaded songs play through the full audio player, visualizer, favourites, and custom playlists.
        </p>

        <div class="grid md:grid-cols-3 gap-4 mb-5">
          <div>
            <label for="upload-language" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Tag Language</label>
            <select
              id="upload-language"
              class="w-full px-3.5 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white focus:border-[#a855f7] focus:outline-none"
            >
              ${LANGUAGES.filter((l) => l !== 'All')
                .map((l) => `<option value="${l}">${l}</option>`)
                .join('')}
            </select>
          </div>
          <div>
            <label for="upload-artist" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Artist Name (Optional)</label>
            <input
              id="upload-artist"
              type="text"
              placeholder="Auto-detected or Local Artist"
              class="w-full px-3.5 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
            />
          </div>
          <div class="flex items-end">
            <label
              for="mw-mp3-file-input"
              class="w-full mw-btn-glow py-2.5 px-4 rounded-xl text-sm font-semibold text-center cursor-pointer inline-flex items-center justify-center gap-2"
            >
              ${ICONS.upload}
              <span>Choose MP3 Files</span>
            </label>
            <input id="mw-mp3-file-input" type="file" accept=".mp3,.wav,.ogg,.m4a,.flac,audio/*" multiple class="hidden" />
          </div>
        </div>

        <div
          id="mw-dropzone"
          class="border border-dashed border-[#8b5cf6]/50 rounded-2xl p-8 text-center bg-[#070710]/60 hover:bg-[#15172b]/60 transition-colors"
        >
          <div class="w-11 h-11 rounded-xl bg-[#8b5cf6]/20 text-[#c4b5fd] flex items-center justify-center mx-auto mb-3">
            ${ICONS.music}
          </div>
          <p class="text-sm font-medium text-white">Drag and drop MP3 or WAV files anywhere in this box</p>
          <p class="text-xs text-[#727794] mt-1">Stored locally in your browser via IndexedDB & LocalStorage</p>
        </div>
      </div>

      <section>
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-display text-xl font-bold text-white">Your Uploaded Tracks</h3>
          <span class="text-xs text-[#727794] font-mono-tabular">${uploads.length} files</span>
        </div>
        ${renderTrackTable(uploads, state, {
          showDeleteUpload: true,
          emptyMessage: 'No MP3 files uploaded yet. Choose or drop an audio file above to play it immediately.',
        })}
      </section>
    </div>
  `;
}

function renderProfileView(state) {
  const { user, favorites, playlists, stats, uploads, profileStatus } = state;

  return `
    <div class="max-w-4xl space-y-8">
      <div class="mw-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div class="flex items-center gap-5">
          ${renderUserAvatarHtml(user, 'w-20 h-20 rounded-full shrink-0', 'text-2xl')}
          <div>
            <h2 class="font-display text-2xl font-bold text-white">${escapeHtml(user.name)}</h2>
            <p class="text-sm text-[#a8acc7]">${escapeHtml(user.email)}</p>
            <p class="text-xs text-[#727794] mt-1">
              <span class="${user.emailVerified ? 'text-emerald-300' : 'text-pink-300'}">${
    user.emailVerified ? 'Verified Account' : 'Pending Verification'
  }</span> ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Preferred language: ${escapeHtml(user.favoriteLanguage || 'English')}
            </p>
          </div>
        </div>
        <button
          type="button"
          data-action="logout"
          class="mw-btn-secondary px-4 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          ${ICONS.logout}
          <span>Sign Out</span>
        </button>
      </div>

      <!-- Listening Stats -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="mw-card p-5">
          <div class="text-xs text-[#a8acc7]">Total Plays</div>
          <div class="font-display font-mono-tabular text-2xl font-bold text-white mt-1">${stats.totalPlays || 0}</div>
        </div>
        <div class="mw-card p-5">
          <div class="text-xs text-[#a8acc7]">Favourites</div>
          <div class="font-display font-mono-tabular text-2xl font-bold text-white mt-1">${favorites.length}</div>
        </div>
        <div class="mw-card p-5">
          <div class="text-xs text-[#a8acc7]">Playlists</div>
          <div class="font-display font-mono-tabular text-2xl font-bold text-white mt-1">${playlists.length}</div>
        </div>
        <div class="mw-card p-5">
          <div class="text-xs text-[#a8acc7]">Uploaded MP3s</div>
          <div class="font-display font-mono-tabular text-2xl font-bold text-white mt-1">${uploads.length}</div>
        </div>
      </div>

      <!-- Edit Profile Form -->
      <form id="mw-profile-form" class="mw-card p-6 sm:p-8 space-y-5">
        <h3 class="font-display text-lg font-bold text-white">Edit Profile Settings</h3>
        ${
          profileStatus
            ? `<div role="${profileStatus.type === 'error' ? 'alert' : 'status'}" class="px-4 py-3 rounded-xl text-sm ${
                profileStatus.type === 'error'
                  ? 'bg-[#ec4899]/15 border border-[#ec4899]/40 text-pink-200'
                  : 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-200'
              }">${escapeHtml(profileStatus.text)}</div>`
            : ''
        }
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label for="profile-name" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Display Name</label>
            <input
              id="profile-name"
              name="name"
              type="text"
              required
              maxlength="100"
              value="${escapeHtml(user.name)}"
              class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white focus:border-[#a855f7] focus:outline-none"
            />
          </div>
          <div>
            <label for="profile-language" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Favorite Language</label>
            <select
              id="profile-language"
              name="favoriteLanguage"
              class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white focus:border-[#a855f7] focus:outline-none"
            >
              ${LANGUAGES.filter((l) => l !== 'All')
                .map(
                  (l) => `<option value="${l}" ${user.favoriteLanguage === l ? 'selected' : ''}>${l}</option>`
                )
                .join('')}
            </select>
          </div>
        </div>

        <div>
          <label for="profile-photo-url" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Profile Picture URL (Optional)</label>
          <input
            id="profile-photo-url"
            name="photoURL"
            type="text"
            maxlength="500"
            value="${escapeHtml(user.photoURL || '')}"
            placeholder="https://... or choose a studio preset below"
            class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
          />
          <div class="flex flex-wrap items-center gap-2 mt-2.5 text-xs text-[#727794]">
            <span>Studio presets:</span>
            <button type="button" data-action="set-avatar-preset" data-url="${GENERATED_ART.femaleVocalist}" class="text-[#c4b5fd] hover:text-white cursor-pointer">Vocalist</button>
            <span aria-hidden="true">ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â·</span>
            <button type="button" data-action="set-avatar-preset" data-url="${GENERATED_ART.maleProducer}" class="text-[#c4b5fd] hover:text-white cursor-pointer">Producer</button>
            <span aria-hidden="true">ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â·</span>
            <button type="button" data-action="set-avatar-preset" data-url="" class="text-[#f472b6] hover:text-white cursor-pointer">Monogram</button>
          </div>
        </div>

        <button type="submit" class="mw-btn-glow px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer">
          Save Profile
        </button>
      </form>
    </div>
  `;
}

function renderHeroCard(hero) {
  const heroMovies = HERO_MOVIES.filter((m) => m.heroId === hero.id);
  const heroSongs = HERO_SONGS.filter((s) => s.heroId === hero.id);
  const initials = hero.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return `
    <button
      type="button"
      data-action="open-hero"
      data-hero-id="${escapeHtml(hero.id)}"
      class="mw-card mw-card-interactive overflow-hidden text-left group cursor-pointer flex flex-col"
    >
      <div class="relative aspect-square w-full overflow-hidden bg-[#121329]">
        <div
          class="hidden absolute inset-0 items-center justify-center font-display text-4xl font-bold text-white/90 select-none"
          style="background: linear-gradient(135deg, ${escapeHtml(hero.palette?.[0] || '#312e81')}55, ${escapeHtml(
            hero.palette?.[1] || '#1e1b4b'
          )}88);"
        >
          ${escapeHtml(initials)}
        </div>
        ${
          hero.posterImage
            ? `<img
          src="${escapeHtml(hero.posterImage)}"
          alt="${escapeHtml(hero.name)}"
          referrerpolicy="no-referrer"
          loading="lazy"
          class="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
          onerror="this.style.display='none';if(this.previousElementSibling){this.previousElementSibling.classList.remove('hidden');this.previousElementSibling.classList.add('flex');}"
        />`
            : `<div
          class="flex w-full h-full items-center justify-center font-display text-4xl font-bold text-white/90 select-none"
          style="background: linear-gradient(135deg, ${escapeHtml(hero.palette?.[0] || '#312e81')}55, ${escapeHtml(
            hero.palette?.[1] || '#1e1b4b'
          )}88);"
        >
          ${escapeHtml(initials)}
        </div>`
        }
        <div
          class="absolute inset-0"
          style="background: linear-gradient(180deg, rgba(7,7,16,0.12) 0%, rgba(7,7,16,0.88) 100%);"
        ></div>
        <div class="absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-2">
          <div>
            <p class="text-[11px] font-medium text-[#c4b5fd] truncate">${escapeHtml(hero.epithet)}</p>
            <h3 class="font-display font-bold text-base text-white truncate group-hover:text-[#f472b6] transition-colors">
              ${escapeHtml(hero.name)}
            </h3>
          </div>
          <span
            class="w-8 h-8 rounded-full shrink-0 inline-flex items-center justify-center font-display text-xs font-bold text-white border border-white/25"
            style="background: linear-gradient(135deg, ${escapeHtml(hero.palette?.[0] || '#8b5cf6')}, ${escapeHtml(
              hero.palette?.[1] || '#ec4899'
            )});"
          >
            ${escapeHtml(initials)}
          </span>
        </div>
      </div>
      <div class="px-3.5 py-2.5 flex items-center justify-between text-xs text-[#a8acc7] font-mono-tabular">
        <span>${escapeHtml(hero.language)}</span>
        <span>${heroMovies.length} movies ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${heroSongs.length} songs</span>
      </div>
    </button>
  `;
}

function renderMoviePosterCard(movie, options = {}) {
  const { openHeroOnClick = false, isSelected = false } = options;
  const actionAttr = openHeroOnClick
    ? `data-action="open-hero" data-hero-id="${escapeHtml(movie.heroId)}" data-movie-id="${escapeHtml(movie.id)}"`
    : `data-action="select-hero-movie" data-movie-id="${escapeHtml(movie.id)}"`;
  const actualSongCount = HERO_SONGS.filter((s) => s.movieId === movie.id).length;
  const countLabel = `${actualSongCount} ${actualSongCount === 1 ? 'song' : 'songs'}`;

  return `
    <button
      type="button"
      ${actionAttr}
      class="mw-card mw-card-interactive overflow-hidden text-left group cursor-pointer ${
        isSelected ? 'border-[#ec4899]/70' : ''
      }"
    >
      <div class="relative aspect-square w-full overflow-hidden bg-[#121329]">
        <img
          src="${escapeHtml(movie.posterImage)}"
          alt="${escapeHtml(movie.title)} (${escapeHtml(String(movie.year))}) poster"
          referrerpolicy="no-referrer"
          loading="lazy"
          class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onerror="this.onerror=null;this.src='/src/assets/images/poster_mass_action_1796235594306.jpg';"
        />
        <div
          class="absolute inset-0"
          style="background: linear-gradient(180deg, rgba(7,7,16,0.12) 0%, rgba(7,7,16,0.62) 55%, rgba(7,7,16,0.96) 100%);"
        ></div>
        <div class="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[11px] font-mono-tabular font-bold text-[#f472b6] shadow-lg flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full bg-[#f472b6]"></span>
          <span>${countLabel}</span>
        </div>
        <div class="absolute inset-x-3.5 bottom-3 space-y-1">
          <div class="text-xs font-mono-tabular font-semibold text-[#f472b6]">${escapeHtml(String(movie.year))}</div>
          <h4 class="font-display font-bold text-sm sm:text-base text-white leading-snug line-clamp-2">
            ${escapeHtml(movie.title)}
          </h4>
          <p class="text-xs text-[#cbd0ea] truncate">${escapeHtml(movie.heroName)}</p>
        </div>
      </div>
      <div class="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-[#a8acc7]">
        <span class="truncate">${escapeHtml(movie.musicDirector)}</span>
        <span class="font-mono-tabular shrink-0 text-[#f472b6] font-semibold bg-[#f472b6]/10 px-2 py-0.5 rounded border border-[#f472b6]/20">${countLabel}</span>
      </div>
    </button>
  `;
}

function renderHeroSongTable(songs, state, options = {}) {
  const {
    showMovieAndHero = true,
    emptyMessage = 'No songs match your selected hero, movie, or category.',
    maxItems = showMovieAndHero ? 80 : null,
    showShortPreviewLabel = false,
  } = options;

  if (!songs.length) {
    return `
      <div class="mw-card p-8 text-center">
        <p class="text-sm text-[#a8acc7]">${escapeHtml(emptyMessage)}</p>
      </div>
    `;
  }

  const visibleSongs = maxItems && songs.length > maxItems ? songs.slice(0, maxItems) : songs;

  return `
    <div class="mw-card overflow-hidden" data-queue-ids="${escapeHtml(visibleSongs.map((s) => s.id).join(','))}">
      <div class="divide-y divide-white/[0.06]">
        ${visibleSongs
          .map((song, idx) => {
            const isCurrent = state.currentSongId === song.id;
            const isPlaying = isCurrent && state.isPlaying;
            const isFav = state.favorites.includes(song.id);
            const hasVerifiedYt = Boolean(song.youtubeId && song.youtubeVerified !== false);
            const isYtActive = isCurrent && state.playbackSource === 'youtube' && (state.youtubeInlineActive || state.modal?.type === 'stream-embed');

            return `
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 hover:bg-white/[0.04] transition-colors ${
                isCurrent ? 'bg-[#8b5cf6]/10' : ''
              }">
                <div class="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    data-action="${song.isOnlineMovieSong ? 'play-preview' : 'play-song'}"
                    data-song-id="${escapeHtml(song.id)}"
                    aria-label="${isPlaying ? 'Pause' : 'Play'} ${escapeHtml(song.title)}"
                    class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      isPlaying
                        ? 'mw-btn-glow'
                        : isCurrent
                        ? 'bg-[#15172b] border border-[#f472b6]/60 text-[#f472b6]'
                        : 'bg-[#15172b] border border-white/10 text-white hover:border-[#8b5cf6]/60'
                    }"
                  >
                    ${isPlaying ? ICONS.pause : ICONS.play}
                  </button>

                  <div
                    data-action="${song.isOnlineMovieSong ? 'play-preview' : 'play-song'}"
                    data-song-id="${escapeHtml(song.id)}"
                    class="min-w-0 flex-1 cursor-pointer"
                  >
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="font-mono-tabular text-xs text-[#727794] w-5 shrink-0">${idx + 1}</span>
                      <span class="text-sm font-semibold truncate ${
                        isCurrent ? 'text-[#f472b6]' : 'text-white'
                      }">
                        ${escapeHtml(song.title)}
                      </span>
                    </div>
                    <div class="text-xs text-[#a8acc7] mt-0.5 truncate">
                      Singer: <span class="text-white/90">${escapeHtml(song.singer)}</span>
                      <span aria-hidden="true"> ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· </span>
                      Music: <span class="text-white/90">${escapeHtml(song.musicDirector)}</span>
                    </div>
                    <div class="text-xs text-[#727794] mt-0.5 truncate">
                      Movie: ${escapeHtml(song.movieName)} (${escapeHtml(String(song.releaseYear))})
                      ${
                        showMovieAndHero
                          ? `<span aria-hidden="true"> ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· </span>${escapeHtml(song.heroName)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(song.language)}`
                          : ''
                      }
                      <span aria-hidden="true"> ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· </span>
                      <span class="text-[#c4b5fd]">${escapeHtml(song.category)}</span>
                      <span aria-hidden="true"> ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· </span>
                      ${
                        hasVerifiedYt
                          ? (song.isOnlineYoutubeSong
                            ? '<span class="text-emerald-400 font-medium">YouTube Playback Available</span>'
                            : '<span class="text-emerald-400 font-medium">YouTube Full Song</span>')
                          : song.isOnlineMovieSong
                          ? '<span class="text-[#60a5fa] font-medium">Apple Music Match</span>'
                          : '<span class="text-amber-400 font-semibold">Full-Song Source UNVERIFIED</span>'
                      }
                      ${song.hasAudioPreview ? ' ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· <span class="text-[#60a5fa]">30s Preview Available</span>' : ''}
                    </div>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-1.5 sm:justify-end shrink-0">
                  ${
                    hasVerifiedYt
                      ? `
                    <button
                      type="button"
                      data-action="${song.isOnlineMovieSong ? 'play-preview' : 'play-song'}"
                      data-song-id="${escapeHtml(song.id)}"
                      class="mw-btn-glow px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      ${isYtActive && isPlaying ? ICONS.pause : ICONS.play}
                      <span>${isYtActive && isPlaying ? 'Pause Full Song' : 'Full Song'}</span>
                    </button>
                  `
                      : `
                    <span class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 border border-amber-400/35 text-amber-300 whitespace-nowrap shrink-0">
                      UNVERIFIED
                    </span>
                  `
                  }

                  ${
                    song.hasAudioPreview && (song.previewAudioUrl || song.audioUrl)
                      ? `
                    <button
                      type="button"
                      data-action="play-preview"
                      data-song-id="${escapeHtml(song.id)}"
                      class="px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        isCurrent && state.playbackSource === 'audio' && isPlaying
                          ? 'bg-[#ec4899]/25 border border-[#ec4899]/60 text-[#f472b6]'
                          : 'mw-btn-secondary text-[#c4b5fd]'
                      }"
                    >
                      <span>${isCurrent && state.playbackSource === 'audio' && isPlaying ? 'Pause Preview' : showShortPreviewLabel ? 'Preview' : '30s Preview'}</span>
                    </button>
                  `
                      : ''
                  }

                  ${
                    song.youtubeUrl
                      ? `
                    <a
                      href="${escapeHtml(song.youtubeUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="mw-btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <span>YouTube</span>
                      ${ICONS.externalLink}
                    </a>
                  `
                      : ''
                  }

                  ${
                    song.appleMusicUrl
                      ? `
                    <a
                      href="${escapeHtml(song.appleMusicUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="mw-btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <span>Apple Music</span>
                      ${ICONS.externalLink}
                    </a>
                  `
                      : ''
                  }

                  <button
                    type="button"
                    data-action="toggle-favorite"
                    data-song-id="${escapeHtml(song.id)}"
                    aria-label="${isFav ? 'Remove from favourites' : 'Add to favourites'}"
                    class="p-2 rounded-lg transition-colors cursor-pointer ${
                      isFav ? 'text-[#ec4899]' : 'text-[#727794] hover:text-white'
                    }"
                  >
                    ${isFav ? ICONS.heartFilled : ICONS.heart}
                  </button>

                  <button
                    type="button"
                    data-action="open-add-to-playlist"
                    data-song-id="${escapeHtml(song.id)}"
                    aria-label="Add to playlist"
                    title="Add to playlist"
                    class="p-2 rounded-lg text-[#727794] hover:text-white transition-colors cursor-pointer"
                  >
                    ${ICONS.listPlus}
                  </button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
      ${
        visibleSongs.length < songs.length
          ? `
        <div class="px-4 py-3 text-xs text-[#a8acc7] border-t border-white/[0.06] bg-white/[0.02]">
          Showing first ${visibleSongs.length} of ${songs.length} matching tracks ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â refine your search or open a hero profile to view every movie tracklist.
        </div>
      `
          : ''
      }
    </div>
  `;
}

export function renderHeroesHubResults(state) {
  const lang = state.heroLanguageFilter || 'All';
  const cat = state.heroCategoryFilter || 'All';
  const q = state.heroSearchQuery || '';
  const hasSearch = Boolean(q.trim());

  const filteredHeroes = filterHeroes(q, lang);
  const filteredMovies = filterMovies(q, lang);
  const filteredSongs = filterHeroSongs(q, lang, cat);

  const showCategoryOrSearchTracks = hasSearch || cat !== 'All';

  const regionalLanguages =
    lang === 'All' ? ['Telugu', 'Tamil', 'Kannada', 'Hindi'] : [lang];

  const bannerMap = {
    Telugu: {
      title: 'TELUGU MOVIE SONGS',
      subtitle: 'Tollywood - Chartbusters, Mass Anthems & Romantic Soundtracks',
      image: HERO_ART.teluguBanner,
    },
    Tamil: {
      title: 'TAMIL MOVIE SONGS',
      subtitle: 'Tollywood - Chartbusters, Mass Anthems & Romantic Soundtracks',
      image: HERO_ART.tamilBanner,
    },
    Kannada: {
      title: 'KANNADA MOVIE SONGS',
      subtitle: 'Tollywood - Chartbusters, Mass Anthems & Romantic Soundtracks',
      image: HERO_ART.kannadaBanner,
    },
    Hindi: {
      title: 'HINDI MOVIE SONGS',
      subtitle: 'Tollywood - Chartbusters, Mass Anthems & Romantic Soundtracks',
      image: HERO_ART.hindiBanner || '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    },
  };

  return `
    <div class="space-y-10">
      ${
        showCategoryOrSearchTracks
          ? `
        <div class="space-y-8">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="text-sm text-[#a8acc7]">
              Showing ${filteredSongs.length} songs${cat !== 'All' ? ` in ${escapeHtml(cat)}` : ''}${
              lang !== 'All' ? ` ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(lang)} Cinema` : ''
            }${hasSearch ? ` matching "${escapeHtml(q.trim())}"` : ''}
            </p>
            <button
              type="button"
              data-action="reset-hero-filters"
              class="text-xs font-medium text-[#f472b6] hover:text-white cursor-pointer"
            >
              Reset hero filters
            </button>
          </div>

          ${
            filteredHeroes.length
              ? `
            <section>
              <div class="flex items-center justify-between mb-4">
                <h2 class="font-display text-xl font-bold text-white">Matching Heroes</h2>
                <span class="text-xs text-[#727794] font-mono-tabular">${filteredHeroes.length} heroes</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                ${filteredHeroes.map((h) => renderHeroCard(h)).join('')}
              </div>
            </section>
          `
              : ''
          }

          ${
            hasSearch && filteredMovies.length
              ? `
            <section>
              <div class="flex items-center justify-between mb-4">
                <h2 class="font-display text-xl font-bold text-white">Matching Movies</h2>
                <span class="text-xs text-[#727794] font-mono-tabular">${filteredMovies.length} movies</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                ${filteredMovies.map((m) => renderMoviePosterCard(m, { openHeroOnClick: true })).join('')}
              </div>
            </section>
          `
              : ''
          }

          <section>
            <div class="flex items-center justify-between mb-4">
              <h2 class="font-display text-xl font-bold text-white">${
                cat !== 'All' ? `${escapeHtml(cat)} Songs` : 'Matching Songs'
              }</h2>
              <span class="text-xs text-[#727794] font-mono-tabular">${filteredSongs.length} tracks</span>
            </div>
            ${renderHeroSongTable(filteredSongs, state, { showMovieAndHero: true })}
          </section>
        </div>
      `
          : `
        <div class="space-y-12">
          ${regionalLanguages
            .map((rLang) => {
              const langMovies = HERO_MOVIES.filter((m) => m.language === rLang);
              const langMoviesCount = HERO_MOVIES.filter((m) => m.language === rLang).length;
              
              const info = bannerMap[rLang];

              return `
                <section class="space-y-5" data-hero-language-section="${escapeHtml(rLang)}">
                  <div class="relative rounded-2xl overflow-hidden border border-white/10 min-h-[150px] flex items-end">
                    <img
                      src="${escapeHtml(info.image)}"
                      alt="${escapeHtml(info.title)}"
                      referrerpolicy="no-referrer"
                      class="absolute inset-0 w-full h-full object-cover"
                      onerror="this.style.display='none'"
                    />
                    <div
                      class="absolute inset-0"
                      style="background: linear-gradient(90deg, rgba(7,7,16,0.94) 0%, rgba(14,15,28,0.78) 60%, rgba(7,7,16,0.92) 100%);"
                    ></div>
                    <div class="relative z-10 w-full p-6 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div>
                        <p class="text-xs font-semibold text-[#f472b6] mb-1">${escapeHtml(rLang)} Movie Songs</p>
                        <h2 class="font-display text-2xl sm:text-3xl font-bold text-white">${escapeHtml(info.title)}</h2>
                        <p class="text-sm text-[#cbd0ea] mt-1">${escapeHtml(info.subtitle)}</p>
                      </div>
                      <div class="text-xs font-mono-tabular text-[#c4b5fd] whitespace-nowrap shrink-0">
                        ${langMoviesCount} Movies
                      </div>
                    </div>
                  </div>

                                 
                  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    ${langMovies.map((movie) => renderMoviePosterCard(movie, { openHeroOnClick: true })).join('')}
                  </div></section>
              `;
            })
            .join('')}
        </div>
      `
      }
    </div>
  `;
}

function renderHeroesHubView(state, showCategories = true) {
  const lang = state.heroLanguageFilter || 'All';
  const cat = state.heroCategoryFilter || 'All';
  const q = state.heroSearchQuery || '';

  return `
    <div class="space-y-8">
      <!-- Search & Filter Toolbar -->
      <div class="mw-card p-5 space-y-4">
        <div class="${showCategories ? 'relative' : 'hidden'}">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-[#a8acc7]">${ICONS.search}</span>
          <input
            id="mw-hero-search"
            type="text"
            inputmode="search"
            autocomplete="off"
            value="${escapeHtml(q)}"
            placeholder="Search by hero, movie, song title, singer, or music director (e.g. Shah Rukh Khan, Allu Arjun, Jawan, Pushpa, Ranbir)..."
            class="w-full pl-11 pr-24 py-3 rounded-xl bg-[#070710] border border-white/15 text-sm text-white placeholder-[#727794] focus:border-[#ec4899] focus:outline-none"
          />
          <button
            id="mw-hero-clear-btn"
            type="button"
            data-action="clear-hero-search"
            aria-label="Clear hero search"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer ${
              q ? 'inline-flex items-center' : 'hidden'
            }"
          >
            Clear
          </button>
        </div>

        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div class="flex items-center gap-2 overflow-x-auto pb-1">
            ${HERO_LANGUAGES.map(
              (hl) => `
              <button
                type="button"
                data-action="set-hero-language"
                data-hero-language="${hl}"
                class="px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === hl
                    ? 'mw-btn-glow'
                    : 'bg-[#070710] text-[#a8acc7] border border-white/10 hover:text-white'
                }"
              >
                ${hl === 'All' ? 'All Languages' : `${hl} Movie Songs`}
              </button>
            `
            ).join('')}
          </div>

          <div class="flex items-center gap-2 overflow-x-auto pb-1 ${showCategories ? '' : 'hidden'}">
            ${HERO_CATEGORIES.map(
              (hc) => `
              <button
                type="button"
                data-action="set-hero-category"
                data-hero-category="${hc}"
                class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  cat === hc
                    ? 'bg-[#ec4899]/25 text-white border border-[#ec4899]/60'
                    : 'bg-[#070710] text-[#a8acc7] border border-white/10 hover:text-white'
                }"
              >
                ${hc === 'All' ? 'All Categories' : hc}
              </button>
            `
            ).join('')}
          </div>
        </div>
      </div>

      <div id="mw-heroes-results-container">
        ${renderHeroesHubResults(state)}
      </div>
    </div>
  `;
}

function renderHeroProfileView(state) {
  const hero = SOUTH_INDIAN_HEROES.find((h) => h.id === state.activeHeroId) || SOUTH_INDIAN_HEROES[0];
  const cat = state.heroCategoryFilter || 'All';
  const movies = HERO_MOVIES.filter((m) => m.heroId === hero.id);
  const allHeroSongs = HERO_SONGS.filter((s) => s.heroId === hero.id);
  const firstVerifiedHeroSong = allHeroSongs.find((s) => Boolean(s.youtubeId && s.youtubeVerified !== false));
  const fullAudioSongs = allHeroSongs.filter((s) => hasVerifiedFullAudio(s));
  const playableSongs = allHeroSongs.filter((s) => Boolean(getPreviewAudioUrl(s) || hasVerifiedFullAudio(s)));
  const filteredSongs = filterHeroSongs('', 'All', cat, hero.id);
  const selectedMovie = movies.find((m) => m.id === state.activeMovieId) || null;
  const selectedMovies = selectedMovie ? [selectedMovie] : movies;
  const visibleProfileSongs = selectedMovie
    ? filteredSongs.filter((s) => s.movieId === selectedMovie.id)
    : filteredSongs;

  return `
    <div class="space-y-8">
      <!-- Breadcrumb Back -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          data-action="navigate"
          data-view="heroes"
          class="mw-btn-secondary px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <span aria-hidden="true">&larr;</span>
          <span>All Cinema Heroes</span>
        </button>
        <div class="text-xs text-[#a8acc7]">
          ${escapeHtml(hero.language)} Cinema ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${movies.length} Movies ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${allHeroSongs.length} Songs
        </div>
      </div>

      ${selectedMovie ? `
        <section class="overflow-hidden rounded-2xl border border-white/10" style="background: linear-gradient(120deg, #5b1010, #240909 75%);">
          <div class="flex flex-col sm:flex-row items-center sm:items-end gap-6 p-6 sm:p-8">
            <img
              src="${escapeHtml(selectedMovie.posterImage)}"
              alt="${escapeHtml(selectedMovie.title)}"
              class="w-48 h-48 sm:w-56 sm:h-56 rounded-xl object-cover shadow-2xl"
            />
            <div class="text-center sm:text-left space-y-3 min-w-0">
              <p class="text-sm text-white/80">MOVIE ALBUM Ã‚Â· ${escapeHtml(selectedMovie.language)}</p>
              <h2 class="font-display text-3xl sm:text-5xl font-bold text-white">${escapeHtml(selectedMovie.title)}</h2>
              <p class="text-sm text-white/80">
                ${escapeHtml(selectedMovie.musicDirector)} Ã‚Â· ${selectedMovie.year} Ã‚Â· ${HERO_SONGS.filter((s) => s.movieId === selectedMovie.id).length} songs Ã‚Â· ${formatTime(HERO_SONGS.filter((s) => s.movieId === selectedMovie.id).reduce((total, song) => total + (song.duration || 0), 0))}
              </p>
              <button
                type="button"
                data-action="play-queue"
                data-song-ids="${escapeHtml(HERO_SONGS.filter((s) => s.movieId === selectedMovie.id).map((s) => s.id).join(','))}"
                class="mw-btn-glow px-6 py-3 rounded-full text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                ${ICONS.play}
                <span>Play All Songs</span>
              </button>
            </div>
          </div>
        </section>
      ` : ''}
      <!-- Hero Profile Banner -->
      <section class="${selectedMovie ? 'hidden' : ''} mw-card overflow-hidden relative min-h-[220px] flex items-end">
        <img
          src="${escapeHtml(hero.bannerImage)}"
          alt="${escapeHtml(hero.name)}"
          referrerpolicy="no-referrer"
          class="absolute inset-0 w-full h-full object-cover"
          onerror="this.style.display='none'"
        />
        <div
          class="absolute inset-0"
          style="background: linear-gradient(120deg, rgba(7,7,16,0.95) 0%, rgba(18,14,42,0.82) 55%, rgba(7,7,16,0.94) 100%);"
        ></div>
        <div class="relative z-10 w-full p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div class="space-y-2 max-w-2xl">
            <p class="text-xs font-semibold text-[#f472b6]">
              ${escapeHtml(hero.language)} Hero ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(hero.epithet)}
            </p>
            <h2 class="font-display text-3xl sm:text-4xl font-bold text-white">${escapeHtml(hero.name)}</h2>
            <p class="text-sm text-[#cbd0ea] leading-relaxed">${escapeHtml(hero.tagline)}</p>
          </div>
          <div class="flex flex-wrap items-center gap-3 shrink-0">
            ${
              firstVerifiedHeroSong
                ? `
              <button
                type="button"
                data-action="play-song"
                data-song-id="${escapeHtml(firstVerifiedHeroSong.id)}"
                class="mw-btn-glow px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                ${ICONS.play}
                <span>Play Full Songs</span>
              </button>
            `
                : ''
            }
            ${
              playableSongs.length
                ? `
              <button
                type="button"
                data-action="play-queue"
                data-song-ids="${escapeHtml(playableSongs.map((s) => s.id).join(','))}"
                class="mw-btn-secondary px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                ${ICONS.music}
                <span>Play 30s Previews (${playableSongs.length})</span>
              </button>
            `
                : ''
            }
          </div>
        </div>
      </section>

      <!-- Category Filter Tabs -->
      <div class="${selectedMovie ? 'hidden' : ''} flex items-center gap-2 overflow-x-auto pb-1">
        ${HERO_CATEGORIES.map(
          (hc) => `
          <button
            type="button"
            data-action="set-hero-category"
            data-hero-category="${hc}"
            class="px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              cat === hc
                ? 'mw-btn-glow'
                : 'bg-[#0e0f1c] text-[#a8acc7] border border-white/10 hover:text-white'
            }"
          >
            ${hc === 'All' ? 'All Songs' : hc}
          </button>
        `
        ).join('')}
      </div>

      ${
        movies.length === 0
          ? `
        <section class="mw-card p-8 text-center space-y-3">
          <h3 class="font-display text-lg font-bold text-white">No Verified Soundtracks Loaded Yet</h3>
          <p class="text-sm text-[#a8acc7] max-w-xl mx-auto leading-relaxed">
            Unverified and mismatched movie/song entries for ${escapeHtml(hero.name)} were removed during the catalog integrity audit so no wrong audio, duplicate IDs, or mismatched posters appear. Verified soundtracks for this hero can be restored from your original backup archive.
          </p>
        </section>
      `
          : `
        <!-- Movies Posters Grid -->
        <section class="${selectedMovie ? 'hidden' : ''} space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="font-display text-xl font-bold text-white">Movies &amp; Release Years</h3>
            <span class="text-xs text-[#727794] font-mono-tabular">${movies.length} films</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            ${movies
              .map((m) =>
                renderMoviePosterCard(m, {
                  openHeroOnClick: false,
                  isSelected: state.activeMovieId === m.id,
                })
              )
              .join('')}
          </div>
        </section>

        <!-- Movie-Wise Song Lists -->
        <section class="space-y-8">
          <div class="flex items-center justify-between">
            <h3 class="font-display text-xl font-bold text-white">Movie-Wise Song Lists</h3>
            <span class="text-xs text-[#727794] font-mono-tabular">${visibleProfileSongs.length} tracks</span>
          </div>

          ${
            cat === 'All'
              ? selectedMovies
                  .map((movie) => {
                    const movieSongs = HERO_SONGS.filter((s) => s.movieId === movie.id);
                    return `
                      <div id="movie-${escapeHtml(movie.id)}" class="space-y-3">
                        <div class="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h4 class="font-display text-lg font-bold text-white">
                              ${escapeHtml(movie.title)} <span class="font-mono-tabular text-[#f472b6]">(${escapeHtml(String(movie.year))})</span>
                            </h4>
                            <p class="text-xs text-[#a8acc7]">
                              Music Director: ${escapeHtml(movie.musicDirector)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${movieSongs.length} songs
                            </p>
                          </div>
                        </div>
                        ${renderHeroSongTable(movieSongs, state, { showMovieAndHero: false })}
                      </div>
                    `;
                  })
                  .join('')
              : renderHeroSongTable(visibleProfileSongs, state, { showMovieAndHero: true })
          }
        </section>
      `
      }
    </div>
  `;
}

export function renderWorkspace(state, allSongs) {
  const { user, activeView, playlists, mobileMenuOpen, currentSongId, isPlaying, shuffle, repeat, volume, muted } =
    state;
  const currentSong = allSongs.find((s) => s.id === currentSongId) || allSongs[0];
  const isCurrentFav = currentSong ? state.favorites.includes(currentSong.id) : false;

  const viewTitleMap = {
    home: 'Discover Music',
    heroes: 'Cinema Heroes Collection',
    hero: 'Hero Collection',
    search: 'Search Catalog',
    favorites: 'Favourite Songs',
    recent: 'Recently Played',
    playlist: 'Playlist',
    artist: 'Artist Profile',
    upload: 'Upload MP3 Studio',
    profile: 'User Profile',
  };

  let mainContent = '';
  if (activeView === 'home') mainContent = renderHomeView(state, allSongs);
  else if (activeView === 'heroes') mainContent = renderHeroesHubView(state);
  else if (activeView === 'hero') mainContent = renderHeroProfileView(state);
  else if (activeView === 'search') mainContent = renderSearchView(state, allSongs);
  else if (activeView === 'favorites') mainContent = renderFavoritesView(state, allSongs);
  else if (activeView === 'recent') mainContent = renderRecentView(state, allSongs);
  else if (activeView === 'playlist') mainContent = renderPlaylistView(state, allSongs);
  else if (activeView === 'artist') mainContent = renderArtistView(state, allSongs);
  else if (activeView === 'upload') mainContent = renderUploadView(state, allSongs);
  else if (activeView === 'profile') mainContent = renderProfileView(state);

  const navItems = [
    { id: 'home', label: 'Home', icon: ICONS.home },

    { id: 'search', label: 'Search', icon: ICONS.search },
    { id: 'favorites', label: 'Favourites', icon: ICONS.heart },
    { id: 'recent', label: 'Recently Played', icon: ICONS.clock },

    { id: 'upload', label: 'Upload MP3', icon: ICONS.upload },
    { id: 'profile', label: 'Profile', icon: ICONS.user },
  ];

  return `
    <div class="min-h-screen mw-ambient-backdrop flex flex-col">
      <div class="flex flex-1 min-h-0">
        <!-- Mobile Drawer Overlay -->
        ${
          mobileMenuOpen
            ? `<div data-action="close-mobile-menu" class="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"></div>`
            : ''
        }

        <!-- Left Sidebar -->
        <aside
          class="fixed lg:sticky top-0 left-0 z-50 lg:z-20 h-screen lg:h-[calc(100vh-84px)] w-64 shrink-0 bg-[#090a14] border-r border-white/10 flex flex-col transition-transform duration-200 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }"
        >
          <div class="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
            <button
              type="button"
              data-action="navigate"
              data-view="home"
              class="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap cursor-pointer"
            >
              MELODY WORLD
            </button>
            <button
              type="button"
              data-action="close-mobile-menu"
              aria-label="Close navigation menu"
              class="lg:hidden text-[#a8acc7] hover:text-white p-1 cursor-pointer"
            >
              ${ICONS.close}
            </button>
          </div>

          <nav class="p-3 space-y-1">
            ${navItems
              .map(
                (item) => `
              <button
                type="button"
                data-action="navigate"
                data-view="${item.id}"
                class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeView === item.id
                    ? 'bg-gradient-to-r from-[#8b5cf6]/25 via-[#ec4899]/15 to-transparent text-white border border-white/10'
                    : 'text-[#a8acc7] hover:text-white hover:bg-white/[0.04]'
                }"
              >
                ${item.icon}
                <span>${item.label}</span>
              </button>
            `
              )
              .join('')}
          </nav>

          <div class="px-4 pt-4 pb-2 flex items-center justify-between border-t border-white/10 mt-2">
            <span class="text-xs font-semibold text-[#727794]">Playlists</span>
            <button
              type="button"
              data-action="open-create-playlist"
              aria-label="Create new playlist"
              class="p-1.5 rounded-lg text-[#a8acc7] hover:text-white hover:bg-white/[0.06] cursor-pointer"
            >
              ${ICONS.plus}
            </button>
          </div>

          <div class="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
            ${playlists
              .map(
                (pl) => `
              <button
                type="button"
                data-action="open-playlist"
                data-playlist-id="${escapeHtml(pl.id)}"
                class="w-full text-left px-3 py-2 rounded-xl text-sm truncate transition-colors cursor-pointer ${
                  activeView === 'playlist' && state.activePlaylistId === pl.id
                    ? 'bg-white/10 text-white font-medium'
                    : 'text-[#a8acc7] hover:text-white hover:bg-white/[0.04]'
                }"
              >
                ${escapeHtml(pl.name)}
              </button>
            `
              )
              .join('')}
          </div>

          <div class="p-3 border-t border-white/10 shrink-0">
            <button
              type="button"
              data-action="logout"
              class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#a8acc7] hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              ${ICONS.logout}
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <!-- Main Workspace Column -->
        <div class="flex-1 min-w-0 flex flex-col pb-24">
          <!-- Workspace Header -->
          <header class="h-14 lg:h-16 px-4 sm:px-8 border-b border-white/10 bg-[#070710]/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3 min-w-0">
              <button
                type="button"
                data-action="open-mobile-menu"
                aria-label="Open navigation menu"
                class="lg:hidden p-2 rounded-lg text-[#a8acc7] hover:text-white cursor-pointer"
              >
                ${ICONS.menu}
              </button>
              <h1 class="font-display text-base sm:text-lg font-bold text-white truncate">
                ${escapeHtml(viewTitleMap[activeView] || 'MELODY WORLD')}
              </h1>
            </div>

            <div class="hidden sm:block flex-1 max-w-md">
              <div class="relative">
                <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#727794]">${ICONS.search}</span>
                <input
                  id="mw-header-search"
                  type="text"
                  inputmode="search"
                  autocomplete="off"
                  value="${escapeHtml(state.searchQuery || '')}"
                  placeholder="Search songs, artists, albums, languages..."
                  class="w-full pl-10 pr-16 py-2 rounded-xl bg-[#0e0f1c] border border-white/10 text-xs sm:text-sm text-white placeholder-[#727794] focus:border-[#a855f7] focus:outline-none"
                />
                <button
                  id="mw-header-clear-btn"
                  type="button"
                  data-action="clear-search"
                  aria-label="Clear search"
                  class="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-white transition-colors cursor-pointer ${
                    state.searchQuery ? 'inline-flex items-center' : 'hidden'
                  }"
                >
                  Clear
                </button>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-action="navigate"
                data-view="search"
                aria-label="Search catalog"
                class="sm:hidden p-2 rounded-xl bg-[#0e0f1c] border border-white/10 text-[#a8acc7] hover:text-white cursor-pointer"
              >
                ${ICONS.search}
              </button>
              <button
                type="button"
                data-action="navigate"
                data-view="profile"
                class="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[#0e0f1c] border border-white/10 hover:border-white/25 transition-colors cursor-pointer"
              >
                ${renderUserAvatarHtml(user, 'w-7 h-7 rounded-full shrink-0', 'text-xs')}
                <span class="hidden md:inline text-xs font-medium text-white whitespace-nowrap max-w-[110px] truncate">
                  ${escapeHtml(user.name)}
                </span>
              </button>
              <button
                type="button"
                data-action="logout"
                aria-label="Logout"
                class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0e0f1c] border border-white/10 hover:border-[#ec4899]/50 text-xs font-medium text-[#a8acc7] hover:text-white transition-colors cursor-pointer"
              >
                ${ICONS.logout}
                <span>Logout</span>
              </button>
            </div>
          </header>

          <!-- Main Scrollable Viewport -->
          <main class="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
            ${mainContent}
          </main>
        </div>
      </div>

      <!-- Fixed Bottom Audio Player Bar -->
      <footer
        aria-label="Audio Player Controls"
        class="fixed bottom-0 left-0 right-0 z-40 h-[64px] lg:h-[84px] bg-[#0a0b16]/95 backdrop-blur-xl border-t border-white/12 px-3 sm:px-6 flex items-center justify-between gap-4"
      >
        <!-- Left: Track Info -->
        <div class="flex items-center gap-3 min-w-0 w-auto lg:w-[28%]">
          <button
            type="button"
            data-action="open-visualizer"
            aria-label="Open Now Playing Visualizer"
            class="shrink-0 rounded-xl overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
          >
            ${
              currentSong
                ? renderArtworkHtml(currentSong, 'w-12 h-12 rounded-xl')
                : '<div class="w-12 h-12 rounded-xl bg-[#15172b]"></div>'
            }
          </button>
          <div class="min-w-0">
            <button
              type="button"
              data-action="open-visualizer"
              class="block text-left text-sm font-semibold text-white truncate max-w-[140px] sm:max-w-[240px] hover:underline cursor-pointer"
            >
              ${currentSong ? escapeHtml(currentSong.title) : 'Select a song'}
            </button>
            <div class="text-xs text-[#a8acc7] truncate max-w-[150px] sm:max-w-[300px]">
              ${
                currentSong
                  ? currentSong.isHeroMovieSong
                    ? `${escapeHtml(currentSong.singer || currentSong.artist)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(
                        currentSong.movieName || currentSong.album || ''
                      )}${
                        state.playbackSource === 'youtube'
                          ? currentSong.youtubeId && currentSong.youtubeVerified !== false
                            ? ' ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· YouTube Full Video'
                            : ' ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Full-Song Source UNVERIFIED'
                          : ' ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· 30s Audio Preview'
                      }`
                    : `${escapeHtml(currentSong.artist)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(
                        currentSong.album || 'Studio Single'
                      )} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(currentSong.language)}`
                  : 'Ready to play'
              }
            </div>
          </div>
          ${
            currentSong?.isHeroMovieSong && currentSong.youtubeId && currentSong.youtubeVerified !== false
              ? `
            <button
              type="button"
              data-action="open-stream-embed"
              data-song-id="${escapeHtml(currentSong.id)}"
              class="hidden sm:inline-flex px-2.5 py-1 rounded-lg bg-[#8b5cf6]/25 hover:bg-[#8b5cf6]/40 border border-[#8b5cf6]/45 text-[11px] font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Full Song Video
            </button>
          `
              : ''
          }
          ${
            currentSong
              ? `
            <button
              type="button"
              data-action="toggle-favorite"
              data-song-id="${escapeHtml(currentSong.id)}"
              aria-label="${isCurrentFav ? 'Remove from favourites' : 'Add to favourites'}"
              class="hidden sm:inline-flex p-2 rounded-lg transition-colors cursor-pointer ${
                isCurrentFav ? 'text-[#ec4899]' : 'text-[#727794] hover:text-white'
              }"
            >
              ${isCurrentFav ? ICONS.heartFilled : ICONS.heart}
            </button>
          `
              : ''
          }
        </div>

        <!-- Center: Playback Controls & Progress Bar -->
        <div class="flex-1 max-w-xl flex flex-col items-center gap-1.5">
          <div class="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              data-action="toggle-shuffle"
              aria-label="Shuffle"
              aria-pressed="${shuffle ? 'true' : 'false'}"
              class="hidden sm:inline-flex p-1.5 rounded-lg transition-colors cursor-pointer ${
                shuffle ? 'text-[#ec4899]' : 'text-[#a8acc7] hover:text-white'
              }"
            >
              ${ICONS.shuffle}
            </button>
            <button
              type="button"
              data-action="prev-song"
              aria-label="Previous song"
              class="p-1.5 rounded-lg text-[#a8acc7] hover:text-white transition-colors cursor-pointer"
            >
              ${ICONS.prev}
            </button>
            <button
              type="button"
              data-action="toggle-play"
              aria-label="${isPlaying ? 'Pause' : 'Play'}"
              class="mw-btn-glow w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
            >
              ${isPlaying ? ICONS.pause : ICONS.play}
            </button>
            <button
              type="button"
              data-action="next-song"
              aria-label="Next song"
              class="p-1.5 rounded-lg text-[#a8acc7] hover:text-white transition-colors cursor-pointer"
            >
              ${ICONS.next}
            </button>
            <button
              type="button"
              data-action="cycle-repeat"
              aria-label="Repeat mode: ${repeat}"
              class="hidden sm:inline-flex items-center gap-0.5 p-1.5 rounded-lg transition-colors cursor-pointer ${
                repeat !== 'off' ? 'text-[#60a5fa]' : 'text-[#a8acc7] hover:text-white'
              }"
            >
              ${ICONS.repeat}
              ${repeat === 'one' ? '<span class="text-[10px] font-mono-tabular font-bold">1</span>' : ''}
            </button>
          </div>

          <div class="w-full hidden sm:flex items-center gap-2.5">
            <span id="mw-time-current" class="font-mono-tabular text-[11px] text-[#a8acc7] w-9 text-right">
              ${formatTime(state.currentTime)}
            </span>
            <input
              id="mw-seek-slider"
              type="range"
              min="0"
              max="${Math.max(1, state.duration || getVerifiedAudioDuration(currentSong) || 60)}"
              step="0.2"
              value="${state.currentTime || 0}"
              aria-label="Song progress"
              class="mw-range flex-1"
              style="--progress: ${
                state.duration ? Math.min(100, (state.currentTime / state.duration) * 100) : 0
              }%"
            />
            <span id="mw-time-total" class="font-mono-tabular text-[11px] text-[#a8acc7] w-9">
              ${formatTime(state.duration || getVerifiedAudioDuration(currentSong) || 0)}
            </span>
          </div>
        </div>

        <!-- Right: Mini Visualizer & Volume -->
        <div class="hidden md:flex items-center justify-end gap-3 w-[28%]">
          <button
            type="button"
            data-action="open-visualizer"
            title="Open Full Visualizer Studio"
            class="px-2 py-1 rounded-lg bg-[#15172b] border border-white/10 hover:border-[#8b5cf6]/50 transition-colors cursor-pointer"
          >
            <canvas id="mw-mini-visualizer" class="w-24 h-6 block"></canvas>
          </button>

          <button
            type="button"
            data-action="toggle-mute"
            aria-label="${muted ? 'Unmute' : 'Mute'}"
            class="p-1.5 rounded-lg text-[#a8acc7] hover:text-white transition-colors cursor-pointer"
          >
            ${muted || volume === 0 ? ICONS.mute : ICONS.volume}
          </button>

          <input
            id="mw-volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.02"
            value="${muted ? 0 : volume}"
            aria-label="Volume control"
            class="mw-range w-24"
            style="--progress: ${(muted ? 0 : volume) * 100}%"
          />
        </div>
      </footer>

      <!-- Modals -->
      ${renderModals(state, allSongs)}
    </div>
  `;
}

function renderModals(state, allSongs) {
  const { modal, currentSongId, isPlaying, shuffle, repeat } = state;
  if (!modal) return '';

  const currentSong = allSongs.find((s) => s.id === currentSongId) || allSongs[0];

  if (modal.type === 'visualizer' && currentSong) {
    const isFav = state.favorites.includes(currentSong.id);
    return `
      <div class="fixed inset-0 z-50 bg-[#070710]/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8">
        <div class="w-full max-w-3xl mw-card p-6 sm:p-10 relative overflow-hidden bg-gradient-to-b from-[#171436] via-[#0e0f1c] to-[#080912]">
          <button
            type="button"
            data-action="close-modal"
            aria-label="Close visualizer"
            class="absolute top-5 right-5 p-2 rounded-xl bg-white/5 text-[#a8acc7] hover:text-white cursor-pointer"
          >
            ${ICONS.close}
          </button>

          <div class="flex flex-col items-center text-center gap-6">
            <div class="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full p-2 bg-gradient-to-tr from-[#8b5cf6] via-[#ec4899] to-[#3b82f6] shadow-[0_0_50px_rgba(139,92,246,0.35)]">
              <div class="w-full h-full rounded-full overflow-hidden mw-vinyl-spin ${isPlaying ? 'is-playing' : ''}">
                ${renderArtworkHtml(currentSong, 'w-full h-full')}
              </div>
            </div>

            <div>
              <p class="text-xs font-medium text-[#c4b5fd] mb-1">
                ${
                  state.playbackSource === 'youtube'
                    ? `YouTube Full Video ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(currentSong.language)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(
                        currentSong.movieName || currentSong.album || 'Cinema Soundtrack'
                      )}`
                    : hasVerifiedFullAudio(currentSong)
                    ? `Full Song ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(currentSong.language)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(
                        currentSong.movieName || currentSong.album || 'Studio Release'
                      )}`
                    : `30s Preview ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(currentSong.language)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(
                        currentSong.movieName || currentSong.album || ''
                      )}`
                }
              </p>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white">${escapeHtml(currentSong.title)}</h2>
              <p class="text-sm text-[#a8acc7] mt-1">${escapeHtml(currentSong.singer || currentSong.artist)}</p>
              ${
                !hasVerifiedFullAudio(currentSong) && (currentSong.youtubeUrl || currentSong.appleMusicUrl)
                  ? `
                <div class="mt-3 flex flex-wrap items-center justify-center gap-2">
                  ${
                    currentSong.youtubeUrl
                      ? `<a href="${escapeHtml(
                          currentSong.youtubeUrl
                        )}" target="_blank" rel="noopener noreferrer" class="mw-btn-secondary px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
                          <span>Open YouTube Video</span>
                          ${ICONS.externalLink}
                        </a>`
                      : ''
                  }
                  ${
                    currentSong.appleMusicUrl
                      ? `<a href="${escapeHtml(
                          currentSong.appleMusicUrl
                        )}" target="_blank" rel="noopener noreferrer" class="mw-btn-secondary px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
                          <span>Apple Music</span>
                          ${ICONS.externalLink}
                        </a>`
                      : ''
                  }
                </div>
              `
                  : ''
              }
            </div>

            <!-- Full Real-Time Audio Spectrum Canvas -->
            <div class="w-full rounded-2xl bg-[#070710]/70 border border-white/10 p-4">
              <canvas id="mw-full-visualizer" class="w-full h-36 sm:h-44 block"></canvas>
            </div>

            <!-- Modal Seekbar -->
            <div class="w-full flex items-center gap-3">
              <span id="mw-modal-time-current" class="font-mono-tabular text-xs text-[#a8acc7] w-10 text-right">
                ${formatTime(state.currentTime)}
              </span>
              <input
                id="mw-modal-seek-slider"
                type="range"
                min="0"
                max="${Math.max(1, state.duration || getVerifiedAudioDuration(currentSong) || 60)}"
                step="0.2"
                value="${state.currentTime || 0}"
                aria-label="Visualizer seekbar"
                class="mw-range flex-1"
                style="--progress: ${
                  state.duration ? Math.min(100, (state.currentTime / state.duration) * 100) : 0
                }%"
              />
              <span id="mw-modal-time-total" class="font-mono-tabular text-xs text-[#a8acc7] w-10">
                ${formatTime(state.duration || getVerifiedAudioDuration(currentSong) || 0)}
              </span>
            </div>

            <!-- Modal Controls -->
            <div class="flex items-center justify-center gap-5">
              <button
                type="button"
                data-action="toggle-favorite"
                data-song-id="${escapeHtml(currentSong.id)}"
                aria-label="Favourite"
                class="p-2.5 rounded-xl bg-white/5 cursor-pointer ${
                  isFav ? 'text-[#ec4899]' : 'text-[#a8acc7] hover:text-white'
                }"
              >
                ${isFav ? ICONS.heartFilled : ICONS.heart}
              </button>
              <button
                type="button"
                data-action="toggle-shuffle"
                aria-label="Shuffle"
                class="p-2.5 rounded-xl bg-white/5 cursor-pointer ${
                  shuffle ? 'text-[#ec4899]' : 'text-[#a8acc7] hover:text-white'
                }"
              >
                ${ICONS.shuffle}
              </button>
              <button
                type="button"
                data-action="prev-song"
                aria-label="Previous"
                class="p-3 rounded-xl bg-white/5 text-white hover:bg-white/10 cursor-pointer"
              >
                ${ICONS.prev}
              </button>
              <button
                type="button"
                data-action="toggle-play"
                aria-label="${isPlaying ? 'Pause' : 'Play'}"
                class="mw-btn-glow w-14 h-14 rounded-full flex items-center justify-center cursor-pointer"
              >
                ${isPlaying ? ICONS.pause : ICONS.play}
              </button>
              <button
                type="button"
                data-action="next-song"
                aria-label="Next"
                class="p-3 rounded-xl bg-white/5 text-white hover:bg-white/10 cursor-pointer"
              >
                ${ICONS.next}
              </button>
              <button
                type="button"
                data-action="cycle-repeat"
                aria-label="Repeat"
                class="p-2.5 rounded-xl bg-white/5 cursor-pointer ${
                  repeat !== 'off' ? 'text-[#60a5fa]' : 'text-[#a8acc7] hover:text-white'
                }"
              >
                ${ICONS.repeat}
              </button>
              <button
                type="button"
                data-action="open-add-to-playlist"
                data-song-id="${escapeHtml(currentSong.id)}"
                aria-label="Add to playlist"
                class="p-2.5 rounded-xl bg-white/5 text-[#a8acc7] hover:text-white cursor-pointer"
              >
                ${ICONS.listPlus}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (modal.type === 'create-playlist') {
    return `
      <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="w-full max-w-md mw-card p-6 relative">
          <button
            type="button"
            data-action="close-modal"
            aria-label="Close modal"
            class="absolute top-4 right-4 text-[#a8acc7] hover:text-white cursor-pointer"
          >
            ${ICONS.close}
          </button>
          <h3 class="font-display text-xl font-bold text-white mb-1">Create Playlist</h3>
          <p class="text-xs text-[#a8acc7] mb-5">Saved securely to your Firebase account.</p>
          <form id="mw-create-playlist-form" class="space-y-4">
            <div>
              <label for="new-playlist-name" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Playlist Name</label>
              <input
                id="new-playlist-name"
                name="name"
                type="text"
                required
                placeholder="e.g. Evening Melodies"
                class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white focus:border-[#a855f7] focus:outline-none"
              />
            </div>
            <div>
              <label for="new-playlist-desc" class="block text-xs font-medium text-[#a8acc7] mb-1.5">Description (Optional)</label>
              <input
                id="new-playlist-desc"
                name="description"
                type="text"
                placeholder="Acoustic and mellow songs for focus"
                class="w-full px-4 py-2.5 rounded-xl bg-[#070710] border border-white/15 text-sm text-white focus:border-[#a855f7] focus:outline-none"
              />
            </div>
            <div class="flex items-center justify-end gap-3 pt-2">
              <button type="button" data-action="close-modal" class="mw-btn-secondary px-4 py-2 rounded-xl text-sm cursor-pointer">
                Cancel
              </button>
              <button type="submit" class="mw-btn-glow px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer">
                Create Playlist
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  if (modal.type === 'add-to-playlist') {
    const song = allSongs.find((s) => s.id === modal.songId);
    return `
      <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="w-full max-w-md mw-card p-6 relative">
          <button
            type="button"
            data-action="close-modal"
            aria-label="Close modal"
            class="absolute top-4 right-4 text-[#a8acc7] hover:text-white cursor-pointer"
          >
            ${ICONS.close}
          </button>
          <h3 class="font-display text-xl font-bold text-white mb-1">Add to Playlist</h3>
          <p class="text-xs text-[#a8acc7] mb-4 truncate">${song ? escapeHtml(song.title) : ''}</p>

          <div class="space-y-2 max-h-60 overflow-y-auto mb-5">
            ${
              state.playlists.length
                ? state.playlists
                    .map((pl) => {
                      const added = pl.songIds.includes(modal.songId);
                      return `
                        <button
                          type="button"
                          data-action="add-song-to-playlist"
                          data-playlist-id="${escapeHtml(pl.id)}"
                          data-song-id="${escapeHtml(modal.songId)}"
                          class="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#070710] border border-white/10 hover:border-[#a855f7]/60 text-left transition-colors cursor-pointer"
                        >
                          <span class="text-sm font-medium text-white truncate">${escapeHtml(pl.name)}</span>
                          <span class="text-xs ${added ? 'text-[#ec4899]' : 'text-[#a8acc7]'}">
                            ${added ? 'Added' : `${pl.songIds.length} songs`}
                          </span>
                        </button>
                      `;
                    })
                    .join('')
                : '<p class="text-sm text-[#727794] py-3">No custom playlists yet. Create one below.</p>'
            }
          </div>

          <button
            type="button"
            data-action="open-create-playlist"
            class="w-full mw-btn-secondary py-2.5 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            ${ICONS.plus}
            <span>Create New Playlist</span>
          </button>
        </div>
      </div>
    `;
  }

  return '';
}

export function renderStreamModal(state, allSongs) {
  const { modal } = state;
  if (!modal || modal.type !== 'stream-embed') return '';

  const song = allSongs.find((s) => s.id === modal.songId);
  if (!song) return '';

  const isFav = state.favorites.includes(song.id);
  const sameContextSongs = HERO_SONGS.filter((s) =>
    song.movieId ? s.movieId === song.movieId : s.heroId === song.heroId
  );
  const heroQueue = sameContextSongs.length > 1 ? sameContextSongs : HERO_SONGS.filter((s) => s.heroId === song.heroId);
  const idx = heroQueue.findIndex((s) => s.id === song.id);
  const prevSong = heroQueue.length > 1 ? heroQueue[(idx - 1 + heroQueue.length) % heroQueue.length] : null;
  const nextSong = heroQueue.length > 1 ? heroQueue[(idx + 1) % heroQueue.length] : null;
  const embedError = state.streamEmbedError && state.streamEmbedError.songId === song.id ? state.streamEmbedError : null;
  const hasVerifiedYt = Boolean(song.youtubeId && song.youtubeVerified !== false);
  const isPreviewPlayingHere = state.currentSongId === song.id && state.isPlaying;
  const showFallback = !hasVerifiedYt || Boolean(embedError);
  const autoNext = state.youtubeAutoNext !== false;

  return `
    <div class="fixed inset-0 z-50 bg-[#070710]/92 backdrop-blur-xl flex items-center justify-center p-2.5 sm:p-6">
      <div class="w-full max-w-3xl max-h-[92dvh] overflow-y-auto mw-card p-4 sm:p-7 relative space-y-4 bg-[#0e0f1c]">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2 mb-1.5">
              <span class="px-2.5 py-0.5 rounded-md ${
                hasVerifiedYt
                  ? 'bg-gradient-to-r from-[#8b5cf6]/30 to-[#ec4899]/30 border border-[#8b5cf6]/40 text-white'
                  : 'bg-amber-500/15 border border-amber-400/35 text-amber-300'
              } text-[11px] font-semibold">
                ${hasVerifiedYt ? 'Full Song ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· YouTube' : 'UNVERIFIED ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Full-Song Source Unavailable'}
              </span>
              ${
                song.hasAudioPreview && song.audioUrl
                  ? `
                <button
                  type="button"
                  data-action="play-preview"
                  data-song-id="${escapeHtml(song.id)}"
                  class="px-2.5 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                    isPreviewPlayingHere
                      ? 'bg-[#ec4899]/25 border-[#ec4899]/60 text-[#f472b6]'
                      : 'bg-white/5 border-white/15 text-[#c4b5fd] hover:text-white hover:border-white/30'
                  }"
                >
                  ${isPreviewPlayingHere ? 'Pause 30s Preview' : 'Switch to 30s Preview'}
                </button>
              `
                  : ''
              }
            </div>
            <p class="text-xs font-medium text-[#f472b6] truncate">
              ${escapeHtml(song.movieName || song.album || '')} (${escapeHtml(
                String(song.releaseYear || song.year || '')
              )}) ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(song.language || '')}
            </p>
            <h3 class="font-display text-lg sm:text-2xl font-bold text-white truncate mt-0.5">
              ${escapeHtml(song.title)}
            </h3>
            <p class="text-xs sm:text-sm text-[#a8acc7] mt-0.5 truncate">
              Singer: ${escapeHtml(song.singer || song.artist)} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Music Director: ${escapeHtml(
                song.musicDirector || ''
              )} ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Hero: ${escapeHtml(song.heroName || '')}
            </p>
          </div>
          <button
            type="button"
            data-action="close-modal"
            aria-label="Close full song player"
            class="p-2 rounded-xl bg-white/5 text-[#a8acc7] hover:text-white shrink-0 cursor-pointer"
          >
            ${ICONS.close}
          </button>
        </div>

        <div class="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-white/10">
          <div id="mw-yt-player-host" class="w-full h-full ${showFallback ? 'hidden' : ''}"></div>

          <div
            id="mw-yt-fallback"
            class="${showFallback ? 'flex' : 'hidden'} absolute inset-0 flex-col items-center justify-center text-center p-5 sm:p-8 bg-gradient-to-b from-[#14152a] to-[#080912] gap-4"
          >
            <div class="space-y-1.5 max-w-lg">
              <p class="text-xs font-semibold uppercase tracking-wider text-[#f472b6]">
                ${!hasVerifiedYt ? 'Full-Song Source UNVERIFIED' : 'Embedded Full Song Unavailable'}
              </p>
              <p class="text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
                ${escapeHtml(
                  embedError?.message ||
                    (!hasVerifiedYt
                      ? 'No embeddable YouTube full-video source is available for this track.'
                      : 'Embedded playback is unavailable for this track. Use the YouTube or Apple Music streaming links below to listen to the full song.')
                )}
              </p>
            </div>
            <div class="flex flex-wrap items-center justify-center gap-2.5">
              ${
                song.youtubeUrl
                  ? `
                <a
                  href="${escapeHtml(song.youtubeUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="mw-btn-glow px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Watch Full Song on YouTube</span>
                  ${ICONS.externalLink}
                </a>
              `
                  : ''
              }
              ${
                song.appleMusicUrl
                  ? `
                <a
                  href="${escapeHtml(song.appleMusicUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="mw-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Open on Apple Music</span>
                  ${ICONS.externalLink}
                </a>
              `
                  : ''
              }
              ${
                song.hasAudioPreview && song.audioUrl
                  ? `
                <button
                  type="button"
                  data-action="play-preview"
                  data-song-id="${escapeHtml(song.id)}"
                  class="mw-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold text-[#c4b5fd] cursor-pointer whitespace-nowrap"
                >
                  Play 30s Preview Instead
                </button>
              `
                  : ''
              }
            </div>
          </div>
        </div>

        <p class="text-[11px] text-[#727794]">
          Streaming full official video/audio directly via YouTube. No 30-second limit on YouTube playback. Optional 30s audio previews come from licensed Apple Music previews.
        </p>

        <div class="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-white/10">
          <div class="flex flex-wrap items-center gap-2">
            ${
              prevSong
                ? `<button type="button" data-action="open-stream-embed" data-song-id="${escapeHtml(
                    prevSong.id
                  )}" class="mw-btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer">Prev Song</button>`
                : ''
            }
            ${
              nextSong
                ? `<button type="button" data-action="open-stream-embed" data-song-id="${escapeHtml(
                    nextSong.id
                  )}" class="mw-btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer">Next Song</button>`
                : ''
            }
            <button
              type="button"
              data-action="toggle-yt-autonext"
              aria-pressed="${autoNext ? 'true' : 'false'}"
              class="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                autoNext
                  ? 'bg-[#8b5cf6]/20 border-[#8b5cf6]/45 text-[#c4b5fd]'
                  : 'bg-white/5 border-white/10 text-[#727794] hover:text-white'
              }"
            >
              Auto-Next: ${autoNext ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              data-action="toggle-favorite"
              data-song-id="${escapeHtml(song.id)}"
              class="mw-btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                isFav ? 'text-[#ec4899]' : 'text-white'
              }"
            >
              ${isFav ? ICONS.heartFilled : ICONS.heart}
              <span>${isFav ? 'Favourited' : 'Favourite'}</span>
            </button>
            <button
              type="button"
              data-action="open-add-to-playlist"
              data-song-id="${escapeHtml(song.id)}"
              class="mw-btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              ${ICONS.listPlus}
              <span>Add to Playlist</span>
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            ${
              song.youtubeUrl
                ? `<a href="${escapeHtml(
                    song.youtubeUrl
                  )}" target="_blank" rel="noopener noreferrer" class="mw-btn-glow px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span>Open on YouTube</span>
                    ${ICONS.externalLink}
                  </a>`
                : ''
            }
            ${
              song.appleMusicUrl
                ? `<a href="${escapeHtml(
                    song.appleMusicUrl
                  )}" target="_blank" rel="noopener noreferrer" class="mw-btn-secondary px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span>Apple Music</span>
                    ${ICONS.externalLink}
                  </a>`
                : ''
            }
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderInlineYouTubeDock(state, allSongs) {
  const song = allSongs.find((s) => s.id === state.currentSongId);
  if (!song) return '';

  const embedError =
    state.streamEmbedError && state.streamEmbedError.songId === song.id
      ? state.streamEmbedError
      : null;
  const hasVerifiedYt = Boolean(song.youtubeId && song.youtubeVerified !== false);
  const showFallback = !hasVerifiedYt || Boolean(embedError);

  return `
    <aside
      id="mw-yt-inline-dock"
      aria-label="Floating YouTube Full Song Player"
      class="fixed bottom-[74px] sm:bottom-[94px] right-3 sm:right-6 z-40 w-[290px] sm:w-[360px] mw-card rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-[#0a0b16]/95 backdrop-blur-xl transition-all duration-300"
    >
      <div class="px-3 py-2 bg-gradient-to-r from-[#171436] to-[#0e0f1c] border-b border-white/10 flex items-center justify-between gap-2">
        <div class="min-w-0 flex items-center gap-1.5 flex-1">
          <span class="w-2 h-2 rounded-full bg-[#ec4899] animate-pulse shrink-0"></span>
          <span class="text-xs font-semibold text-white truncate">
            ${escapeHtml(song.title)}
          </span>
          <span class="text-[10px] text-[#c4b5fd] truncate hidden sm:inline">
            ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· ${escapeHtml(song.movieName || song.album || '')}
          </span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-action="open-stream-embed"
            data-song-id="${escapeHtml(song.id)}"
            title="Expand Video Modal"
            class="p-1 rounded-lg text-[#a8acc7] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3.5 h-3.5" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
          </button>
          <button
            type="button"
            data-action="close-inline-youtube"
            title="Minimize Video"
            class="p-1 rounded-lg text-[#a8acc7] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            ${ICONS.close}
          </button>
        </div>
      </div>

      <div class="relative w-full aspect-video bg-black overflow-hidden">
        <div id="mw-yt-inline-host" class="w-full h-full ${showFallback ? 'hidden' : ''}"></div>
        <div
          id="mw-yt-inline-fallback"
          class="${showFallback ? 'flex' : 'hidden'} absolute inset-0 flex-col items-center justify-center p-3 text-center bg-gradient-to-b from-[#14152a] to-[#080912] gap-2"
        >
          <p class="text-xs font-semibold text-[#f472b6]">${
            !hasVerifiedYt ? 'Full-Song Source UNVERIFIED' : 'Embedded Playback Restricted'
          }</p>
          <p class="text-[11px] text-[#cbd5e1] line-clamp-3 leading-snug">
            ${escapeHtml(
              embedError?.message ||
                (!hasVerifiedYt
                  ? 'No embeddable YouTube full-video source is available for this track.'
                  : 'Embedded playback is restricted for this video. Use the YouTube link to listen.')
            )}
          </p>
          ${
            song.youtubeUrl
              ? `
            <a
              href="${escapeHtml(song.youtubeUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="mw-btn-glow px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
            >
              <span>Watch on YouTube</span>
              ${ICONS.externalLink}
            </a>
          `
              : ''
          }
        </div>
      </div>

      <div class="px-3 py-1.5 bg-[#070710]/90 flex items-center justify-between text-[11px] text-[#727794]">
        <span class="truncate text-white/90 font-medium">
          ${hasVerifiedYt ? 'YouTube Full Song' : 'UNVERIFIED Track'}
        </span>
        ${
          song.youtubeUrl
            ? `
          <a
            href="${escapeHtml(song.youtubeUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[#c4b5fd] hover:text-white inline-flex items-center gap-0.5 ml-2 shrink-0"
          >
            <span>Open</span>
            ${ICONS.externalLink}
          </a>
        `
            : ''
        }
      </div>
    </aside>
  `;
}






















