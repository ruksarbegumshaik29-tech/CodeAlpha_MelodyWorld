const fs = require('fs');
const https = require('https');

function itunesSearch(query) {
  return new Promise((resolve) => {
    const url = 'https://itunes.apple.com/search?term=' + encodeURIComponent(query) + '&country=in&media=music&limit=1';
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json.results && json.results[0] ? json.results[0] : null);
        } catch {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Telugu Heroes definition
const TELUGU_EXPANDED_HEROES = [
  {
    id: 'hero-nagarjuna',
    name: 'Nagarjuna',
    language: 'Telugu',
    epithet: 'King',
    tagline: 'Evergreen romantic classics, stylish mass anthems, and devotional masterpieces',
    palette: ['#f59e0b', '#ec4899'],
    bannerImage: '/src/assets/images/telugu_heroes_banner_1796235593879.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/4d/9b/6e/4d9b6eb8-3162-4aa4-2db2-2e40f6c242c3/8902894356494.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-naga-chaitanya',
    name: 'Naga Chaitanya',
    language: 'Telugu',
    epithet: 'Yuva Samrat',
    tagline: 'Heartfelt romantic melodies, youth anthems, and breezy urban chartbusters',
    palette: ['#3b82f6', '#10b981'],
    bannerImage: '/src/assets/images/telugu_heroes_banner_1796235593879.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/08/94/a8/0894a86b-a010-ea00-1cba-2f802115169a/cover.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-ram-pothineni',
    name: 'Ram Pothineni',
    language: 'Telugu',
    epithet: 'Ustaad',
    tagline: 'High-octane mass beats, electrifying dance tracks, and energetic melodies',
    palette: ['#ef4444', '#f59e0b'],
    bannerImage: '/src/assets/images/telugu_heroes_banner_1796235593879.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/ce/74/ad/ce74ad2e-84d4-a827-c100-3023e3cb9110/cover.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-gopichand',
    name: 'Gopichand',
    language: 'Telugu',
    epithet: 'Macho Star',
    tagline: 'Rugged action beats, powerful heroism anthems, and memorable melodies',
    palette: ['#f97316', '#dc2626'],
    bannerImage: '/src/assets/images/telugu_heroes_banner_1796235593879.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/91/98/95/91989524-7f28-8fc5-cf10-9ee7839ec521/8903431940988_cover.jpg/600x600bb.jpg'
  }
];

// Hindi Cinema Heroes definition
const HINDI_HEROES = [
  {
    id: 'hero-srk',
    name: 'Shah Rukh Khan',
    language: 'Hindi',
    epithet: 'King Khan',
    tagline: 'The King of Romance, global blockbusters, and legendary cinematic anthems',
    palette: ['#ec4899', '#8b5cf6'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/bb/f4/f5/bbf4f511-3c12-c25e-a475-b6d06faa8c13/8902894362047_cover.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-salman',
    name: 'Salman Khan',
    language: 'Hindi',
    epithet: 'Bhaijaan',
    tagline: 'Mass celebration anthems, romantic classics, and undisputed box office power',
    palette: ['#3b82f6', '#ec4899'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/13/20/bb/1320bbd5-f865-c322-ce5a-330f3675e2f7/886445358057.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-aamir',
    name: 'Aamir Khan',
    language: 'Hindi',
    epithet: 'Mr. Perfectionist',
    tagline: 'Soul-stirring musical journeys, timeless masterworks, and Oscar-level soundtracks',
    palette: ['#10b981', '#3b82f6'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/4a/62/17/4a621743-469b-9861-1ff5-a4f59cbcae7a/886446187748.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-hrithik',
    name: 'Hrithik Roshan',
    language: 'Hindi',
    epithet: 'Greek God',
    tagline: 'Electrifying dance anthems, suave melodies, and adrenaline-pumping blockbusters',
    palette: ['#06b6d4', '#8b5cf6'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music123/v4/f6/bb/7a/f6bb7aa7-01ee-20bb-e621-e37452d2f70d/8902894357590_cover.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-ranbir',
    name: 'Ranbir Kapoor',
    language: 'Hindi',
    epithet: 'Rockstar',
    tagline: 'Modern Bollywood masterpiece melodies, rock poetry, and soulful chartbusters',
    palette: ['#8b5cf6', '#ec4899'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/b9/e7/bb/b9e7bbff-f9ee-c92c-5b23-28adba0c558c/197188737229.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-ranveer',
    name: 'Ranveer Singh',
    language: 'Hindi',
    epithet: 'Dynamo',
    tagline: 'Grand royal anthems, high-voltage mass beats, and authentic indie hip-hop',
    palette: ['#f59e0b', '#ef4444'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music128/v4/7c/4f/59/7c4f5918-091a-7b3b-9d41-3b567d26bb4c/886446869408.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-akshay',
    name: 'Akshay Kumar',
    language: 'Hindi',
    epithet: 'Khiladi',
    tagline: 'Iconic energetic dance numbers, patriotic anthems, and comedic chartbusters',
    palette: ['#f97316', '#3b82f6'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/91/92/ff/9192ff61-71fb-4299-8260-bc0aeef3833d/8902894356869_cover.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-ajay',
    name: 'Ajay Devgn',
    language: 'Hindi',
    epithet: 'Singham',
    tagline: 'Roaring action scores, profound sufi melodies, and timeless emotional anthems',
    palette: ['#ef4444', '#f59e0b'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/8e/31/54/8e315488-eaee-4f32-ff45-d8cf01b50d99/8902894356487_cover.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-varun',
    name: 'Varun Dhawan',
    language: 'Hindi',
    epithet: 'Heartthrob',
    tagline: 'Viral club anthems, soulful acoustic ballads, and electrifying dance floor hits',
    palette: ['#ec4899', '#06b6d4'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/4a/6a/d2/4a6ad2ff-6597-e85c-897b-99d79cae56d7/190296767123.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-shahid',
    name: 'Shahid Kapoor',
    language: 'Hindi',
    epithet: 'Powerhouse',
    tagline: 'Heartbreak & passionate romance anthems, gritty beats, and classic dance grooves',
    palette: ['#8b5cf6', '#3b82f6'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music123/v4/1a/0c/3b/1a0c3b86-a28a-ce42-998f-0a02ef89196b/8902894357606_cover.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-kartik',
    name: 'Kartik Aaryan',
    language: 'Hindi',
    epithet: 'Rooh Baba',
    tagline: 'Modern youth anthems, party hooks, and breezy romantic melodies',
    palette: ['#06b6d4', '#ec4899'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/2c/31/31/2c313175-15a0-53b3-8fa9-43c22daae2fb/8902894361545_cover.jpg/600x600bb.jpg'
  },
  {
    id: 'hero-vicky',
    name: 'Vicky Kaushal',
    language: 'Hindi',
    epithet: 'Star Performer',
    tagline: 'Viral bhangra chartbusters, soulful romantic folk, and patriotic pride anthems',
    palette: ['#10b981', '#f59e0b'],
    bannerImage: '/src/assets/images/hindi_heroes_banner_1796536437655.jpg',
    posterImage: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/19/33/c0/1933c0c0-1c0b-11c5-2363-239169600171/8902894360692_cover.jpg/600x600bb.jpg'
  }
];

module.exports = {
  itunesSearch,
  delay,
  TELUGU_EXPANDED_HEROES,
  HINDI_HEROES
};
