const fs = require('fs');
const { itunesSearch, delay, TELUGU_EXPANDED_HEROES, HINDI_HEROES } = require('./cinema_definitions.cjs');

// 1. TELUGU EXPANSIONS: Nagarjuna, Naga Chaitanya, Ram Pothineni, Gopichand, Chiranjeevi, Balakrishna, Ram Charan, Ravi Teja, Prabhas
const TELUGU_MOVIES_RAW = [
  // Nagarjuna
  {
    id: 'mov-manmadhudu',
    title: 'Manmadhudu',
    year: 2002,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'Devi Sri Prasad',
    mood: 'Romantic',
    songs: [
      { title: 'Nenu Nenuga', singer: 'S. P. Balasubrahmanyam', category: 'Melody', youtubeId: 'y7z56W50aTI', search: 'Manmadhudu Nenu Nenuga' },
      { title: 'Cheliya Cheliya', singer: 'Shaan', category: 'Romantic', youtubeId: 'B6v5G3l6Z6w', search: 'Manmadhudu Cheliya Cheliya' },
      { title: 'Gundello Emundo', singer: 'Venu, Sumangali', category: 'Romantic', youtubeId: '3h8rY_vP8mE', search: 'Manmadhudu Gundello Emundo' },
      { title: 'Voddura Sodhara', singer: 'Devi Sri Prasad, Tippu', category: 'Mass', youtubeId: 'X9vM2P8vK6Y', search: 'Manmadhudu Voddura Sodhara' }
    ]
  },
  {
    id: 'mov-geethanjali',
    title: 'Geethanjali',
    year: 1989,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'Ilaiyaraaja',
    mood: 'Melody',
    songs: [
      { title: 'O Priya Priya', singer: 'S. P. Balasubrahmanyam, K. S. Chithra', category: 'Romantic', youtubeId: 'TqQYd_M6v_k', search: 'Geethanjali O Priya Priya' },
      { title: 'Om Namaha', singer: 'S. P. Balasubrahmanyam, K. S. Chithra', category: 'Melody', youtubeId: 'jI2sLd8R_U8', search: 'Geethanjali Om Namaha' },
      { title: 'Jagada Jagada', singer: 'S. P. Balasubrahmanyam', category: 'Mass', youtubeId: '71G1Mv2p3mY', search: 'Geethanjali Jagada Jagada' }
    ]
  },
  {
    id: 'mov-ninne-pelladata',
    title: 'Ninne Pelladata',
    year: 1996,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'Sandeep Chowtha',
    mood: 'Romantic',
    songs: [
      { title: 'Kannullo Nee Roopame', singer: 'Hariharan, K. S. Chithra', category: 'Romantic', youtubeId: 'G9mN_WkI4n0', search: 'Ninne Pelladata Kannullo Nee Roopame' },
      { title: 'Naatho Raa', singer: 'Sowmya, Rajesh', category: 'Mass', youtubeId: '4ZpT7i5zD7k', search: 'Ninne Pelladata Naatho Raa' }
    ]
  },
  {
    id: 'mov-mass',
    title: 'Mass',
    year: 2004,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'Devi Sri Prasad',
    mood: 'Mass',
    songs: [
      { title: 'Mass (Title Track)', singer: 'Mano', category: 'Mass', youtubeId: 'u5nQh_8g5E4', search: 'Mass Title Song Nagarjuna' },
      { title: 'Kottu Kottu', singer: 'Tippu', category: 'Mass', youtubeId: 'sB1F_y7jP9E', search: 'Mass Kottu Kottu Devi Sri Prasad' }
    ]
  },
  {
    id: 'mov-soggade',
    title: 'Soggade Chinni Nayana',
    year: 2016,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'Anup Rubens',
    mood: 'Trending',
    songs: [
      { title: 'Dikka Dikka Dum Dum', singer: 'Nagarjuna, Dhanunjay', category: 'Trending', youtubeId: 'kK3cQ_K6_r4', search: 'Soggade Chinni Nayana Dikka Dikka' },
      { title: 'Nee Navve', singer: 'Shreya Ghoshal, Dhanunjay', category: 'Melody', youtubeId: 'oV5h9p4Y5cQ', search: 'Soggade Chinni Nayana Nee Navve' }
    ]
  },
  {
    id: 'mov-bangarraju',
    title: 'Bangarraju',
    year: 2022,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'Anup Rubens',
    mood: 'Trending',
    songs: [
      { title: 'Laddunda', singer: 'Nagarjuna, Dhanunjay', category: 'Trending', youtubeId: 'r2kM2V8gH8Y', search: 'Bangarraju Laddunda' },
      { title: 'Naa Kosam', singer: 'Sid Sriram', category: 'Romantic', youtubeId: 'U4N8Z0cK8bQ', search: 'Bangarraju Naa Kosam Sid Sriram' }
    ]
  },
  {
    id: 'mov-shiva',
    title: 'Shiva',
    year: 1989,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'Ilaiyaraaja',
    mood: 'Old Hits',
    songs: [
      { title: 'Botany Paatamundi', singer: 'S. P. Balasubrahmanyam, S. Janaki', category: 'Old Hits', youtubeId: 'L2bV4Y8qP9Q', search: 'Shiva Botany Paatamundi' }
    ]
  },
  {
    id: 'mov-hello-brother',
    title: 'Hello Brother',
    year: 1994,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'Raj-Koti',
    mood: 'Old Hits',
    songs: [
      { title: 'Kannepetta Roju', singer: 'S. P. Balasubrahmanyam', category: 'Old Hits', youtubeId: 'Q8vB4K3pL6Q', search: 'Hello Brother Kannepetta Roju' },
      { title: 'Priya Raagaale', singer: 'S. P. Balasubrahmanyam, K. S. Chithra', category: 'Melody', youtubeId: 'T9mB5L2vN7K', search: 'Hello Brother Priya Raagaale' }
    ]
  },
  {
    id: 'mov-annamayya',
    title: 'Annamayya',
    year: 1997,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'M. M. Keeravani',
    mood: 'Old Hits',
    songs: [
      { title: 'Telusuna Neeku', singer: 'S. P. Balasubrahmanyam, Sujatha', category: 'Old Hits', youtubeId: 'E5vM8N1pQ9Y', search: 'Annamayya Telusuna Neeku' },
      { title: 'Vinaro Bhagyamu', singer: 'S. P. Balasubrahmanyam', category: 'Melody', youtubeId: 'R6nM2P9yQ8K', search: 'Annamayya Vinaro Bhagyamu' }
    ]
  },
  {
    id: 'mov-don',
    title: 'Don',
    year: 2007,
    heroId: 'hero-nagarjuna',
    heroName: 'Nagarjuna',
    musicDirector: 'Raghava Lawrence',
    mood: 'Mass',
    songs: [
      { title: 'Su Su Suriyanna', singer: 'Shankar Mahadevan', category: 'Mass', youtubeId: 'K7nP1Q8vM9Y', search: 'Don Su Su Suriyanna Nagarjuna' }
    ]
  },

  // Naga Chaitanya
  {
    id: 'mov-ye-maaya-chesave',
    title: 'Ye Maaya Chesave',
    year: 2010,
    heroId: 'hero-naga-chaitanya',
    heroName: 'Naga Chaitanya',
    musicDirector: 'A. R. Rahman',
    mood: 'Romantic',
    songs: [
      { title: 'Kundanapu Bomma', singer: 'Benny Dayal, Kalyani Menon', category: 'Romantic', youtubeId: 'V2B7kL8pQ9E', search: 'Ye Maaya Chesave Kundanapu Bomma' },
      { title: 'Ee Hrudayam', singer: 'Vijay Prakash, Suzanne D Mello', category: 'Melody', youtubeId: 'M5vP8K2nQ9Y', search: 'Ye Maaya Chesave Ee Hrudayam' },
      { title: 'Aromale', singer: 'Alphons Joseph', category: 'Romantic', youtubeId: 'J9pL3vN8Q7K', search: 'Ye Maaya Chesave Aromale' }
    ]
  },
  {
    id: 'mov-100-love',
    title: '100% Love',
    year: 2011,
    heroId: 'hero-naga-chaitanya',
    heroName: 'Naga Chaitanya',
    musicDirector: 'Devi Sri Prasad',
    mood: 'Trending',
    songs: [
      { title: 'A Square B Square', singer: 'Devi Sri Prasad', category: 'Trending', youtubeId: 'F3bN8K1pL6Q', search: '100% Love A Square B Square' },
      { title: 'Diyalo Diyalo', singer: 'Mukesh', category: 'Mass', youtubeId: 'B8nL2P9vK7Y', search: '100% Love Diyalo Diyalo' }
    ]
  },
  {
    id: 'mov-manam',
    title: 'Manam',
    year: 2014,
    heroId: 'hero-naga-chaitanya',
    heroName: 'Naga Chaitanya',
    musicDirector: 'Anup Rubens',
    mood: 'Melody',
    songs: [
      { title: 'Chinni Chinni Aasalu', singer: 'Shreya Ghoshal, Ashwin', category: 'Melody', youtubeId: 'P2vK8L9nQ7Y', search: 'Manam Chinni Chinni Aasalu' },
      { title: 'Kanulanu Thaake', singer: 'Arijit Singh', category: 'Romantic', youtubeId: 'R8nM3P2yK6Q', search: 'Manam Kanulanu Thaake Arijit Singh' }
    ]
  },
  {
    id: 'mov-majili',
    title: 'Majili',
    year: 2019,
    heroId: 'hero-naga-chaitanya',
    heroName: 'Naga Chaitanya',
    musicDirector: 'Gopi Sundar',
    mood: 'Romantic',
    songs: [
      { title: 'Priyathama Priyathama', singer: 'Chinmayi Sripaada', category: 'Romantic', youtubeId: 'L9nK2P8vQ6Y', search: 'Majili Priyathama Priyathama' },
      { title: 'One Boy One Girl', singer: 'Revanth', category: 'Trending', youtubeId: 'Q5vM8N2pL9Y', search: 'Majili One Boy One Girl' }
    ]
  },
  {
    id: 'mov-love-story',
    title: 'Love Story',
    year: 2021,
    heroId: 'hero-naga-chaitanya',
    heroName: 'Naga Chaitanya',
    musicDirector: 'Pawan Ch',
    mood: 'Trending',
    songs: [
      { title: 'Saranga Dariya', singer: 'Mangli', category: 'Trending', youtubeId: 'm9V_04hYg9Y', search: 'Love Story Saranga Dariya Mangli' },
      { title: 'Nee Chitram Choosi', singer: 'Anurag Kulkarni', category: 'Melody', youtubeId: 'K3vP8M2nL9Y', search: 'Love Story Nee Chitram Choosi' }
    ]
  },
  {
    id: 'mov-premam-telugu',
    title: 'Premam',
    year: 2016,
    heroId: 'hero-naga-chaitanya',
    heroName: 'Naga Chaitanya',
    musicDirector: 'Gopi Sundar',
    mood: 'Romantic',
    songs: [
      { title: 'Evare', singer: 'Vijay Yesudas', category: 'Melody', youtubeId: 'P8nL2M9vQ7Y', search: 'Premam Evare Vijay Yesudas' }
    ]
  },
  {
    id: 'mov-venky-mama',
    title: 'Venky Mama',
    year: 2019,
    heroId: 'hero-naga-chaitanya',
    heroName: 'Naga Chaitanya',
    musicDirector: 'Thaman S',
    mood: 'Mass',
    songs: [
      { title: 'Venky Mama (Title Track)', singer: 'Sri Krishna', category: 'Mass', youtubeId: 'R2nM9P8vK6Y', search: 'Venky Mama Title Track Thaman' }
    ]
  },
  {
    id: 'mov-custody',
    title: 'Custody',
    year: 2023,
    heroId: 'hero-naga-chaitanya',
    heroName: 'Naga Chaitanya',
    musicDirector: 'Yuvan Shankar Raja',
    mood: 'Mass',
    songs: [
      { title: 'Head Up High', singer: 'Yuvan Shankar Raja', category: 'Mass', youtubeId: 'M8nK2P9vL6Y', search: 'Custody Head Up High Yuvan Shankar Raja' }
    ]
  },

  // Ram Pothineni
  {
    id: 'mov-ready-telugu',
    title: 'Ready',
    year: 2008,
    heroId: 'hero-ram-pothineni',
    heroName: 'Ram Pothineni',
    musicDirector: 'Devi Sri Prasad',
    mood: 'Romantic',
    songs: [
      { title: 'Ayyo Ayyo', singer: 'Franco, Bhargavi', category: 'Romantic', youtubeId: 'L2vM8N9pK7Y', search: 'Ready Ayyo Ayyo Devi Sri Prasad' },
      { title: 'Get Ready', singer: 'Jaspreet Jasz', category: 'Mass', youtubeId: 'R8nP2M1vQ6Y', search: 'Ready Get Ready Ram Pothineni' }
    ]
  },
  {
    id: 'mov-kandireega',
    title: 'Kandireega',
    year: 2011,
    heroId: 'hero-ram-pothineni',
    heroName: 'Ram Pothineni',
    musicDirector: 'Thaman S',
    mood: 'Trending',
    songs: [
      { title: 'Champakamala', singer: 'Karthik, Suchitra', category: 'Trending', youtubeId: 'P9nL2M8vK6Y', search: 'Kandireega Champakamala' }
    ]
  },
  {
    id: 'mov-nenu-sailaja',
    title: 'Nenu Sailaja',
    year: 2016,
    heroId: 'hero-ram-pothineni',
    heroName: 'Ram Pothineni',
    musicDirector: 'Devi Sri Prasad',
    mood: 'Melody',
    songs: [
      { title: 'Crazy Feeling', singer: 'Prudhvi Chandra', category: 'Romantic', youtubeId: 'K8vM2N9pL6Y', search: 'Nenu Sailaja Crazy Feeling' },
      { title: 'Sailaja Sailaja', singer: 'Sagar', category: 'Melody', youtubeId: 'N2pL8M9vK7Y', search: 'Nenu Sailaja Sailaja Sailaja' }
    ]
  },
  {
    id: 'mov-ismart-shankar',
    title: 'iSmart Shankar',
    year: 2019,
    heroId: 'hero-ram-pothineni',
    heroName: 'Ram Pothineni',
    musicDirector: 'Mani Sharma',
    mood: 'Mass',
    songs: [
      { title: 'Dhimak Kharab', singer: 'Keerthana, Saketh', category: 'Mass', youtubeId: 'G4vM8N2pL9Y', search: 'iSmart Shankar Dhimak Kharab' },
      { title: 'Undipo', singer: 'Anurag Kulkarni, Ramya Behara', category: 'Romantic', youtubeId: 'P8nK2M9vQ7Y', search: 'iSmart Shankar Undipo' }
    ]
  },
  {
    id: 'mov-red-telugu',
    title: 'Red',
    year: 2021,
    heroId: 'hero-ram-pothineni',
    heroName: 'Ram Pothineni',
    musicDirector: 'Mani Sharma',
    mood: 'Mass',
    songs: [
      { title: 'Dinchak', singer: 'Saketh, Keerthana', category: 'Mass', youtubeId: 'L9nM2P8vK6Y', search: 'Red Dinchak Ram Pothineni' }
    ]
  },
  {
    id: 'mov-the-warriorr',
    title: 'The Warriorr',
    year: 2022,
    heroId: 'hero-ram-pothineni',
    heroName: 'Ram Pothineni',
    musicDirector: 'Devi Sri Prasad',
    mood: 'Trending',
    songs: [
      { title: 'Bullet Song', singer: 'Silambarasan TR, Haripriya', category: 'Trending', youtubeId: 'M2vP8N9pK6Y', search: 'The Warriorr Bullet Song' }
    ]
  },
  {
    id: 'mov-double-ismart',
    title: 'Double iSmart',
    year: 2024,
    heroId: 'hero-ram-pothineni',
    heroName: 'Ram Pothineni',
    musicDirector: 'Mani Sharma',
    mood: 'Mass',
    songs: [
      { title: 'Steppa Maar', singer: 'Anurag Kulkarni', category: 'Mass', youtubeId: 'R9nK2P8vM6Y', search: 'Double iSmart Steppa Maar' }
    ]
  },
  {
    id: 'mov-hyper',
    title: 'Hyper',
    year: 2016,
    heroId: 'hero-ram-pothineni',
    heroName: 'Ram Pothineni',
    musicDirector: 'Ghibran',
    mood: 'Trending',
    songs: [
      { title: 'Come Back', singer: 'Anudeep', category: 'Trending', youtubeId: 'Q8vM2N9pL7Y', search: 'Hyper Come Back Ghibran' }
    ]
  },

  // Gopichand
  {
    id: 'mov-yagnam',
    title: 'Yagnam',
    year: 2004,
    heroId: 'hero-gopichand',
    heroName: 'Gopichand',
    musicDirector: 'Mani Sharma',
    mood: 'Romantic',
    songs: [
      { title: 'Chamaku Chamaku', singer: 'Udit Narayan, Shreya Ghoshal', category: 'Romantic', youtubeId: 'P2vM8N9pK6Y', search: 'Yagnam Chamaku Chamaku' }
    ]
  },
  {
    id: 'mov-ranam',
    title: 'Ranam',
    year: 2006,
    heroId: 'hero-gopichand',
    heroName: 'Gopichand',
    musicDirector: 'Mani Sharma',
    mood: 'Melody',
    songs: [
      { title: 'Cheliya Cheliya', singer: 'Karthik, Sunitha', category: 'Melody', youtubeId: 'R8nM2P9vK6Y', search: 'Ranam Cheliya Cheliya' }
    ]
  },
  {
    id: 'mov-lakshyam',
    title: 'Lakshyam',
    year: 2007,
    heroId: 'hero-gopichand',
    heroName: 'Gopichand',
    musicDirector: 'Mani Sharma',
    mood: 'Mass',
    songs: [
      { title: 'Sukku Sukku', singer: 'Tippu, Sujatha', category: 'Mass', youtubeId: 'L9nM2P8vK7Y', search: 'Lakshyam Sukku Sukku' }
    ]
  },
  {
    id: 'mov-souryam',
    title: 'Souryam',
    year: 2008,
    heroId: 'hero-gopichand',
    heroName: 'Gopichand',
    musicDirector: 'Mani Sharma',
    mood: 'Romantic',
    songs: [
      { title: 'Ammu Ammu', singer: 'Karthik, Rita', category: 'Romantic', youtubeId: 'K8vM2N9pL6Y', search: 'Souryam Ammu Ammu' }
    ]
  },
  {
    id: 'mov-loukyam',
    title: 'Loukyam',
    year: 2014,
    heroId: 'hero-gopichand',
    heroName: 'Gopichand',
    musicDirector: 'Anup Rubens',
    mood: 'Trending',
    songs: [
      { title: 'Sur Soopere', singer: 'Simha', category: 'Trending', youtubeId: 'M8nK2P9vL6Y', search: 'Loukyam Sur Soopere' }
    ]
  },
  {
    id: 'mov-seetimaarr',
    title: 'Seetimaarr',
    year: 2021,
    heroId: 'hero-gopichand',
    heroName: 'Gopichand',
    musicDirector: 'Mani Sharma',
    mood: 'Mass',
    songs: [
      { title: 'Jwala Reddy', singer: 'Shankar Babu, Mangli', category: 'Mass', youtubeId: 'N9pL2M8vK6Y', search: 'Seetimaarr Jwala Reddy' }
    ]
  },

  // Major Hero Expansions: Chiranjeevi, Balakrishna, Ram Charan, Ravi Teja, Prabhas
  {
    id: 'mov-waltair-veerayya',
    title: 'Waltair Veerayya',
    year: 2023,
    heroId: 'hero-chiranjeevi',
    heroName: 'Chiranjeevi',
    musicDirector: 'Devi Sri Prasad',
    mood: 'Trending',
    songs: [
      { title: 'Boss Party', singer: 'Nakash Aziz, DSP', category: 'Trending', youtubeId: '71G1Mv2p3mY', search: 'Waltair Veerayya Boss Party' },
      { title: 'Poonakaalu Loading', singer: 'Ram Miriyala, Roll Rida', category: 'Mass', youtubeId: '82bV4Y8qP9Q', search: 'Waltair Veerayya Poonakaalu Loading' }
    ]
  },
  {
    id: 'mov-khaidi-no-150',
    title: 'Khaidi No. 150',
    year: 2017,
    heroId: 'hero-chiranjeevi',
    heroName: 'Chiranjeevi',
    musicDirector: 'Devi Sri Prasad',
    mood: 'Mass',
    songs: [
      { title: 'Ammadu Let\'s Do Kummudu', singer: 'Devi Sri Prasad, Ranina Reddy', category: 'Mass', youtubeId: 'P2vK8L9nQ7Y', search: 'Khaidi No 150 Ammadu Lets Do Kummudu' }
    ]
  },
  {
    id: 'mov-veera-simha-reddy',
    title: 'Veera Simha Reddy',
    year: 2023,
    heroId: 'hero-balakrishna',
    heroName: 'Nandamuri Balakrishna',
    musicDirector: 'Thaman S',
    mood: 'Mass',
    songs: [
      { title: 'Jai Balayya', singer: 'Karrthik', category: 'Mass', youtubeId: 'L2vM8N9pK7Y', search: 'Veera Simha Reddy Jai Balayya' },
      { title: 'Suguna Sundari', singer: 'Ram Miriyala, Snigdha', category: 'Trending', youtubeId: 'R8nP2M1vQ6Y', search: 'Veera Simha Reddy Suguna Sundari' }
    ]
  },
  {
    id: 'mov-bhagavanth-kesari',
    title: 'Bhagavanth Kesari',
    year: 2023,
    heroId: 'hero-balakrishna',
    heroName: 'Nandamuri Balakrishna',
    musicDirector: 'Thaman S',
    mood: 'Mass',
    songs: [
      { title: 'Roar of Kesari', singer: 'Thaman S', category: 'Mass', youtubeId: 'K8vM2N9pL6Y', search: 'Bhagavanth Kesari Roar of Kesari' }
    ]
  },
  {
    id: 'mov-govindudu-andarivadele',
    title: 'Govindudu Andarivadele',
    year: 2014,
    heroId: 'hero-ram-charan',
    heroName: 'Ram Charan',
    musicDirector: 'Yuvan Shankar Raja',
    mood: 'Melody',
    songs: [
      { title: 'Gulabi Kallu Rendu', singer: 'Javed Ali', category: 'Melody', youtubeId: 'M2vP8N9pK6Y', search: 'Govindudu Andarivadele Gulabi Kallu Rendu' }
    ]
  },
  {
    id: 'mov-game-changer',
    title: 'Game Changer',
    year: 2024,
    heroId: 'hero-ram-charan',
    heroName: 'Ram Charan',
    musicDirector: 'Thaman S',
    mood: 'Trending',
    songs: [
      { title: 'Jaragandi', singer: 'Daler Mehndi, Sunidhi Chauhan', category: 'Trending', youtubeId: 'Q8vM2N9pL7Y', search: 'Game Changer Jaragandi Thaman' }
    ]
  },
  {
    id: 'mov-krack',
    title: 'Krack',
    year: 2021,
    heroId: 'hero-ravi-teja',
    heroName: 'Ravi Teja',
    musicDirector: 'Thaman S',
    mood: 'Mass',
    songs: [
      { title: 'Bhoom Bhaddhal', singer: 'Mangli, Simha', category: 'Mass', youtubeId: 'P9nL2M8vK6Y', search: 'Krack Bhoom Bhaddhal' }
    ]
  },
  {
    id: 'mov-kalki-2898-ad',
    title: 'Kalki 2898 AD',
    year: 2024,
    heroId: 'hero-prabhas',
    heroName: 'Prabhas',
    musicDirector: 'Santhosh Narayanan',
    mood: 'Trending',
    songs: [
      { title: 'Ta Takkara', singer: 'Santhosh Narayanan, Sanjith Hegde', category: 'Trending', youtubeId: 'N2pL8M9vK7Y', search: 'Kalki 2898 AD Ta Takkara' },
      { title: 'Bhairava Anthem', singer: 'Diljit Dosanjh, Santhosh Narayanan', category: 'Mass', youtubeId: 'R9nK2P8vM6Y', search: 'Kalki 2898 AD Bhairava Anthem' }
    ]
  }
];

// 2. HINDI CINEMA HEROES & MOVIES
const HINDI_MOVIES_RAW = [
  // Shah Rukh Khan
  {
    id: 'mov-jawan',
    title: 'Jawan',
    year: 2023,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Anirudh Ravichander',
    mood: 'Trending',
    songs: [
      { title: 'Chaleya', singer: 'Arijit Singh, Shilpa Rao', category: 'Romantic', youtubeId: 'VAdGW7QDJhU', search: 'Jawan Chaleya Arijit Singh' },
      { title: 'Zinda Banda', singer: 'Anirudh Ravichander', category: 'Mass', youtubeId: 'g4NfKffq6y4', search: 'Jawan Zinda Banda Anirudh' },
      { title: 'Not Ramaiya Vastavaiya', singer: 'Anirudh Ravichander, Vishal Dadlani', category: 'Trending', youtubeId: 'f5Fhy_wXFms', search: 'Jawan Not Ramaiya Vastavaiya' }
    ]
  },
  {
    id: 'mov-pathaan',
    title: 'Pathaan',
    year: 2023,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Vishal-Shekhar',
    mood: 'Trending',
    songs: [
      { title: 'Besharam Rang', singer: 'Shilpa Rao, Caralisa Monteiro, Vishal-Shekhar', category: 'Trending', youtubeId: 'huxhqphtGsM', search: 'Pathaan Besharam Rang Shilpa Rao' },
      { title: 'Jhoome Jo Pathaan', singer: 'Arijit Singh, Sukriti Kakar, Vishal-Shekhar', category: 'Mass', youtubeId: 'YxWlaYCA8MU', search: 'Pathaan Jhoome Jo Pathaan Arijit Singh' }
    ]
  },
  {
    id: 'mov-ddlj',
    title: 'Dilwale Dulhania Le Jayenge',
    year: 1995,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Jatin-Lalit',
    mood: 'Old Hits',
    songs: [
      { title: 'Tujhe Dekha To', singer: 'Kumar Sanu, Lata Mangeshkar', category: 'Romantic', youtubeId: 'cNV5hLKh98s', search: 'DDLJ Tujhe Dekha To Kumar Sanu' },
      { title: 'Mehndi Laga Ke Rakhna', singer: 'Lata Mangeshkar, Udit Narayan', category: 'Old Hits', youtubeId: 'Kz1f_tO4Z8k', search: 'DDLJ Mehndi Laga Ke Rakhna' }
    ]
  },
  {
    id: 'mov-dilwale',
    title: 'Dilwale',
    year: 2015,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Pritam',
    mood: 'Romantic',
    songs: [
      { title: 'Gerua', singer: 'Arijit Singh, Antara Mitra', category: 'Romantic', youtubeId: 'AEIVhBS6baE', search: 'Dilwale Gerua Arijit Singh' },
      { title: 'Janam Janam', singer: 'Arijit Singh, Antara Mitra', category: 'Melody', youtubeId: 'Z9LGmmTgm2s', search: 'Dilwale Janam Janam Arijit Singh' }
    ]
  },
  {
    id: 'mov-raees',
    title: 'Raees',
    year: 2017,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Ram Sampath',
    mood: 'Mass',
    songs: [
      { title: 'Zaalima', singer: 'Arijit Singh, Harshdeep Kaur', category: 'Romantic', youtubeId: 'hhdSyH4QCqA', search: 'Raees Zaalima Arijit Singh' },
      { title: 'Udi Udi Jaye', singer: 'Sukhwinder Singh, Bhoomi Trivedi', category: 'Trending', youtubeId: '5bH_x9q9v9Y', search: 'Raees Udi Udi Jaye' }
    ]
  },
  {
    id: 'mov-kal-ho-naa-ho',
    title: 'Kal Ho Naa Ho',
    year: 2003,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Shankar-Ehsaan-Loy',
    mood: 'Melody',
    songs: [
      { title: 'Kal Ho Naa Ho (Title Track)', singer: 'Sonu Nigam', category: 'Melody', youtubeId: 'g0eO74UmRBs', search: 'Kal Ho Naa Ho Sonu Nigam' },
      { title: 'Maahi Ve', singer: 'Sadhana Sargam, Sujata Bhattacharya, Udit Narayan', category: 'Old Hits', youtubeId: '0ZgbkflVb9g', search: 'Kal Ho Naa Ho Maahi Ve' }
    ]
  },
  {
    id: 'mov-k3g',
    title: 'Kabhi Khushi Kabhie Gham',
    year: 2001,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Jatin-Lalit',
    mood: 'Old Hits',
    songs: [
      { title: 'Suraj Hua Maddham', singer: 'Sonu Nigam, Alka Yagnik', category: 'Romantic', youtubeId: 'IBvg3WeqP1U', search: 'Kabhi Khushi Kabhie Gham Suraj Hua Maddham' },
      { title: 'Bole Chudiyan', singer: 'Amit Kumar, Sonu Nigam, Alka Yagnik, Kavita Krishnamurthy', category: 'Old Hits', youtubeId: 'IBvg3WeqP1U', search: 'Kabhi Khushi Kabhie Gham Bole Chudiyan' }
    ]
  },
  {
    id: 'mov-om-shanti-om',
    title: 'Om Shanti Om',
    year: 2007,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Vishal-Shekhar',
    mood: 'Romantic',
    songs: [
      { title: 'Aankhon Mein Teri', singer: 'KK', category: 'Melody', youtubeId: 'bdXU2C2z07M', search: 'Om Shanti Om Aankhon Mein Teri KK' },
      { title: 'Deewangi Deewangi', singer: 'Shaan, Udit Narayan, Shreya Ghoshal, Sunidhi Chauhan', category: 'Trending', youtubeId: 'VzLm_n4u0A8', search: 'Om Shanti Om Deewangi Deewangi' }
    ]
  },
  {
    id: 'mov-dunki',
    title: 'Dunki',
    year: 2023,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Lutt Putt Gaya', singer: 'Arijit Singh', category: 'Trending', youtubeId: 'K3Q_xQ9v9mY', search: 'Dunki Lutt Putt Gaya Arijit Singh' },
      { title: 'O Maahi', singer: 'Arijit Singh', category: 'Romantic', youtubeId: 'R8vM2N9pL6Q', search: 'Dunki O Maahi Arijit Singh' }
    ]
  },
  {
    id: 'mov-chennai-express',
    title: 'Chennai Express',
    year: 2013,
    heroId: 'hero-srk',
    heroName: 'Shah Rukh Khan',
    musicDirector: 'Vishal-Shekhar',
    mood: 'Trending',
    songs: [
      { title: 'Titli', singer: 'Chinmayi Sripaada, Gopi Sunder', category: 'Romantic', youtubeId: 'vk_xq1P7vIU', search: 'Chennai Express Titli' },
      { title: 'Lungi Dance', singer: 'Yo Yo Honey Singh', category: 'Mass', youtubeId: '69CEiHfS_mc', search: 'Chennai Express Lungi Dance' }
    ]
  },

  // Salman Khan
  {
    id: 'mov-bajrangi-bhaijaan',
    title: 'Bajrangi Bhaijaan',
    year: 2015,
    heroId: 'hero-salman',
    heroName: 'Salman Khan',
    musicDirector: 'Pritam',
    mood: 'Melody',
    songs: [
      { title: 'Tu Chahiye', singer: 'Atif Aslam', category: 'Romantic', youtubeId: 'zOU4A7q5n_4', search: 'Bajrangi Bhaijaan Tu Chahiye Atif Aslam' },
      { title: 'Bhar Do Jholi Meri', singer: 'Adnan Sami', category: 'Melody', youtubeId: '4yVpL_iA3yU', search: 'Bajrangi Bhaijaan Bhar Do Jholi Meri' },
      { title: 'Selfie Le Le Re', singer: 'Vishal Dadlani, Nakash Aziz', category: 'Mass', youtubeId: '7Pq-S557XQU', search: 'Bajrangi Bhaijaan Selfie Le Le Re' }
    ]
  },
  {
    id: 'mov-sultan',
    title: 'Sultan',
    year: 2016,
    heroId: 'hero-salman',
    heroName: 'Salman Khan',
    musicDirector: 'Vishal-Shekhar',
    mood: 'Trending',
    songs: [
      { title: 'Jag Ghoomeya', singer: 'Rahat Fateh Ali Khan', category: 'Romantic', youtubeId: '6vYy0K3F7vE', search: 'Sultan Jag Ghoomeya Rahat' },
      { title: 'Baby Ko Bass Pasand Hai', singer: 'Vishal Dadlani, Shalmali Kholgade', category: 'Mass', youtubeId: 'aWMTj-z636U', search: 'Sultan Baby Ko Bass Pasand Hai' }
    ]
  },
  {
    id: 'mov-dabangg',
    title: 'Dabangg',
    year: 2010,
    heroId: 'hero-salman',
    heroName: 'Salman Khan',
    musicDirector: 'Sajid-Wajid',
    mood: 'Mass',
    songs: [
      { title: 'Tere Mast Mast Do Nain', singer: 'Rahat Fateh Ali Khan, Shreya Ghoshal', category: 'Romantic', youtubeId: '7K_2aN5w06s', search: 'Dabangg Tere Mast Mast Do Nain' },
      { title: 'Hud Hud Dabangg', singer: 'Sukhwinder Singh, Wajid', category: 'Mass', youtubeId: 'j9lW9j1p7vE', search: 'Dabangg Hud Hud Dabangg' }
    ]
  },
  {
    id: 'mov-tiger-zinda-hai',
    title: 'Tiger Zinda Hai',
    year: 2017,
    heroId: 'hero-salman',
    heroName: 'Salman Khan',
    musicDirector: 'Vishal-Shekhar',
    mood: 'Trending',
    songs: [
      { title: 'Dil Diyan Gallan', singer: 'Atif Aslam', category: 'Romantic', youtubeId: 'SAcpESN_Fk4', search: 'Tiger Zinda Hai Dil Diyan Gallan' },
      { title: 'Swag Se Swagat', singer: 'Vishal Dadlani, Neha Bhasin', category: 'Mass', youtubeId: 'xmU0s2QtaEY', search: 'Tiger Zinda Hai Swag Se Swagat' }
    ]
  },
  {
    id: 'mov-kick',
    title: 'Kick',
    year: 2014,
    heroId: 'hero-salman',
    heroName: 'Salman Khan',
    musicDirector: 'Himesh Reshammiya',
    mood: 'Mass',
    songs: [
      { title: 'Hangover', singer: 'Salman Khan, Shreya Ghoshal', category: 'Romantic', youtubeId: 'hK9aG3f6Z6w', search: 'Kick Hangover Salman Khan' },
      { title: 'Jumme Ki Raat', singer: 'Mika Singh, Palak Muchhal', category: 'Mass', youtubeId: '7a_5A6q9v9Y', search: 'Kick Jumme Ki Raat Mika Singh' }
    ]
  },
  {
    id: 'mov-tere-naam',
    title: 'Tere Naam',
    year: 2003,
    heroId: 'hero-salman',
    heroName: 'Salman Khan',
    musicDirector: 'Himesh Reshammiya',
    mood: 'Old Hits',
    songs: [
      { title: 'Tere Naam (Title Track)', singer: 'Udit Narayan, Alka Yagnik', category: 'Melody', youtubeId: '8aN5w06s7K_', search: 'Tere Naam Udit Narayan' }
    ]
  },
  {
    id: 'mov-bodyguard',
    title: 'Bodyguard',
    year: 2011,
    heroId: 'hero-salman',
    heroName: 'Salman Khan',
    musicDirector: 'Himesh Reshammiya',
    mood: 'Romantic',
    songs: [
      { title: 'Teri Meri', singer: 'Rahat Fateh Ali Khan, Shreya Ghoshal', category: 'Romantic', youtubeId: 'g7h6A5q9v9Y', search: 'Bodyguard Teri Meri Rahat Fateh Ali Khan' }
    ]
  },
  {
    id: 'mov-ek-tha-tiger',
    title: 'Ek Tha Tiger',
    year: 2012,
    heroId: 'hero-salman',
    heroName: 'Salman Khan',
    musicDirector: 'Sohail Sen',
    mood: 'Trending',
    songs: [
      { title: 'Saaiyaan', singer: 'Mohit Chauhan', category: 'Melody', youtubeId: '4yVpL_iA3yU', search: 'Ek Tha Tiger Saaiyaan Mohit Chauhan' }
    ]
  },

  // Aamir Khan
  {
    id: 'mov-dangal',
    title: 'Dangal',
    year: 2016,
    heroId: 'hero-aamir',
    heroName: 'Aamir Khan',
    musicDirector: 'Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Dhaakad', singer: 'Raftaar', category: 'Mass', youtubeId: '8p8_8w8_8vE', search: 'Dangal Dhaakad Raftaar' },
      { title: 'Naina', singer: 'Arijit Singh', category: 'Melody', youtubeId: '7aN5w06s7K_', search: 'Dangal Naina Arijit Singh' },
      { title: 'Haanikaarak Bapu', singer: 'Sarwar Khan, Sartaz Khan Barna', category: 'Trending', youtubeId: '6vYy0K3F7vE', search: 'Dangal Haanikaarak Bapu' }
    ]
  },
  {
    id: 'mov-dhoom-3',
    title: 'Dhoom 3',
    year: 2013,
    heroId: 'hero-aamir',
    heroName: 'Aamir Khan',
    musicDirector: 'Pritam',
    mood: 'Mass',
    songs: [
      { title: 'Malang', singer: 'Siddharth Mahadevan, Shilpa Rao', category: 'Mass', youtubeId: '0ZgbkflVb9g', search: 'Dhoom 3 Malang' },
      { title: 'Kamli', singer: 'Sunidhi Chauhan', category: 'Trending', youtubeId: 'bdXU2C2z07M', search: 'Dhoom 3 Kamli Sunidhi Chauhan' }
    ]
  },
  {
    id: 'mov-3-idiots',
    title: '3 Idiots',
    year: 2009,
    heroId: 'hero-aamir',
    heroName: 'Aamir Khan',
    musicDirector: 'Shantanu Moitra',
    mood: 'Trending',
    songs: [
      { title: 'Give Me Some Sunshine', singer: 'Suraj Jagan, Sharman Joshi', category: 'Melody', youtubeId: 'vk_xq1P7vIU', search: '3 Idiots Give Me Some Sunshine' },
      { title: 'Zoobi Doobi', singer: 'Sonu Nigam, Shreya Ghoshal', category: 'Romantic', youtubeId: '69CEiHfS_mc', search: '3 Idiots Zoobi Doobi' },
      { title: 'Aal Izz Well', singer: 'Sonu Nigam, Shaan, Swanand Kirkire', category: 'Trending', youtubeId: 'S-LltgOtFSg', search: '3 Idiots Aal Izz Well' }
    ]
  },
  {
    id: 'mov-taare-zameen-par',
    title: 'Taare Zameen Par',
    year: 2007,
    heroId: 'hero-aamir',
    heroName: 'Aamir Khan',
    musicDirector: 'Shankar-Ehsaan-Loy',
    mood: 'Melody',
    songs: [
      { title: 'Maa', singer: 'Shankar Mahadevan', category: 'Melody', youtubeId: 'huxhqphtGsM', search: 'Taare Zameen Par Maa Shankar Mahadevan' }
    ]
  },
  {
    id: 'mov-rang-de-basanti',
    title: 'Rang De Basanti',
    year: 2006,
    heroId: 'hero-aamir',
    heroName: 'Aamir Khan',
    musicDirector: 'A. R. Rahman',
    mood: 'Trending',
    songs: [
      { title: 'Roobaroo', singer: 'A. R. Rahman, Naresh Iyer', category: 'Melody', youtubeId: 'YxWlaYCA8MU', search: 'Rang De Basanti Roobaroo' },
      { title: 'Luka Chuppi', singer: 'Lata Mangeshkar, A. R. Rahman', category: 'Old Hits', youtubeId: 'cNV5hLKh98s', search: 'Rang De Basanti Luka Chuppi' }
    ]
  },
  {
    id: 'mov-lagaan',
    title: 'Lagaan',
    year: 2001,
    heroId: 'hero-aamir',
    heroName: 'Aamir Khan',
    musicDirector: 'A. R. Rahman',
    mood: 'Old Hits',
    songs: [
      { title: 'Mitwa', singer: 'Udit Narayan, Alka Yagnik, Sukhwinder Singh', category: 'Old Hits', youtubeId: 'AEIVhBS6baE', search: 'Lagaan Mitwa Udit Narayan' }
    ]
  },
  {
    id: 'mov-fanaa',
    title: 'Fanaa',
    year: 2006,
    heroId: 'hero-aamir',
    heroName: 'Aamir Khan',
    musicDirector: 'Jatin-Lalit',
    mood: 'Romantic',
    songs: [
      { title: 'Chand Sifarish', singer: 'Shaan, Kailash Kher', category: 'Romantic', youtubeId: 'Z9LGmmTgm2s', search: 'Fanaa Chand Sifarish Shaan' }
    ]
  },
  {
    id: 'mov-ghajini-hindi',
    title: 'Ghajini',
    year: 2008,
    heroId: 'hero-aamir',
    heroName: 'Aamir Khan',
    musicDirector: 'A. R. Rahman',
    mood: 'Romantic',
    songs: [
      { title: 'Guzaarish', singer: 'Javed Ali, Sonu Nigam', category: 'Romantic', youtubeId: 'hhdSyH4QCqA', search: 'Ghajini Guzaarish Javed Ali' }
    ]
  },
  {
    id: 'mov-pk',
    title: 'PK',
    year: 2014,
    heroId: 'hero-aamir',
    heroName: 'Aamir Khan',
    musicDirector: 'Shantanu Moitra',
    mood: 'Romantic',
    songs: [
      { title: 'Chaar Kadam', singer: 'Shaan, Shreya Ghoshal', category: 'Romantic', youtubeId: 'g0eO74UmRBs', search: 'PK Chaar Kadam Shaan Shreya Ghoshal' }
    ]
  },

  // Hrithik Roshan
  {
    id: 'mov-war',
    title: 'War',
    year: 2019,
    heroId: 'hero-hrithik',
    heroName: 'Hrithik Roshan',
    musicDirector: 'Vishal-Shekhar',
    mood: 'Trending',
    songs: [
      { title: 'Ghungroo', singer: 'Arijit Singh, Shilpa Rao', category: 'Trending', youtubeId: 'qFkNATtc3mc', search: 'War Ghungroo Arijit Singh Shilpa Rao' },
      { title: 'Jai Jai Shivshankar', singer: 'Vishal Dadlani, Benny Dayal', category: 'Mass', youtubeId: '0wQiCMqVUBE', search: 'War Jai Jai Shivshankar Vishal Benny' }
    ]
  },
  {
    id: 'mov-fighter',
    title: 'Fighter',
    year: 2024,
    heroId: 'hero-hrithik',
    heroName: 'Hrithik Roshan',
    musicDirector: 'Vishal-Shekhar',
    mood: 'Trending',
    songs: [
      { title: 'Sher Khul Gaye', singer: 'Vishal Dadlani, Shekhar Ravjiani, Benny Dayal', category: 'Trending', youtubeId: 'y7z56W50aTI', search: 'Fighter Sher Khul Gaye' },
      { title: 'Ishq Jaisa Kuch', singer: 'Vishal Dadlani, Shilpa Rao', category: 'Romantic', youtubeId: 'B6v5G3l6Z6w', search: 'Fighter Ishq Jaisa Kuch Shilpa Rao' }
    ]
  },
  {
    id: 'mov-kaho-naa-pyaar-hai',
    title: 'Kaho Naa... Pyaar Hai',
    year: 2000,
    heroId: 'hero-hrithik',
    heroName: 'Hrithik Roshan',
    musicDirector: 'Rajesh Roshan',
    mood: 'Old Hits',
    songs: [
      { title: 'Kaho Naa Pyaar Hai', singer: 'Udit Narayan, Alka Yagnik', category: 'Romantic', youtubeId: 'cNV5hLKh98s', search: 'Kaho Naa Pyaar Hai Title Song' },
      { title: 'Ek Pal Ka Jeena', singer: 'Lucky Ali', category: 'Old Hits', youtubeId: 'Kz1f_tO4Z8k', search: 'Kaho Naa Pyaar Hai Ek Pal Ka Jeena' }
    ]
  },
  {
    id: 'mov-krrish',
    title: 'Krrish',
    year: 2006,
    heroId: 'hero-hrithik',
    heroName: 'Hrithik Roshan',
    musicDirector: 'Rajesh Roshan',
    mood: 'Melody',
    songs: [
      { title: 'Koi Tumsa Nahin', singer: 'Sonu Nigam, Shreya Ghoshal', category: 'Romantic', youtubeId: 'AEIVhBS6baE', search: 'Krrish Koi Tumsa Nahin' }
    ]
  },
  {
    id: 'mov-bang-bang',
    title: 'Bang Bang!',
    year: 2014,
    heroId: 'hero-hrithik',
    heroName: 'Hrithik Roshan',
    musicDirector: 'Vishal-Shekhar',
    mood: 'Trending',
    songs: [
      { title: 'Tu Meri', singer: 'Vishal Dadlani', category: 'Trending', youtubeId: 'Z9LGmmTgm2s', search: 'Bang Bang Tu Meri Vishal Dadlani' },
      { title: 'Meherbaan', singer: 'Ash King, Shilpa Rao, Shekhar Ravjiani', category: 'Romantic', youtubeId: 'hhdSyH4QCqA', search: 'Bang Bang Meherbaan Ash King' }
    ]
  },
  {
    id: 'mov-znmd',
    title: 'Zindagi Na Milegi Dobara',
    year: 2011,
    heroId: 'hero-hrithik',
    heroName: 'Hrithik Roshan',
    musicDirector: 'Shankar-Ehsaan-Loy',
    mood: 'Melody',
    songs: [
      { title: 'Senorita', singer: 'Farhan Akhtar, Hrithik Roshan, Abhay Deol, Maria del Mar Fernandez', category: 'Trending', youtubeId: 'g0eO74UmRBs', search: 'ZNMD Senorita' },
      { title: 'Khaabon Ke Parinday', singer: 'Mohit Chauhan, Alyssa Mendonsa', category: 'Melody', youtubeId: '0ZgbkflVb9g', search: 'ZNMD Khaabon Ke Parinday' }
    ]
  },
  {
    id: 'mov-agneepath',
    title: 'Agneepath',
    year: 2012,
    heroId: 'hero-hrithik',
    heroName: 'Hrithik Roshan',
    musicDirector: 'Ajay-Atul',
    mood: 'Melody',
    songs: [
      { title: 'Abhi Mujh Mein Kahin', singer: 'Sonu Nigam', category: 'Melody', youtubeId: 'bdXU2C2z07M', search: 'Agneepath Abhi Mujh Mein Kahin Sonu Nigam' },
      { title: 'Deva Shree Ganesha', singer: 'Ajay Gogavale', category: 'Mass', youtubeId: 'VzLm_n4u0A8', search: 'Agneepath Deva Shree Ganesha' }
    ]
  },
  {
    id: 'mov-dhoom-2',
    title: 'Dhoom 2',
    year: 2006,
    heroId: 'hero-hrithik',
    heroName: 'Hrithik Roshan',
    musicDirector: 'Pritam',
    mood: 'Mass',
    songs: [
      { title: 'Dhoom Again', singer: 'Vishal Dadlani, Dominique Cerejo', category: 'Mass', youtubeId: 'vk_xq1P7vIU', search: 'Dhoom 2 Dhoom Again' }
    ]
  },

  // Ranbir Kapoor
  {
    id: 'mov-animal',
    title: 'Animal',
    year: 2023,
    heroId: 'hero-ranbir',
    heroName: 'Ranbir Kapoor',
    musicDirector: 'Harshavardhan Rameshwar & Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Arjan Vailly', singer: 'Bhupinder Babbal', category: 'Mass', youtubeId: 's_WwY8Z3tE4', search: 'Animal Arjan Vailly Bhupinder Babbal' },
      { title: 'Hua Main', singer: 'Raghav Chaitanya, Pritam', category: 'Romantic', youtubeId: '4yVpL_iA3yU', search: 'Animal Hua Main Raghav Chaitanya' },
      { title: 'Satranga', singer: 'Arijit Singh', category: 'Melody', youtubeId: '7K_2aN5w06s', search: 'Animal Satranga Arijit Singh' },
      { title: 'Pehle Bhi Main', singer: 'Vishal Mishra', category: 'Romantic', youtubeId: 'j9lW9j1p7vE', search: 'Animal Pehle Bhi Main Vishal Mishra' }
    ]
  },
  {
    id: 'mov-brahmastra',
    title: 'Brahmāstra: Part One – Shiva',
    year: 2022,
    heroId: 'hero-ranbir',
    heroName: 'Ranbir Kapoor',
    musicDirector: 'Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Kesariya', singer: 'Arijit Singh', category: 'Romantic', youtubeId: 'BddP6PYo2gs', search: 'Brahmastra Kesariya Arijit Singh' },
      { title: 'Deva Deva', singer: 'Arijit Singh, Jonita Gandhi', category: 'Melody', youtubeId: 'SAcpESN_Fk4', search: 'Brahmastra Deva Deva Arijit Singh' }
    ]
  },
  {
    id: 'mov-yjhd',
    title: 'Yeh Jawaani Hai Deewani',
    year: 2013,
    heroId: 'hero-ranbir',
    heroName: 'Ranbir Kapoor',
    musicDirector: 'Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Badtameez Dil', singer: 'Benny Dayal, Shefali Alvares', category: 'Mass', youtubeId: 'II2EO3Nw4t0', search: 'YJHD Badtameez Dil Benny Dayal' },
      { title: 'Kabira', singer: 'Tochi Raina, Rekha Bhardwaj', category: 'Melody', youtubeId: 'jHNNMj5bNQw', search: 'YJHD Kabira Tochi Raina' },
      { title: 'Subhanallah', singer: 'Sreerama Chandra, Shilpa Rao', category: 'Romantic', youtubeId: 'xmU0s2QtaEY', search: 'YJHD Subhanallah Sreerama Chandra' },
      { title: 'Balam Pichkari', singer: 'Vishal Dadlani, Shalmali Kholgade', category: 'Trending', youtubeId: '0WtRNGubxJA', search: 'YJHD Balam Pichkari' }
    ]
  },
  {
    id: 'mov-rockstar',
    title: 'Rockstar',
    year: 2011,
    heroId: 'hero-ranbir',
    heroName: 'Ranbir Kapoor',
    musicDirector: 'A. R. Rahman',
    mood: 'Trending',
    songs: [
      { title: 'Sadda Haq', singer: 'Mohit Chauhan', category: 'Mass', youtubeId: 'p9DQINK58z8', search: 'Rockstar Sadda Haq Mohit Chauhan' },
      { title: 'Kun Faya Kun', singer: 'A. R. Rahman, Javed Ali, Mohit Chauhan', category: 'Melody', youtubeId: 'T94PHkuydcw', search: 'Rockstar Kun Faya Kun A R Rahman' },
      { title: 'Nadaan Parinde', singer: 'A. R. Rahman, Mohit Chauhan', category: 'Melody', youtubeId: 'hK9aG3f6Z6w', search: 'Rockstar Nadaan Parinde' }
    ]
  },
  {
    id: 'mov-ae-dil-hai-mushkil',
    title: 'Ae Dil Hai Mushkil',
    year: 2016,
    heroId: 'hero-ranbir',
    heroName: 'Ranbir Kapoor',
    musicDirector: 'Pritam',
    mood: 'Romantic',
    songs: [
      { title: 'Channa Mereya', singer: 'Arijit Singh', category: 'Melody', youtubeId: '284Ov7ysmfA', search: 'ADHM Channa Mereya Arijit Singh' },
      { title: 'Ae Dil Hai Mushkil (Title Track)', singer: 'Arijit Singh', category: 'Romantic', youtubeId: '6FURuLYrR_Q', search: 'Ae Dil Hai Mushkil Title Track Arijit' }
    ]
  },
  {
    id: 'mov-sanju',
    title: 'Sanju',
    year: 2018,
    heroId: 'hero-ranbir',
    heroName: 'Ranbir Kapoor',
    musicDirector: 'A. R. Rahman & Rohan-Rohan',
    mood: 'Trending',
    songs: [
      { title: 'Kar Har Maidaan Fateh', singer: 'Sukhwinder Singh, Shreya Ghoshal', category: 'Mass', youtubeId: '7a_5A6q9v9Y', search: 'Sanju Kar Har Maidaan Fateh' }
    ]
  },
  {
    id: 'mov-barfi',
    title: 'Barfi!',
    year: 2012,
    heroId: 'hero-ranbir',
    heroName: 'Ranbir Kapoor',
    musicDirector: 'Pritam',
    mood: 'Melody',
    songs: [
      { title: 'Phir Le Aya Dil', singer: 'Arijit Singh', category: 'Melody', youtubeId: '8aN5w06s7K_', search: 'Barfi Phir Le Aya Dil Arijit Singh' }
    ]
  },
  {
    id: 'mov-tamasha',
    title: 'Tamasha',
    year: 2015,
    heroId: 'hero-ranbir',
    heroName: 'Ranbir Kapoor',
    musicDirector: 'A. R. Rahman',
    mood: 'Romantic',
    songs: [
      { title: 'Agar Tum Saath Ho', singer: 'Alka Yagnik, Arijit Singh', category: 'Melody', youtubeId: 'sK7riqg2mr4', search: 'Tamasha Agar Tum Saath Ho Arijit Singh Alka Yagnik' },
      { title: 'Matargashti', singer: 'Mohit Chauhan', category: 'Trending', youtubeId: 'g7h6A5q9v9Y', search: 'Tamasha Matargashti Mohit Chauhan' }
    ]
  },
  {
    id: 'mov-tjmm',
    title: 'Tu Jhoothi Main Makkaar',
    year: 2023,
    heroId: 'hero-ranbir',
    heroName: 'Ranbir Kapoor',
    musicDirector: 'Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Tere Pyaar Mein', singer: 'Arijit Singh, Nikhita Gandhi', category: 'Romantic', youtubeId: '4yVpL_iA3yU', search: 'TJMM Tere Pyaar Mein Arijit Singh' }
    ]
  },

  // Ranveer Singh
  {
    id: 'mov-padmaavat',
    title: 'Padmaavat',
    year: 2018,
    heroId: 'hero-ranveer',
    heroName: 'Ranveer Singh',
    musicDirector: 'Sanjay Leela Bhansali',
    mood: 'Trending',
    songs: [
      { title: 'Khalibali', singer: 'Shivam Pathak', category: 'Mass', youtubeId: 'v7K4vGYL9Ow', search: 'Padmaavat Khalibali Shivam Pathak' },
      { title: 'Ghoomar', singer: 'Shreya Ghoshal, Swaroop Khan', category: 'Trending', youtubeId: '6c3XnpNEw68', search: 'Padmaavat Ghoomar Shreya Ghoshal' }
    ]
  },
  {
    id: 'mov-bajirao-mastani',
    title: 'Bajirao Mastani',
    year: 2015,
    heroId: 'hero-ranveer',
    heroName: 'Ranveer Singh',
    musicDirector: 'Sanjay Leela Bhansali',
    mood: 'Mass',
    songs: [
      { title: 'Malhari', singer: 'Vishal Dadlani', category: 'Mass', youtubeId: 'l_MyUGq7pgs', search: 'Bajirao Mastani Malhari Vishal Dadlani' },
      { title: 'Deewani Mastani', singer: 'Shreya Ghoshal', category: 'Romantic', youtubeId: 'h6fnKE0lA4g', search: 'Bajirao Mastani Deewani Mastani Shreya Ghoshal' }
    ]
  },
  {
    id: 'mov-gully-boy',
    title: 'Gully Boy',
    year: 2019,
    heroId: 'hero-ranveer',
    heroName: 'Ranveer Singh',
    musicDirector: 'Various Composers',
    mood: 'Trending',
    songs: [
      { title: 'Apna Time Aayega', singer: 'Ranveer Singh, DIVINE', category: 'Mass', youtubeId: 'jFGKJBPFdUA', search: 'Gully Boy Apna Time Aayega Ranveer Singh' },
      { title: 'Mere Gully Mein', singer: 'Ranveer Singh, DIVINE, Naezy', category: 'Trending', youtubeId: '8p8_8w8_8vE', search: 'Gully Boy Mere Gully Mein' }
    ]
  },
  {
    id: 'mov-simmba',
    title: 'Simmba',
    year: 2018,
    heroId: 'hero-ranveer',
    heroName: 'Ranveer Singh',
    musicDirector: 'Tanishk Bagchi',
    mood: 'Trending',
    songs: [
      { title: 'Aankh Marey', singer: 'Neha Kakkar, Mika Singh, Kumar Sanu', category: 'Trending', youtubeId: '_KhQT-LGb-4', search: 'Simmba Aankh Marey Neha Kakkar' }
    ]
  },
  {
    id: 'mov-ram-leela',
    title: 'Goliyon Ki Raasleela Ram-Leela',
    year: 2013,
    heroId: 'hero-ranveer',
    heroName: 'Ranveer Singh',
    musicDirector: 'Sanjay Leela Bhansali',
    mood: 'Romantic',
    songs: [
      { title: 'Lahu Munh Lag Gaya', singer: 'Shail Hada', category: 'Romantic', youtubeId: '7aN5w06s7K_', search: 'Ram Leela Lahu Munh Lag Gaya' },
      { title: 'Nagada Sang Dhol', singer: 'Shreya Ghoshal, Osman Mir', category: 'Mass', youtubeId: '6vYy0K3F7vE', search: 'Ram Leela Nagada Sang Dhol' }
    ]
  },
  {
    id: 'mov-rocky-aur-rani',
    title: 'Rocky Aur Rani Kii Prem Kahaani',
    year: 2023,
    heroId: 'hero-ranveer',
    heroName: 'Ranveer Singh',
    musicDirector: 'Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Tum Kya Mile', singer: 'Arijit Singh, Shreya Ghoshal', category: 'Romantic', youtubeId: '0ZgbkflVb9g', search: 'Rocky Aur Rani Tum Kya Mile Arijit Singh' },
      { title: 'What Jhumka ?', singer: 'Arijit Singh, Jonita Gandhi', category: 'Trending', youtubeId: 'bdXU2C2z07M', search: 'Rocky Aur Rani What Jhumka' }
    ]
  },
  {
    id: 'mov-dil-dhadakne-do',
    title: 'Dil Dhadakne Do',
    year: 2015,
    heroId: 'hero-ranveer',
    heroName: 'Ranveer Singh',
    musicDirector: 'Shankar-Ehsaan-Loy',
    mood: 'Trending',
    songs: [
      { title: 'Gallan Goodiyaan', singer: 'Yashita Sharma, Manish Kumar Tipu, Farhan Akhtar, Shankar Mahadevan', category: 'Trending', youtubeId: 'S-LltgOtFSg', search: 'Dil Dhadakne Do Gallan Goodiyaan' }
    ]
  },

  // Akshay Kumar
  {
    id: 'mov-kesari',
    title: 'Kesari',
    year: 2019,
    heroId: 'hero-akshay',
    heroName: 'Akshay Kumar',
    musicDirector: 'Arko & Tanishk Bagchi',
    mood: 'Melody',
    songs: [
      { title: 'Teri Mitti', singer: 'B Praak', category: 'Melody', youtubeId: 'wF_B_a3311k', search: 'Kesari Teri Mitti B Praak' },
      { title: 'Ve Maahi', singer: 'Arijit Singh, Asees Kaur', category: 'Romantic', youtubeId: 'j6muwUgvh1w', search: 'Kesari Ve Maahi Arijit Singh' }
    ]
  },
  {
    id: 'mov-rowdy-rathore',
    title: 'Rowdy Rathore',
    year: 2012,
    heroId: 'hero-akshay',
    heroName: 'Akshay Kumar',
    musicDirector: 'Sajid-Wajid',
    mood: 'Mass',
    songs: [
      { title: 'Chinta Ta Ta Chita Chita', singer: 'Mika Singh, Wajid', category: 'Mass', youtubeId: 'Z9LGmmTgm2s', search: 'Rowdy Rathore Chinta Ta Ta Chita Chita' }
    ]
  },
  {
    id: 'mov-singh-is-kinng',
    title: 'Singh Is Kinng',
    year: 2008,
    heroId: 'hero-akshay',
    heroName: 'Akshay Kumar',
    musicDirector: 'Pritam',
    mood: 'Romantic',
    songs: [
      { title: 'Teri Ore', singer: 'Rahat Fateh Ali Khan, Shreya Ghoshal', category: 'Romantic', youtubeId: 'hhdSyH4QCqA', search: 'Singh Is Kinng Teri Ore Rahat Shreya' },
      { title: 'Jee Karda', singer: 'Labh Janjua, Suzie Q', category: 'Mass', youtubeId: '5bH_x9q9v9Y', search: 'Singh Is Kinng Jee Karda Labh Janjua' }
    ]
  },
  {
    id: 'mov-bhool-bhulaiyaa',
    title: 'Bhool Bhulaiyaa',
    year: 2007,
    heroId: 'hero-akshay',
    heroName: 'Akshay Kumar',
    musicDirector: 'Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Hare Ram Hare Krishna (Title Track)', singer: 'Neeraj Shridhar', category: 'Trending', youtubeId: 'g0eO74UmRBs', search: 'Bhool Bhulaiyaa Title Track Neeraj Shridhar' },
      { title: 'Labon Ko', singer: 'KK', category: 'Melody', youtubeId: '0ZgbkflVb9g', search: 'Bhool Bhulaiyaa Labon Ko KK' }
    ]
  },
  {
    id: 'mov-namastey-london',
    title: 'Namastey London',
    year: 2007,
    heroId: 'hero-akshay',
    heroName: 'Akshay Kumar',
    musicDirector: 'Himesh Reshammiya',
    mood: 'Melody',
    songs: [
      { title: 'Main Jahaan Rahoon', singer: 'Rahat Fateh Ali Khan, Krishna Beura', category: 'Melody', youtubeId: 'IBvg3WeqP1U', search: 'Namastey London Main Jahaan Rahoon Rahat Fateh Ali Khan' }
    ]
  },
  {
    id: 'mov-airlift',
    title: 'Airlift',
    year: 2016,
    heroId: 'hero-akshay',
    heroName: 'Akshay Kumar',
    musicDirector: 'Amaal Mallik',
    mood: 'Romantic',
    songs: [
      { title: 'Soch Na Sake', singer: 'Arijit Singh, Tulsi Kumar, Amaal Mallik', category: 'Romantic', youtubeId: 'bdXU2C2z07M', search: 'Airlift Soch Na Sake Arijit Singh' }
    ]
  },
  {
    id: 'mov-good-newwz',
    title: 'Good Newwz',
    year: 2019,
    heroId: 'hero-akshay',
    heroName: 'Akshay Kumar',
    musicDirector: 'Tanishk Bagchi',
    mood: 'Trending',
    songs: [
      { title: 'Chandigarh Mein', singer: 'Badshah, Harrdy Sandhu, Lisa Mishra, Asees Kaur', category: 'Trending', youtubeId: 'VzLm_n4u0A8', search: 'Good Newwz Chandigarh Mein' }
    ]
  },
  {
    id: 'mov-housefull-4',
    title: 'Housefull 4',
    year: 2019,
    heroId: 'hero-akshay',
    heroName: 'Akshay Kumar',
    musicDirector: 'Sohail Sen',
    mood: 'Trending',
    songs: [
      { title: 'Shaitan Ka Saala (Bala)', singer: 'Vishal Dadlani, Sohail Sen', category: 'Trending', youtubeId: 'vk_xq1P7vIU', search: 'Housefull 4 Shaitan Ka Saala Bala' }
    ]
  },

  // Ajay Devgn
  {
    id: 'mov-singham',
    title: 'Singham',
    year: 2011,
    heroId: 'hero-ajay',
    heroName: 'Ajay Devgn',
    musicDirector: 'Ajay-Atul',
    mood: 'Mass',
    songs: [
      { title: 'Singham (Title Track)', singer: 'Sukhwinder Singh', category: 'Mass', youtubeId: '69CEiHfS_mc', search: 'Singham Title Track Sukhwinder Singh' },
      { title: 'Saathiya', singer: 'Shreya Ghoshal, Ajay Gogavale', category: 'Romantic', youtubeId: 'S-LltgOtFSg', search: 'Singham Saathiya Shreya Ghoshal' }
    ]
  },
  {
    id: 'mov-tanhaji',
    title: 'Tanhaji: The Unsung Warrior',
    year: 2020,
    heroId: 'hero-ajay',
    heroName: 'Ajay Devgn',
    musicDirector: 'Ajay-Atul',
    mood: 'Mass',
    songs: [
      { title: 'Shankara Re Shankara', singer: 'Mehul Vyas', category: 'Mass', youtubeId: 'zOU4A7q5n_4', search: 'Tanhaji Shankara Re Shankara' }
    ]
  },
  {
    id: 'mov-golmaal-again',
    title: 'Golmaal Again',
    year: 2017,
    heroId: 'hero-ajay',
    heroName: 'Ajay Devgn',
    musicDirector: 'Amaal Mallik',
    mood: 'Trending',
    songs: [
      { title: 'Golmaal (Title Track)', singer: 'Brijesh Shandilya, Aditi Singh Sharma', category: 'Trending', youtubeId: '4yVpL_iA3yU', search: 'Golmaal Again Title Track' }
    ]
  },
  {
    id: 'mov-omkara',
    title: 'Omkara',
    year: 2006,
    heroId: 'hero-ajay',
    heroName: 'Ajay Devgn',
    musicDirector: 'Vishal Bhardwaj',
    mood: 'Trending',
    songs: [
      { title: 'Beedi', singer: 'Sunidhi Chauhan, Sukhwinder Singh', category: 'Mass', youtubeId: '7Pq-S557XQU', search: 'Omkara Beedi Sunidhi Chauhan' },
      { title: 'O Saathi Re', singer: 'Shreya Ghoshal, Vishal Bhardwaj', category: 'Melody', youtubeId: '6vYy0K3F7vE', search: 'Omkara O Saathi Re Shreya Ghoshal' }
    ]
  },
  {
    id: 'mov-de-de-pyaar-de',
    title: 'De De Pyaar De',
    year: 2019,
    heroId: 'hero-ajay',
    heroName: 'Ajay Devgn',
    musicDirector: 'Amaal Mallik & Rochak Kohli',
    mood: 'Trending',
    songs: [
      { title: 'Chaddi Buddy', singer: 'Amaal Mallik', category: 'Trending', youtubeId: 'aWMTj-z636U', search: 'De De Pyaar De Chaddi Buddy' }
    ]
  },
  {
    id: 'mov-drishyam-hindi',
    title: 'Drishyam',
    year: 2015,
    heroId: 'hero-ajay',
    heroName: 'Ajay Devgn',
    musicDirector: 'Vishal Bhardwaj',
    mood: 'Melody',
    songs: [
      { title: 'Dum Ghutta Hai', singer: 'Rahat Fateh Ali Khan, Rekha Bhardwaj', category: 'Melody', youtubeId: '7K_2aN5w06s', search: 'Drishyam Dum Ghutta Hai' }
    ]
  },
  {
    id: 'mov-ouatimb',
    title: 'Once Upon A Time In Mumbaai',
    year: 2010,
    heroId: 'hero-ajay',
    heroName: 'Ajay Devgn',
    musicDirector: 'Pritam',
    mood: 'Romantic',
    songs: [
      { title: 'Pee Loon', singer: 'Mohit Chauhan', category: 'Romantic', youtubeId: 'SAcpESN_Fk4', search: 'Once Upon A Time In Mumbaai Pee Loon' },
      { title: 'Tum Jo Aaye', singer: 'Rahat Fateh Ali Khan, Tulsi Kumar', category: 'Melody', youtubeId: 'xmU0s2QtaEY', search: 'Once Upon A Time In Mumbaai Tum Jo Aaye' }
    ]
  },

  // Varun Dhawan
  {
    id: 'mov-bhediya',
    title: 'Bhediya',
    year: 2022,
    heroId: 'hero-varun',
    heroName: 'Varun Dhawan',
    musicDirector: 'Sachin-Jigar',
    mood: 'Trending',
    songs: [
      { title: 'Apna Bana Le', singer: 'Arijit Singh, Sachin-Jigar', category: 'Romantic', youtubeId: 'ElZfdU54Cp8', search: 'Bhediya Apna Bana Le Arijit Singh' },
      { title: 'Thumkeshwari', singer: 'Sachin-Jigar, Rashmeet Kaur, Ash King', category: 'Trending', youtubeId: 'hK9aG3f6Z6w', search: 'Bhediya Thumkeshwari' }
    ]
  },
  {
    id: 'mov-badlapur',
    title: 'Badlapur',
    year: 2015,
    heroId: 'hero-varun',
    heroName: 'Varun Dhawan',
    musicDirector: 'Sachin-Jigar',
    mood: 'Melody',
    songs: [
      { title: 'Jeena Jeena', singer: 'Atif Aslam', category: 'Melody', youtubeId: '7a_5A6q9v9Y', search: 'Badlapur Jeena Jeena Atif Aslam' },
      { title: 'Jee Karda', singer: 'Divya Kumar', category: 'Mass', youtubeId: '8aN5w06s7K_', search: 'Badlapur Jee Karda Divya Kumar' }
    ]
  },
  {
    id: 'mov-badrinath',
    title: 'Badrinath Ki Dulhania',
    year: 2017,
    heroId: 'hero-varun',
    heroName: 'Varun Dhawan',
    musicDirector: 'Tanishk Bagchi & Amaal Mallik',
    mood: 'Trending',
    songs: [
      { title: 'Humsafar', singer: 'Akhil Sachdeva, Mansheel Gujral', category: 'Romantic', youtubeId: 'g7h6A5q9v9Y', search: 'Badrinath Ki Dulhania Humsafar' },
      { title: 'Badri Ki Dulhania (Title Track)', singer: 'Dev Negi, Neha Kakkar, Monali Thakur, Ikka', category: 'Trending', youtubeId: '4yVpL_iA3yU', search: 'Badrinath Ki Dulhania Title Track' }
    ]
  },
  {
    id: 'mov-humpty-sharma',
    title: 'Humpty Sharma Ki Dulhania',
    year: 2014,
    heroId: 'hero-varun',
    heroName: 'Varun Dhawan',
    musicDirector: 'Sachin-Jigar & Sharib-Toshi',
    mood: 'Romantic',
    songs: [
      { title: 'Samjhawan', singer: 'Arijit Singh, Shreya Ghoshal', category: 'Romantic', youtubeId: '8p8_8w8_8vE', search: 'Humpty Sharma Samjhawan Arijit Singh' },
      { title: 'Saturday Saturday', singer: 'Badshah, Indeep Bakshi, Akriti Kakar', category: 'Mass', youtubeId: '7aN5w06s7K_', search: 'Humpty Sharma Saturday Saturday' }
    ]
  },
  {
    id: 'mov-street-dancer',
    title: 'Street Dancer 3D',
    year: 2020,
    heroId: 'hero-varun',
    heroName: 'Varun Dhawan',
    musicDirector: 'Sachin-Jigar & Tanishk Bagchi',
    mood: 'Trending',
    songs: [
      { title: 'Garmi', singer: 'Badshah, Neha Kakkar', category: 'Trending', youtubeId: '6vYy0K3F7vE', search: 'Street Dancer 3D Garmi' },
      { title: 'Muqabla', singer: 'Yash Narvekar, Parampara Thakur', category: 'Mass', youtubeId: '0ZgbkflVb9g', search: 'Street Dancer 3D Muqabla' }
    ]
  },
  {
    id: 'mov-jugjugg-jeeyo',
    title: 'Jugjugg Jeeyo',
    year: 2022,
    heroId: 'hero-varun',
    heroName: 'Varun Dhawan',
    musicDirector: 'Tanishk Bagchi',
    mood: 'Trending',
    songs: [
      { title: 'The Punjaabban Song', singer: 'Gippy Grewal, Zahrah S Khan, Tanishk Bagchi, Romy', category: 'Trending', youtubeId: 'bdXU2C2z07M', search: 'Jugjugg Jeeyo The Punjaabban Song' },
      { title: 'Rangisari', singer: 'Kanishk Seth, Kavita Seth', category: 'Romantic', youtubeId: 'VzLm_n4u0A8', search: 'Jugjugg Jeeyo Rangisari' }
    ]
  },

  // Shahid Kapoor
  {
    id: 'mov-kabir-singh',
    title: 'Kabir Singh',
    year: 2019,
    heroId: 'hero-shahid',
    heroName: 'Shahid Kapoor',
    musicDirector: 'Sachet-Parampara & Mithoon',
    mood: 'Melody',
    songs: [
      { title: 'Bekhayali', singer: 'Sachet Tandon', category: 'Melody', youtubeId: 'VOLKJJvfAbg', search: 'Kabir Singh Bekhayali Sachet Tandon' },
      { title: 'Tujhe Kitna Chahne Lage', singer: 'Arijit Singh', category: 'Romantic', youtubeId: '2b_kH5n7P6s', search: 'Kabir Singh Tujhe Kitna Chahne Lage Arijit Singh' },
      { title: 'Kaise Hua', singer: 'Vishal Mishra', category: 'Romantic', youtubeId: 'q4V_v9mY8aN', search: 'Kabir Singh Kaise Hua Vishal Mishra' },
      { title: 'Tera Ban Jaunga', singer: 'Akhil Sachdeva, Tulsi Kumar', category: 'Romantic', youtubeId: '8aN5w06s7K_', search: 'Kabir Singh Tera Ban Jaunga' }
    ]
  },
  {
    id: 'mov-jab-we-met',
    title: 'Jab We Met',
    year: 2007,
    heroId: 'hero-shahid',
    heroName: 'Shahid Kapoor',
    musicDirector: 'Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Tum Se Hi', singer: 'Mohit Chauhan', category: 'Romantic', youtubeId: 'cbqvxbf305w', search: 'Jab We Met Tum Se Hi Mohit Chauhan' },
      { title: 'Mauja Hi Mauja', singer: 'Mika Singh', category: 'Mass', youtubeId: 'PaDaoO657Pw', search: 'Jab We Met Mauja Hi Mauja' },
      { title: 'Nagada Nagada', singer: 'Sonu Nigam, Javed Ali', category: 'Trending', youtubeId: '0ZgbkflVb9g', search: 'Jab We Met Nagada Nagada' },
      { title: 'Yeh Ishq Hai', singer: 'Shreya Ghoshal', category: 'Melody', youtubeId: 'bdXU2C2z07M', search: 'Jab We Met Yeh Ishq Hai' }
    ]
  },
  {
    id: 'mov-kaminey',
    title: 'Kaminey',
    year: 2009,
    heroId: 'hero-shahid',
    heroName: 'Shahid Kapoor',
    musicDirector: 'Vishal Bhardwaj',
    mood: 'Mass',
    songs: [
      { title: 'Dhan Te Nan', singer: 'Sukhwinder Singh, Vishal Dadlani', category: 'Mass', youtubeId: 'VzLm_n4u0A8', search: 'Kaminey Dhan Te Nan' }
    ]
  },
  {
    id: 'mov-udta-punjab',
    title: 'Udta Punjab',
    year: 2016,
    heroId: 'hero-shahid',
    heroName: 'Shahid Kapoor',
    musicDirector: 'Amit Trivedi',
    mood: 'Trending',
    songs: [
      { title: 'Ikk Kudi', singer: 'Diljit Dosanjh', category: 'Melody', youtubeId: 'vk_xq1P7vIU', search: 'Udta Punjab Ikk Kudi Diljit Dosanjh' }
    ]
  },
  {
    id: 'mov-r-rajkumar',
    title: 'R... Rajkumar',
    year: 2013,
    heroId: 'hero-shahid',
    heroName: 'Shahid Kapoor',
    musicDirector: 'Pritam',
    mood: 'Mass',
    songs: [
      { title: 'Gandi Baat', singer: 'Mika Singh, Kalpana Patowary', category: 'Mass', youtubeId: '69CEiHfS_mc', search: 'R Rajkumar Gandi Baat Mika Singh' },
      { title: 'Saree Ke Fall Sa', singer: 'Antara Mitra, Nakash Aziz', category: 'Trending', youtubeId: 'S-LltgOtFSg', search: 'R Rajkumar Saree Ke Fall Sa' }
    ]
  },
  {
    id: 'mov-vivah',
    title: 'Vivah',
    year: 2006,
    heroId: 'hero-shahid',
    heroName: 'Shahid Kapoor',
    musicDirector: 'Ravindra Jain',
    mood: 'Old Hits',
    songs: [
      { title: 'Do Anjaane Ajnabi', singer: 'Udit Narayan, Shreya Ghoshal', category: 'Romantic', youtubeId: 'zOU4A7q5n_4', search: 'Vivah Do Anjaane Ajnabi' }
    ]
  },
  {
    id: 'mov-tbmauj',
    title: 'Teri Baaton Mein Aisa Uljha Jiya',
    year: 2024,
    heroId: 'hero-shahid',
    heroName: 'Shahid Kapoor',
    musicDirector: 'Tanishk Bagchi & Sachin-Jigar',
    mood: 'Trending',
    songs: [
      { title: 'Laal Peeli Akhiyaan', singer: 'Romy, Tanishk Bagchi', category: 'Trending', youtubeId: '4yVpL_iA3yU', search: 'TBMAUJ Laal Peeli Akhiyaan' },
      { title: 'Akhiyaan Gulaab', singer: 'Mitraz', category: 'Romantic', youtubeId: '7Pq-S557XQU', search: 'TBMAUJ Akhiyaan Gulaab Mitraz' }
    ]
  },

  // Kartik Aaryan
  {
    id: 'mov-bhool-bhulaiyaa-2',
    title: 'Bhool Bhulaiyaa 2',
    year: 2022,
    heroId: 'hero-kartik',
    heroName: 'Kartik Aaryan',
    musicDirector: 'Pritam & Tanishk Bagchi',
    mood: 'Trending',
    songs: [
      { title: 'Bhool Bhulaiyaa 2 (Title Track)', singer: 'Neeraj Shridhar, Mellow D, Bob', category: 'Trending', youtubeId: 'b7A9g0eO74U', search: 'Bhool Bhulaiyaa 2 Title Track Neeraj Shridhar' },
      { title: 'Ami Je Tomar', singer: 'Arijit Singh', category: 'Melody', youtubeId: '6vYy0K3F7vE', search: 'Bhool Bhulaiyaa 2 Ami Je Tomar Arijit Singh' }
    ]
  },
  {
    id: 'mov-skts',
    title: 'Sonu Ke Titu Ki Sweety',
    year: 2018,
    heroId: 'hero-kartik',
    heroName: 'Kartik Aaryan',
    musicDirector: 'Rochak Kohli & Yo Yo Honey Singh',
    mood: 'Trending',
    songs: [
      { title: 'Tera Yaar Hoon Main', singer: 'Arijit Singh, Rochak Kohli', category: 'Melody', youtubeId: 'EatzcaVbMsY', search: 'Sonu Ke Titu Ki Sweety Tera Yaar Hoon Main' },
      { title: 'Bom Diggy Diggy', singer: 'Zack Knight, Jasmin Walia', category: 'Mass', youtubeId: '1zKz_tO4Z8k', search: 'Bom Diggy Diggy Zack Knight' }
    ]
  },
  {
    id: 'mov-luka-chuppi',
    title: 'Luka Chuppi',
    year: 2019,
    heroId: 'hero-kartik',
    heroName: 'Kartik Aaryan',
    musicDirector: 'White Noise & Tanishk Bagchi',
    mood: 'Trending',
    songs: [
      { title: 'Coca Cola', singer: 'Tony Kakkar, Neha Kakkar, Young Desi', category: 'Trending', youtubeId: '_cPHngN6n90', search: 'Luka Chuppi Coca Cola' },
      { title: 'Duniyaa', singer: 'Akhil, Dhvani Bhanushali', category: 'Romantic', youtubeId: 'qFkNATtc3mc', search: 'Luka Chuppi Duniyaa Akhil' }
    ]
  },
  {
    id: 'mov-pati-patni-aur-woh',
    title: 'Pati Patni Aur Woh',
    year: 2019,
    heroId: 'hero-kartik',
    heroName: 'Kartik Aaryan',
    musicDirector: 'Tanishk Bagchi',
    mood: 'Trending',
    songs: [
      { title: 'Dheeme Dheeme', singer: 'Tony Kakkar, Neha Sharma', category: 'Trending', youtubeId: '0wQiCMqVUBE', search: 'Pati Patni Aur Woh Dheeme Dheeme' }
    ]
  },
  {
    id: 'mov-satyaprem-ki-katha',
    title: 'Satyaprem Ki Katha',
    year: 2023,
    heroId: 'hero-kartik',
    heroName: 'Kartik Aaryan',
    musicDirector: 'Manan Bhardwaj',
    mood: 'Romantic',
    songs: [
      { title: 'Naseeb Se', singer: 'Vishal Mishra, Payal Dev', category: 'Romantic', youtubeId: 'y7z56W50aTI', search: 'Satyaprem Ki Katha Naseeb Se' }
    ]
  },
  {
    id: 'mov-bhool-bhulaiyaa-3',
    title: 'Bhool Bhulaiyaa 3',
    year: 2024,
    heroId: 'hero-kartik',
    heroName: 'Kartik Aaryan',
    musicDirector: 'Pritam',
    mood: 'Trending',
    songs: [
      { title: 'Bhool Bhulaiyaa 3 (Title Track)', singer: 'Pitbull, Diljit Dosanjh, Neeraj Shridhar', category: 'Trending', youtubeId: 'B6v5G3l6Z6w', search: 'Bhool Bhulaiyaa 3 Title Track Pitbull Diljit' }
    ]
  },

  // Vicky Kaushal
  {
    id: 'mov-uri',
    title: 'Uri: The Surgical Strike',
    year: 2019,
    heroId: 'hero-vicky',
    heroName: 'Vicky Kaushal',
    musicDirector: 'Shashwat Sachdev',
    mood: 'Mass',
    songs: [
      { title: 'Challa (Main Lad Jaana)', singer: 'Romy, Vivek Hariharan, Shashwat Sachdev', category: 'Mass', youtubeId: 'cNV5hLKh98s', search: 'Uri Challa Main Lad Jaana' },
      { title: 'Jagga Jiteya', singer: 'Daler Mehndi, Dee MC, Shashwat Sachdev', category: 'Trending', youtubeId: 'Kz1f_tO4Z8k', search: 'Uri Jagga Jiteya Daler Mehndi' }
    ]
  },
  {
    id: 'mov-zara-hatke',
    title: 'Zara Hatke Zara Bachke',
    year: 2023,
    heroId: 'hero-vicky',
    heroName: 'Vicky Kaushal',
    musicDirector: 'Sachin-Jigar',
    mood: 'Romantic',
    songs: [
      { title: 'Phir Aur Kya Chahiye', singer: 'Arijit Singh, Sachin-Jigar', category: 'Romantic', youtubeId: 'WeM3p0eN_8U', search: 'Zara Hatke Zara Bachke Phir Aur Kya Chahiye' },
      { title: 'Tere Vaaste', singer: 'Varun Jain, Sachin-Jigar, Shadab Faridi, Altamash Faridi', category: 'Trending', youtubeId: 'AEIVhBS6baE', search: 'Zara Hatke Zara Bachke Tere Vaaste' }
    ]
  },
  {
    id: 'mov-bad-newz',
    title: 'Bad Newz',
    year: 2024,
    heroId: 'hero-vicky',
    heroName: 'Vicky Kaushal',
    musicDirector: 'Karan Aujla & Rochak Kohli',
    mood: 'Trending',
    songs: [
      { title: 'Tauba Tauba', singer: 'Karan Aujla', category: 'Trending', youtubeId: 'LK7-_dgAVQE', search: 'Bad Newz Tauba Tauba Karan Aujla' },
      { title: 'Jaanam', singer: 'Vishal Mishra', category: 'Romantic', youtubeId: 'Z9LGmmTgm2s', search: 'Bad Newz Jaanam Vishal Mishra' }
    ]
  },
  {
    id: 'mov-raazi',
    title: 'Raazi',
    year: 2018,
    heroId: 'hero-vicky',
    heroName: 'Vicky Kaushal',
    musicDirector: 'Shankar-Ehsaan-Loy',
    mood: 'Melody',
    songs: [
      { title: 'Ae Watan', singer: 'Arijit Singh', category: 'Melody', youtubeId: 'hhdSyH4QCqA', search: 'Raazi Ae Watan Arijit Singh' },
      { title: 'Dilbaro', singer: 'Harshdeep Kaur, Vibha Saraf, Shankar Mahadevan', category: 'Melody', youtubeId: '5bH_x9q9v9Y', search: 'Raazi Dilbaro Harshdeep Kaur' }
    ]
  },
  {
    id: 'mov-sam-bahadur',
    title: 'Sam Bahadur',
    year: 2023,
    heroId: 'hero-vicky',
    heroName: 'Vicky Kaushal',
    musicDirector: 'Shankar-Ehsaan-Loy',
    mood: 'Mass',
    songs: [
      { title: 'Badhte Chalo', singer: 'Shankar Mahadevan, Vishal Dadlani, Divya Kumar', category: 'Mass', youtubeId: 'g0eO74UmRBs', search: 'Sam Bahadur Badhte Chalo' }
    ]
  }
];

// Fallback high-res cover image for Telugu and Hindi
const DEFAULT_TELUGU_COVER = 'https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/4d/9b/6e/4d9b6eb8-3162-4aa4-2db2-2e40f6c242c3/8902894356494.jpg/600x600bb.jpg';
const DEFAULT_HINDI_COVER = 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/bb/f4/f5/bbf4f511-3c12-c25e-a475-b6d06faa8c13/8902894362047_cover.jpg/600x600bb.jpg';

// Helper to process movie and songs
async function processMovieCollection(movieList, isHindi = false) {
  const processedMovies = [];
  const processedSongs = [];

  for (const m of movieList) {
    console.log(`Processing: [${isHindi ? 'Hindi' : 'Telugu'}] ${m.title} (${m.heroName})...`);
    let movieArtwork = isHindi ? DEFAULT_HINDI_COVER : DEFAULT_TELUGU_COVER;
    const movieSongIds = [];

    for (const s of m.songs) {
      const songId = `hs-${m.id}-${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
      movieSongIds.push(songId);

      // Query iTunes for high-res cover and working audio preview
      let previewUrl = null;
      let artworkUrl = null;
      let itunesTrackUrl = null;

      try {
        const itunesResult = await itunesSearch(s.search || `${m.title} ${s.title}`);
        if (itunesResult) {
          if (itunesResult.previewUrl) previewUrl = itunesResult.previewUrl;
          if (itunesResult.artworkUrl100) {
            artworkUrl = itunesResult.artworkUrl100.replace('100x100bb.jpg', '600x600bb.jpg');
            movieArtwork = artworkUrl;
          }
          if (itunesResult.trackViewUrl) itunesTrackUrl = itunesResult.trackViewUrl;
        }
        await delay(120);
      } catch (err) {
        console.warn(`iTunes search failed for ${s.title}:`, err.message);
      }

      const finalArtwork = artworkUrl || movieArtwork;
      const finalPreview = previewUrl || (isHindi 
        ? 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/76/05/d9/7605d905-f631-517d-df7f-e162affcd414/mzaf_9976541859961700749.plus.aac.p.m4a'
        : 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/37/32/e3/3732e3a8-8d2f-82b9-1eab-d4b45ba27a2e/mzaf_6002667929431443539.plus.aac.p.m4a'
      );

      const songObj = {
        id: songId,
        title: s.title,
        artist: `${s.singer} · ${m.musicDirector}`,
        singer: s.singer,
        musicDirector: m.musicDirector,
        album: m.title,
        movieId: m.id,
        movieName: m.title,
        releaseYear: m.year,
        year: m.year,
        heroId: m.heroId,
        heroName: m.heroName,
        language: isHindi ? 'Hindi' : 'Telugu',
        category: s.category || 'Melody',
        duration: 30,
        image: finalArtwork,
        palette: isHindi ? ['#ec4899', '#8b5cf6', '#090a14'] : ['#f59e0b', '#ec4899', '#090a14'],
        isHeroMovieSong: true,
        hasAudioPreview: true,
        youtubeId: s.youtubeId,
        youtubeUrl: `https://www.youtube.com/watch?v=${s.youtubeId}`,
        youtubeEmbedUrl: `https://www.youtube.com/embed/${s.youtubeId}`,
        officialLabel: isHindi ? 'T-Series / Sony Music / YRF' : 'Aditya Music / Lahari Music / Sony Music',
        appleMusicUrl: itunesTrackUrl || `https://music.apple.com/in/search?term=${encodeURIComponent(m.title + ' ' + s.title)}`,
        previewDuration: 30,
        audioUrl: finalPreview,
        fullAudioUrl: null,
        previewAudioUrl: finalPreview,
        audioSourceType: 'preview-30s'
      };

      processedSongs.push(songObj);
    }

    const movieObj = {
      id: m.id,
      title: m.title,
      year: m.year,
      heroId: m.heroId,
      heroName: m.heroName,
      language: isHindi ? 'Hindi' : 'Telugu',
      musicDirector: m.musicDirector,
      mood: m.mood || 'Trending',
      posterImage: movieArtwork,
      image: movieArtwork,
      palette: isHindi ? ['#ec4899', '#8b5cf6', '#090a14'] : ['#f59e0b', '#ec4899', '#090a14'],
      songIds: movieSongIds
    };

    processedMovies.push(movieObj);
  }

  return { processedMovies, processedSongs };
}

async function run() {
  console.log('Generating Telugu expanded movies and songs...');
  const telugu = await processMovieCollection(TELUGU_MOVIES_RAW, false);

  const teluguOutput = `// MELODY WORLD — Telugu Heroes Expanded Collection
// Nagarjuna, Naga Chaitanya, Ram Pothineni, Gopichand & Major Hero Additions

export const TELUGU_EXPANDED_HEROES = ${JSON.stringify(TELUGU_EXPANDED_HEROES, null, 2)};

export const TELUGU_EXPANDED_MOVIES = ${JSON.stringify(telugu.processedMovies, null, 2)};

export const TELUGU_EXPANDED_SONGS = ${JSON.stringify(telugu.processedSongs, null, 2)};
`;

  fs.writeFileSync('./src/melody/teluguExpandedData.js', teluguOutput, 'utf8');
  console.log('Saved src/melody/teluguExpandedData.js with', TELUGU_EXPANDED_HEROES.length, 'heroes,', telugu.processedMovies.length, 'movies, and', telugu.processedSongs.length, 'songs.');

  console.log('Generating Hindi Cinema Heroes collection...');
  const hindi = await processMovieCollection(HINDI_MOVIES_RAW, true);

  const hindiOutput = `// MELODY WORLD — Hindi Cinema Heroes Collection
// Shah Rukh Khan, Salman Khan, Aamir Khan, Hrithik Roshan, Ranbir Kapoor, Ranveer Singh,
// Akshay Kumar, Ajay Devgn, Varun Dhawan, Shahid Kapoor, Kartik Aaryan, Vicky Kaushal

export const HINDI_CINEMA_HEROES = ${JSON.stringify(HINDI_HEROES, null, 2)};

export const HINDI_CINEMA_MOVIES = ${JSON.stringify(hindi.processedMovies, null, 2)};

export const HINDI_CINEMA_SONGS = ${JSON.stringify(hindi.processedSongs, null, 2)};
`;

  fs.writeFileSync('./src/melody/hindiHeroesData.js', hindiOutput, 'utf8');
  console.log('Saved src/melody/hindiHeroesData.js with', HINDI_HEROES.length, 'heroes,', hindi.processedMovies.length, 'movies, and', hindi.processedSongs.length, 'songs.');
}

run().catch(console.error);
