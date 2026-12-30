import { ORIGINAL_QUIZ_EN, ORIGINAL_QUIZ_PL } from './originalData';
import type { QuizDifficulty } from '../types';

export interface QuizQuestion {
  id: string;
  difficulty: Exclude<QuizDifficulty, 'all'>;
  en: { q: string; answer: string; choices: string[] };
  pl: { q: string; answer: string; choices: string[] };
}

const EXTRA_QUIZ: QuizQuestion[] = [
  {
    id: 'exp-q-1',
    difficulty: 'intermediate',
    en: {
      q: 'Around which orbital point does the James Webb Space Telescope operate?',
      answer: 'Sun–Earth L2',
      choices: ['Sun–Earth L2', 'Low Earth Orbit (400 km)', 'Lunar Polar Orbit', 'Geostationary Orbit'],
    },
    pl: {
      q: 'Wokół którego punktu orbitalnego pracuje Kosmiczny Teleskop Jamesa Webba?',
      answer: 'Punkt Lagrange’a L2 (Słońce–Ziemia)',
      choices: ['Punkt Lagrange’a L2 (Słońce–Ziemia)', 'Niska orbita okołoziemska (400 km)', 'Orbita polarna Księżyca', 'Orbita geostacjonarna'],
    },
  },
  {
    id: 'exp-q-2',
    difficulty: 'intermediate',
    en: {
      q: 'What is the name of the supermassive black hole at the center of the Milky Way?',
      answer: 'Sagittarius A*',
      choices: ['Sagittarius A*', 'Cygnus X-1', 'M87*', 'TON 618'],
    },
    pl: {
      q: 'Jak nazywa się supermasywna czarna dziura w centrum Drogi Mlecznej?',
      answer: 'Sagittarius A*',
      choices: ['Sagittarius A*', 'Cygnus X-1', 'M87*', 'TON 618'],
    },
  },
  {
    id: 'exp-q-3',
    difficulty: 'expert',
    en: {
      q: 'Which spacecraft became the first human-made probe to fly through the Sun’s corona?',
      answer: 'Parker Solar Probe',
      choices: ['Parker Solar Probe', 'Voyager 1', 'Ulysses', 'New Horizons'],
    },
    pl: {
      q: 'Która sonda jako pierwsza przeleciała bezpośrednio przez koronę Słońca?',
      answer: 'Parker Solar Probe',
      choices: ['Parker Solar Probe', 'Voyager 1', 'Ulysses', 'New Horizons'],
    },
  },
  {
    id: 'exp-q-4',
    difficulty: 'intermediate',
    en: {
      q: 'How many Earth-sized exoplanets orbit the ultracool dwarf star TRAPPIST-1?',
      answer: '7',
      choices: ['7', '3', '5', '12'],
    },
    pl: {
      q: 'Ile egzoplanet wielkości Ziemi krąży wokół chłodnego karła TRAPPIST-1?',
      answer: '7',
      choices: ['7', '3', '5', '12'],
    },
  },
  {
    id: 'exp-q-5',
    difficulty: 'expert',
    en: {
      q: 'Which observatory first detected gravitational waves from merging black holes in 2015?',
      answer: 'LIGO',
      choices: ['LIGO', 'ALMA', 'Event Horizon Telescope', 'Chandra'],
    },
    pl: {
      q: 'Które obserwatorium jako pierwsze wykryło fale grawitacyjne ze zderzenia czarnych dziur w 2015 roku?',
      answer: 'LIGO',
      choices: ['LIGO', 'ALMA', 'Teleskop Horyzontu Zdarzeń', 'Chandra'],
    },
  },
  {
    id: 'exp-q-6',
    difficulty: 'intermediate',
    en: {
      q: 'Which moon of Saturn shoots water-ice plumes from fractures near its south pole?',
      answer: 'Enceladus',
      choices: ['Enceladus', 'Mimas', 'Iapetus', 'Phoebe'],
    },
    pl: {
      q: 'Który księżyc Saturna wyrzuca gejzery pary wodnej ze szczelin przy biegunie południowym?',
      answer: 'Enceladus',
      choices: ['Enceladus', 'Mimas', 'Japet', 'Febe'],
    },
  },
  {
    id: 'exp-q-7',
    difficulty: 'expert',
    en: {
      q: 'What is the approximate temperature of the Cosmic Microwave Background today?',
      answer: '2.725 K',
      choices: ['2.725 K', '0 K', '27.3 K', '300 K'],
    },
    pl: {
      q: 'Jaka jest obecna temperatura mikrofalowego promieniowania tła (CMB)?',
      answer: '2,725 K',
      choices: ['2,725 K', '0 K', '27,3 K', '300 K'],
    },
  },
  {
    id: 'exp-q-8',
    difficulty: 'intermediate',
    en: {
      q: 'Which scale measures the darkness and light pollution of the night sky from Class 1 to Class 9?',
      answer: 'Bortle Scale',
      choices: ['Bortle Scale', 'Kardashev Scale', 'Torino Scale', 'Richter Scale'],
    },
    pl: {
      q: 'Która skala określa ciemność i zanieczyszczenie światłem nocnego nieba od klasy 1 do 9?',
      answer: 'Skala Bortle’a',
      choices: ['Skala Bortle’a', 'Skala Kardaszewa', 'Skala turyńska', 'Skala Richtera'],
    },
  },
  {
    id: 'exp-q-9',
    difficulty: 'expert',
    en: {
      q: 'Which mission successfully returned rock samples from asteroid Bennu in 2023?',
      answer: 'OSIRIS-REx',
      choices: ['OSIRIS-REx', 'Dawn', 'Rosetta', 'DART'],
    },
    pl: {
      q: 'Która misja dostarczyła na Ziemię próbki planetoidy Bennu w 2023 roku?',
      answer: 'OSIRIS-REx',
      choices: ['OSIRIS-REx', 'Dawn', 'Rosetta', 'DART'],
    },
  },
  {
    id: 'exp-q-10',
    difficulty: 'intermediate',
    en: {
      q: 'Which Exoplanet was the first confirmed around a Sun-like star (1995)?',
      answer: '51 Pegasi b',
      choices: ['51 Pegasi b', 'Proxima Centauri b', 'Kepler-186f', 'HD 189733 b'],
    },
    pl: {
      q: 'Która egzoplaneta była pierwszą potwierdzoną wokół gwiazdy podobnej do Słońca (1995)?',
      answer: '51 Pegasi b',
      choices: ['51 Pegasi b', 'Proxima Centauri b', 'Kepler-186f', 'HD 189733 b'],
    },
  },
  {
    id: 'exp-q-11',
    difficulty: 'expert',
    en: {
      q: 'Which ESA space telescope launched in 2023 to map dark matter and dark energy across billions of galaxies?',
      answer: 'Euclid',
      choices: ['Euclid', 'Gaia', 'Herschel', 'Planck'],
    },
    pl: {
      q: 'Który teleskop ESA wystrzelony w 2023 roku bada ciemną materię i ciemną energię?',
      answer: 'Euclid',
      choices: ['Euclid', 'Gaia', 'Herschel', 'Planck'],
    },
  },
  {
    id: 'exp-q-12',
    difficulty: 'intermediate',
    en: {
      q: 'What phenomenon bends light from distant background galaxies around a massive foreground cluster?',
      answer: 'Gravitational lensing',
      choices: ['Gravitational lensing', 'Parallax drift', 'Solar wind refraction', 'Atmospheric seeing'],
    },
    pl: {
      q: 'Jakie zjawisko zakrzywia światło odległych galaktyk wokół masywnej gromady na pierwszym planie?',
      answer: 'Soczewkowanie grawitacyjne',
      choices: ['Soczewkowanie grawitacyjne', 'Dryf paralaksy', 'Refrakcja wiatru słonecznego', 'Seeing atmosferyczny'],
    },
  },
  {
    id: 'exp-q-13',
    difficulty: 'beginner',
    en: {
      q: 'Which famous August meteor shower originates from Comet 109P/Swift-Tuttle?',
      answer: 'Perseids',
      choices: ['Perseids', 'Geminids', 'Leonids', 'Quadrantids'],
    },
    pl: {
      q: 'Który słynny sierpniowy rój meteorów pochodzi od komety 109P/Swift-Tuttle?',
      answer: 'Perseidy',
      choices: ['Perseidy', 'Geminidy', 'Leonidy', 'Kwadrantydy'],
    },
  },
  {
    id: 'exp-q-14',
    difficulty: 'expert',
    en: {
      q: 'What is the Roche limit in orbital mechanics?',
      answer: 'Distance inside which tidal forces tear a satellite apart',
      choices: [
        'Distance inside which tidal forces tear a satellite apart',
        'Maximum speed of a rocket in vacuum',
        'Radius of a black hole photon sphere',
        'Outer edge of the heliosphere',
      ],
    },
    pl: {
      q: 'Czym jest granica Roche’a w mechanice nieba?',
      answer: 'Odległością, poniżej której siły pływowe rozrywają satelitę',
      choices: [
        'Odległością, poniżej której siły pływowe rozrywają satelitę',
        'Maksymalną prędkością rakiety w próżni',
        'Promieniem sfery fotonowej czarnej dziury',
        'Zewnętrzną granicą heliosfery',
      ],
    },
  },
  {
    id: 'exp-q-15',
    difficulty: 'intermediate',
    en: {
      q: 'Which Indian mission made the first soft landing near the Moon’s south pole in August 2023?',
      answer: 'Chandrayaan-3',
      choices: ['Chandrayaan-3', 'SLIM', 'Luna 25', 'Chang’e 4'],
    },
    pl: {
      q: 'Która indyjska misja dokonała pierwszego miękkiego lądowania w pobliżu bieguna południowego Księżyca w 2023 roku?',
      answer: 'Chandrayaan-3',
      choices: ['Chandrayaan-3', 'SLIM', 'Łuna 25', 'Chang’e 4'],
    },
  },
  {
    id: 'exp-q-16',
    difficulty: 'expert',
    en: {
      q: 'What type of neutron star has the strongest known magnetic fields in the universe?',
      answer: 'Magnetar',
      choices: ['Magnetar', 'White dwarf', 'Quasar', 'Brown dwarf'],
    },
    pl: {
      q: 'Jaki typ gwiazdy neutronowej posiada najsilniejsze znane pole magnetyczne we Wszechświecie?',
      answer: 'Magnetar',
      choices: ['Magnetar', 'Biały karzeł', 'Kwazar', 'Brązowy karzeł'],
    },
  },
  {
    id: 'exp-q-17',
    difficulty: 'beginner',
    en: {
      q: 'What was the name of the tiny helicopter that flew 72 times on Mars alongside Perseverance?',
      answer: 'Ingenuity',
      choices: ['Ingenuity', 'Dragonfly', 'Sojourner', 'Philae'],
    },
    pl: {
      q: 'Jak nazywał się niewielki dron-helikopter, który wykonał 72 loty na Marsie wraz z łazikiem Perseverance?',
      answer: 'Ingenuity',
      choices: ['Ingenuity', 'Dragonfly', 'Sojourner', 'Philae'],
    },
  },
  {
    id: 'exp-q-18',
    difficulty: 'intermediate',
    en: {
      q: 'Which spacecraft is heading to Jupiter’s icy moon Europa to assess its subsurface ocean habitability?',
      answer: 'Europa Clipper',
      choices: ['Europa Clipper', 'Cassini', 'Juno', 'Lucy'],
    },
    pl: {
      q: 'Która sonda NASA leci zbadać podpowierzchniowy ocean lodowego księżyca Europa?',
      answer: 'Europa Clipper',
      choices: ['Europa Clipper', 'Cassini', 'Juno', 'Lucy'],
    },
  },
  {
    id: 'exp-q-19',
    difficulty: 'expert',
    en: {
      q: 'Which supermassive black hole was the first ever directly imaged by the Event Horizon Telescope in 2019?',
      answer: 'M87*',
      choices: ['M87*', 'Sagittarius A*', 'Cygnus X-1', 'Centaurus A'],
    },
    pl: {
      q: 'Która supermasywna czarna dziura została jako pierwsza bezpośrednio sfotografowana przez EHT w 2019 roku?',
      answer: 'M87*',
      choices: ['M87*', 'Sagittarius A*', 'Cygnus X-1', 'Centaurus A'],
    },
  },
  {
    id: 'exp-q-20',
    difficulty: 'beginner',
    en: {
      q: 'What is the nearest confirmed exoplanet to our Solar System?',
      answer: 'Proxima Centauri b',
      choices: ['Proxima Centauri b', 'Kepler-452b', 'TRAPPIST-1e', '51 Pegasi b'],
    },
    pl: {
      q: 'Która potwierdzona egzoplaneta znajduje się najbliżej Układu Słonecznego?',
      answer: 'Proxima Centauri b',
      choices: ['Proxima Centauri b', 'Kepler-452b', 'TRAPPIST-1e', '51 Pegasi b'],
    },
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  ...ORIGINAL_QUIZ_EN.map((enItem, idx) => {
    const plItem = ORIGINAL_QUIZ_PL[idx] ?? enItem;
    const difficulty: Exclude<QuizDifficulty, 'all'> =
      idx < 20 ? 'beginner' : idx < 38 ? 'intermediate' : 'expert';
    return {
      id: `orig-q-${idx}`,
      difficulty,
      en: { q: enItem.q, answer: enItem.choices[0], choices: [...enItem.choices] },
      pl: { q: plItem.q, answer: plItem.choices[0], choices: [...plItem.choices] },
    };
  }),
  ...EXTRA_QUIZ,
];
