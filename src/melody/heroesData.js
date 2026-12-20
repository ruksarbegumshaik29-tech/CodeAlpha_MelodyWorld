// MELODY WORLD â€” Unified Cinema Heroes Catalog (Telugu, Hindi, Tamil, Kannada)
import {
  ALLU_ARJUN_COMPLETE_MOVIES,
  ALLU_ARJUN_COMPLETE_SONGS,
  TELUGU_VERIFIED_HEROES,
} from './teluguPushpaAudit.js';
import {
  TELUGU_EXPANDED_HEROES,
  TELUGU_EXPANDED_MOVIES,
  TELUGU_EXPANDED_SONGS,
} from './teluguExpandedData.js';
import {
  CORE_VERIFIED_MOVIES,
  CORE_VERIFIED_SONGS,
} from './coreVerifiedData.js';
import {
  HINDI_CINEMA_HEROES,
  HINDI_CINEMA_MOVIES,
  HINDI_CINEMA_SONGS,
} from './hindiHeroesData.js';

export const HERO_ART = {
  teluguBanner: '/src/assets/images/telugu_heroes_banner_1796235593879.jpg',
  tamilBanner: '/src/assets/images/tamil_heroes_banner_1796235593118.jpg',
  kannadaBanner: '/src/assets/images/kannada_heroes_banner_1796235593024.jpg',
  hindiBanner: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
};

export const HERO_CATEGORIES = [
  'All',
  'Trending',
  'Latest Songs',
  'Old Hits',
  'Mass',
  'Melody',
  'Romantic',
];

export const HERO_LANGUAGES = ['All', 'Telugu', 'Hindi', 'Tamil', 'Kannada'];

const CORE_TAMIL_KANNADA_HEROES = [
  {
    "id": "hero-vijay",
    "name": "Vijay",
    "language": "Tamil",
    "epithet": "Thalapathy",
    "tagline": "Record-breaking Kollywood dance anthems, Leo & Master hits, and mass blockbusters",
    "palette": ["#3b82f6", "#8b5cf6"],
    "bannerImage": "/src/assets/images/tamil_heroes_banner_1796235593118.jpg",
    "posterImage": "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/13/a8/70/13a87001-28ba-1bc7-0ca6-52cf10dd6f52/196871556415.jpg/600x600bb.jpg"
  },
  {
    "id": "hero-rajini",
    "name": "Rajinikanth",
    "language": "Tamil",
    "epithet": "Superstar",
    "tagline": "Legendary style, Hukum & Jailer thunderous hits, and evergreen Kollywood anthems",
    "palette": ["#f59e0b", "#ef4444"],
    "bannerImage": "/src/assets/images/tamil_heroes_banner_1796235593118.jpg",
    "posterImage": "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/2c/df/14/2cdf140e-6d11-a98d-bfbf-bc5e30c3c4a1/197189528187.jpg/600x600bb.jpg"
  },
  {
    "id": "hero-ajith",
    "name": "Ajith Kumar",
    "language": "Tamil",
    "epithet": "AK",
    "tagline": "Soulful Viswasam family melodies and high-voltage action soundtracks",
    "palette": ["#6366f1", "#ec4899"],
    "bannerImage": "/src/assets/images/tamil_heroes_banner_1796235593118.jpg",
    "posterImage": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/2c/26/8a/2c268aca-556a-5aa0-6d25-0367d78b61aa/8905936011378.jpg/600x600bb.jpg"
  },
  {
    "id": "hero-suriya",
    "name": "Suriya",
    "language": "Tamil",
    "epithet": "Nadippin Nayagan",
    "tagline": "Inspiring G. V. Prakash anthems, romantic melodies, and gripping cinema hits",
    "palette": ["#10b981", "#3b82f6"],
    "bannerImage": "/src/assets/images/tamil_heroes_banner_1796235593118.jpg",
    "posterImage": "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/65/bf/4a/65bf4a1c-6f05-c7a7-fd14-7b23731c041d/886448907008.jpg/600x600bb.jpg"
  },
  {
    "id": "hero-dhanush",
    "name": "Dhanush",
    "language": "Tamil",
    "epithet": "Versatile Star",
    "tagline": "Infectious folk-pop hits, Megham Karukatha breeze, and Anirudh magic",
    "palette": ["#ec4899", "#8b5cf6"],
    "bannerImage": "/src/assets/images/tamil_heroes_banner_1796235593118.jpg",
    "posterImage": "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/82/17/a0/8217a0e8-404a-559f-1526-b278caef5376/196925490238.jpg/600x600bb.jpg"
  },
  {
    "id": "hero-yash",
    "name": "Yash",
    "language": "Kannada",
    "epithet": "Rocking Star",
    "tagline": "Pan-India KGF storm anthems, Ravi Basrur thunder, and romantic chartbusters",
    "palette": ["#f59e0b", "#dc2626"],
    "bannerImage": "/src/assets/images/kannada_heroes_banner_1796235593024.jpg",
    "posterImage": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/63/6c/15/636c155c-eac0-ae1b-fcb4-f341164afa9f/8903431872098_cover.jpg/600x600bb.jpg"
  },
  {
    "id": "hero-rishab",
    "name": "Rishab Shetty",
    "language": "Kannada",
    "epithet": "Divine Star",
    "tagline": "Folklore grandeur, Kantara melodies, and coastal Karnataka cultural soundtracks",
    "palette": ["#ef4444", "#f59e0b"],
    "bannerImage": "/src/assets/images/kannada_heroes_banner_1796235593024.jpg",
    "posterImage": "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/08/1e/a0/081ea00b-1dd6-876f-860a-a0add84d317e/8904337278427.jpg/600x600bb.jpg"
  },
  {
    "id": "hero-puneeth",
    "name": "Puneeth Rajkumar",
    "language": "Kannada",
    "epithet": "Power Star",
    "tagline": "Evergreen Sandalwood family classics, Bombe Helutaithe, and unforgettable dance hits",
    "palette": ["#8b5cf6", "#3b82f6"],
    "bannerImage": "/src/assets/images/kannada_heroes_banner_1796235593024.jpg",
    "posterImage": "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/a2/45/12/a2451242-bbb7-20de-acbc-895f4ab8cb2e/647535728964.jpg/600x600bb.jpg"
  },
  {
    "id": "hero-sudeep",
    "name": "Kichcha Sudeep",
    "language": "Kannada",
    "epithet": "Abhinaya Chakravarthy",
    "tagline": "High-energy party chartbusters, Vikrant Rona beats, and charismatic melodies",
    "palette": ["#ec4899", "#f59e0b"],
    "bannerImage": "/src/assets/images/kannada_heroes_banner_1796235593024.jpg",
    "posterImage": "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/1c/50/3a/1c503af8-bfc0-4228-979d-b0a51370ef65/8903431880178_cover.jpg/600x600bb.jpg"
  }
];

function normalizeKey(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function buildNormalizedCatalog(rawHeroes, rawMovies, rawSongs) {
  // 1. Unique heroes by ID
  const heroMap = new Map();
  for (const hero of rawHeroes) {
    if (hero && hero.id && !heroMap.has(hero.id)) {
      heroMap.set(hero.id, hero);
    }
  }

  // 2. Strict 1:1 movie validation: unique ID, unique (heroId, title), valid hero & language match
  const movieMap = new Map();
  const seenHeroMovieTitles = new Set();
  for (const movie of rawMovies) {
    if (!movie || !movie.id || movieMap.has(movie.id)) continue;
    const hero = heroMap.get(movie.heroId);
    if (!hero || hero.language !== movie.language) continue;
    const heroTitleKey = `${movie.heroId}::${normalizeKey(movie.title)}`;
    if (seenHeroMovieTitles.has(heroTitleKey)) continue;
    seenHeroMovieTitles.add(heroTitleKey);
    movieMap.set(movie.id, { ...movie, heroName: hero.name });
  }

  // 3. Strict 1:1 song validation: unique ID, valid movie, matching heroId & language,
  //    and unique YouTube ID + unique (movieId, title) across Telugu/Tamil/Kannada
  const songMap = new Map();
  const seenStrictYtIds = new Set();
  const seenStrictMovieTitles = new Set();
  const songsByMovieId = new Map();

  for (const song of rawSongs) {
    if (!song || !song.id || songMap.has(song.id)) continue;
    const movie = movieMap.get(song.movieId);
    if (!movie) continue;
    if (song.heroId !== movie.heroId || song.language !== movie.language) continue;

    const isStrictRegional =
      song.language === 'Telugu' || song.language === 'Tamil' || song.language === 'Kannada';

    if (isStrictRegional) {
      const movieTitleKey = `${movie.id}::${normalizeKey(song.title)}`;
      if (seenStrictMovieTitles.has(movieTitleKey)) continue;
      if (song.youtubeId) {
        if (seenStrictYtIds.has(song.youtubeId)) continue;
        seenStrictYtIds.add(song.youtubeId);
      }
      seenStrictMovieTitles.add(movieTitleKey);
    }

    const normalizedSong = {
  ...song,
  isHeroMovieSong: true,
  heroName: movie.heroName,
  movieName: movie.title,
};
    songMap.set(song.id, normalizedSong);
    if (!songsByMovieId.has(movie.id)) {
      songsByMovieId.set(movie.id, []);
    }
    songsByMovieId.get(movie.id).push(song.id);
  }

  // 4. Synchronize movie.songIds directly from verified song records so card counts always match
  const movies = Array.from(movieMap.values()).map((movie) => ({
    ...movie,
    songIds: songsByMovieId.get(movie.id) || [],
  }));

  return {
    heroes: Array.from(heroMap.values()),
    movies,
    songs: Array.from(songMap.values()),
  };
}

const NORMALIZED_CATALOG = buildNormalizedCatalog(
  [
    ...TELUGU_VERIFIED_HEROES,
    ...TELUGU_EXPANDED_HEROES,
    ...CORE_TAMIL_KANNADA_HEROES,
    ...HINDI_CINEMA_HEROES,
  ],
  [
    ...ALLU_ARJUN_COMPLETE_MOVIES,
    ...CORE_VERIFIED_MOVIES,
    ...TELUGU_EXPANDED_MOVIES,
    ...HINDI_CINEMA_MOVIES,
  ],
  [
    ...ALLU_ARJUN_COMPLETE_SONGS,
    ...CORE_VERIFIED_SONGS,
    ...TELUGU_EXPANDED_SONGS,
    ...HINDI_CINEMA_SONGS,
  ]
);

export const SOUTH_INDIAN_HEROES = NORMALIZED_CATALOG.heroes;
export const HERO_MOVIES = NORMALIZED_CATALOG.movies;
export const HERO_SONGS = NORMALIZED_CATALOG.songs;

const KNOWN_LANGUAGES = new Set(['Telugu', 'Hindi', 'Tamil', 'Kannada']);

function matchesCategory(song, category) {
  const cat = (category || 'All').trim();
  if (cat === 'All') return true;
  if (cat === 'Latest Songs') {
    return (song.releaseYear || song.year || 0) >= 2022 || (song.category || '') === 'Latest Songs';
  }
  if (cat === 'Old Hits') {
    return (song.releaseYear || song.year || 9999) <= 2010 || (song.category || '') === 'Old Hits';
  }
  return (song.category || '').toLowerCase() === cat.toLowerCase();
}

function normalizeSearchText(value = '') {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, '');
}

function matchesSearchQuery(query, haystack) {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;
  const normalizedHaystack = normalizeSearchText(haystack);
  const tokens = String(query || '').trim().split(/\s+/).filter(Boolean).map(normalizeSearchText);
  return normalizedHaystack.includes(normalizedQuery) ||
    tokens.every((token) => normalizedHaystack.includes(token));
}
function isCloseMovieTitleMatch(query, title) {
  const queryWords = normalizeSearchText(query).match(/[a-z0-9]+/g) || [];
  const titleWords = normalizeSearchText(title).match(/[a-z0-9]+/g) || [];

  if (!queryWords.length || !titleWords.length) return false;

  return queryWords.every((word) =>
    titleWords.some((candidate) => {
      if (candidate.includes(word) || word.includes(candidate)) return true;
      if (Math.abs(candidate.length - word.length) > 2) return false;

      let previous = Array.from(
        { length: candidate.length + 1 },
        (_, index) => index
      );

      for (let i = 1; i <= word.length; i++) {
        const current = [i];

        for (let j = 1; j <= candidate.length; j++) {
          current[j] = Math.min(
            current[j - 1] + 1,
            previous[j] + 1,
            previous[j - 1] + (word[i - 1] === candidate[j - 1] ? 0 : 1)
          );
        }

        previous = current;
      }

      const maxDistance = Math.max(word.length, candidate.length) >= 8 ? 2 : 1;
      return previous[candidate.length] <= maxDistance;
    })
  );
}
export function filterHeroSongs(query = '', language = 'All', category = 'All', heroId = null) {
  const cleanLang = (language || 'All').trim();
  const cleanQuery = (query || '').trim().toLowerCase();
  const tokens = cleanQuery ? cleanQuery.split(/\s+/).filter(Boolean) : [];

  return HERO_SONGS.filter((song) => {
    if (heroId && song.heroId !== heroId) return false;
    if (cleanLang !== 'All') {
      if ((song.language || '').toLowerCase() !== cleanLang.toLowerCase()) return false;
    } else if (!KNOWN_LANGUAGES.has(song.language)) {
      return false;
    }
    if (!matchesCategory(song, category)) return false;
    if (!cleanQuery) return true;

    const haystack = [
      song.title,
      song.singer,
      song.artist,
      song.musicDirector,
      song.movieName,
      song.heroName,
      song.language,
      song.category,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return matchesSearchQuery(cleanQuery, haystack) || isCloseMovieTitleMatch(cleanQuery, song.movieName || song.title);
  });
}

export function filterHeroes(query = '', language = 'All') {
  const cleanLang = (language || 'All').trim();
  const cleanQuery = (query || '').trim().toLowerCase();
  const tokens = cleanQuery ? cleanQuery.split(/\s+/).filter(Boolean) : [];

  return SOUTH_INDIAN_HEROES.filter((hero) => {
    if (cleanLang !== 'All' && (hero.language || '').toLowerCase() !== cleanLang.toLowerCase()) {
      return false;
    }
    if (!cleanQuery) return true;
    const haystack = `${hero.name} ${hero.epithet || ''} ${hero.language || ''} ${hero.tagline || ''}`.toLowerCase();
    return matchesSearchQuery(cleanQuery, haystack) || isCloseMovieTitleMatch(cleanQuery, hero.name);
  });
}

export function filterMovies(query = '', language = 'All') {
  const cleanLang = (language || 'All').trim();
  const cleanQuery = (query || '').trim().toLowerCase();
  const tokens = cleanQuery ? cleanQuery.split(/\s+/).filter(Boolean) : [];

  return HERO_MOVIES.filter((movie) => {
    if (cleanLang !== 'All' && (movie.language || '').toLowerCase() !== cleanLang.toLowerCase()) {
      return false;
    }
    if (!cleanQuery) return true;
    const haystack = `${movie.title} ${movie.heroName || ''} ${movie.musicDirector || ''} ${movie.year || ''} ${movie.language || ''}`.toLowerCase();
    return matchesSearchQuery(cleanQuery, haystack) || isCloseMovieTitleMatch(cleanQuery, movie.title);
  });
}






