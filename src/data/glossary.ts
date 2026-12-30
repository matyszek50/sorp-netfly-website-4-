import { ORIGINAL_GLOSSARY_EN, ORIGINAL_GLOSSARY_PL } from './originalData';

export interface GlossaryEntry {
  id: string;
  termEn: string;
  defEn: string;
  termPl: string;
  defPl: string;
  domain: 'fundamentals' | 'deep-space' | 'observing' | 'missions';
}

const EXTRA_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'event-horizon',
    termEn: 'Event Horizon',
    defEn: 'The spherical boundary around a black hole beyond which escape velocity exceeds the speed of light and no information can return.',
    termPl: 'Horyzont zdarzeń',
    defPl: 'Sferyczna granica wokół czarnej dziury, poza którą prędkość ucieczki przekracza prędkość światła i żadna informacja nie może się wydostać.',
    domain: 'deep-space',
  },
  {
    id: 'lagrange-point',
    termEn: 'Lagrange Point (L1–L5)',
    defEn: 'Five positions in a two-body orbital configuration where gravitational forces and orbital motion balance; JWST orbits Sun-Earth L2.',
    termPl: 'Punkt Lagrange’a (L1–L5)',
    defPl: 'Pięć punktów równowagi grawitacyjnej w układzie dwóch ciał (np. Słońce–Ziemia); w punkcie L2 pracuje Teleskop Jamesa Webba.',
    domain: 'missions',
  },
  {
    id: 'gravitational-lensing',
    termEn: 'Gravitational Lensing',
    defEn: 'Bending and magnification of light from a distant galaxy by the curved spacetime of an intervening massive object.',
    termPl: 'Soczewkowanie grawitacyjne',
    defPl: 'Zakrzywienie i wzmocnienie światła odległego obiektu przez pole grawitacyjne masywnej galaktyki lub gromady leżącej na linii widzenia.',
    domain: 'deep-space',
  },
  {
    id: 'habitable-zone',
    termEn: 'Habitable Zone (Goldilocks Zone)',
    defEn: 'The orbital distance range around a star where planetary temperatures allow liquid water to exist on a rocky surface.',
    termPl: 'Ekosfera (strefa zamieszkiwalna)',
    defPl: 'Zakres odległości od gwiazdy, w którym na powierzchni skalistej planety może utrzymywać się woda w stanie ciekłym.',
    domain: 'deep-space',
  },
  {
    id: 'seeing',
    termEn: 'Astronomical Seeing',
    defEn: 'A measure of atmospheric turbulence blurring telescope images, typically rated 1 (poor) to 5 (razor-sharp) or in arcseconds.',
    termPl: 'Seeing astronomiczny',
    defPl: 'Miara stabilności atmosfery wpływającej na ostrość obrazu w teleskopie — od 1 (silne falowanie powietrza) do 5 (idealna stabilność).',
    domain: 'observing',
  },
  {
    id: 'bortle-scale',
    termEn: 'Bortle Dark-Sky Scale',
    defEn: 'A nine-level numeric scale (Class 1 pristine dark sky to Class 9 inner-city sky) quantifying night-sky light pollution.',
    termPl: 'Skala Bortle’a',
    defPl: 'Dziewięciostopniowa skala (od klasy 1 – idealnie ciemne niebo, do klasy 9 – centrum metropolii) określająca zanieczyszczenie światłem.',
    domain: 'observing',
  },
  {
    id: 'ra-dec',
    termEn: 'Right Ascension & Declination',
    defEn: 'Celestial coordinate system analogous to longitude and latitude on Earth used to pinpoint objects on the celestial sphere.',
    termPl: 'Rektascensja i deklinacja (RA / Dec)',
    defPl: 'Współrzędne równikowe (odpowiednik długości i szerokości geograficznej) służące do precyzyjnego wyznaczania położenia obiektów na sferze niebieskiej.',
    domain: 'observing',
  },
  {
    id: 'opposition',
    termEn: 'Opposition',
    defEn: 'Configuration when an outer planet lies directly opposite the Sun in Earth’s sky — typically the closest, brightest observing window.',
    termPl: 'Opozycja',
    defPl: 'Położenie planety zewnętrznej dokładnie naprzeciw Słońca na ziemskim niebie — najlepszy i najjaśniejszy moment do jej obserwacji.',
    domain: 'observing',
  },
  {
    id: 'kuiper-belt',
    termEn: 'Kuiper Belt',
    defEn: 'A vast circumstellar disc of icy bodies extending beyond Neptune’s orbit (30–50 AU), home to Pluto, Eris, Haumea, and Makemake.',
    termPl: 'Pas Kuipera',
    defPl: 'Rozległy dysk lodowych ciał za orbitą Neptuna (30–50 j.a.), w którym krążą m.in. Pluton, Eris, Haumea i Makemake.',
    domain: 'fundamentals',
  },
  {
    id: 'oort-cloud',
    termEn: 'Oort Cloud',
    defEn: 'A theoretical spherical shell of trillions of icy planetesimals surrounding the Solar System up to ~100,000 AU, source of long-period comets.',
    termPl: 'Obłok Oorta',
    defPl: 'Hipotetyczna sferyczna otoczka bilionów lodowych ciał otaczająca Układ Słoneczny nawet do 100 000 j.a., źródło komet długookresowych.',
    domain: 'fundamentals',
  },
  {
    id: 'cmb',
    termEn: 'Cosmic Microwave Background (CMB)',
    defEn: 'Faint 2.725 K thermal radiation filling the universe, released ~380,000 years after the Big Bang when atoms first formed.',
    termPl: 'Mikrofalowe promieniowanie tła (CMB)',
    defPl: 'Reliktowe promieniowanie termiczne o temperaturze 2,725 K wypełniające cały Wszechświat, wyemitowane ok. 380 tys. lat po Wielkim Wybuchu.',
    domain: 'deep-space',
  },
  {
    id: 'spectroscopy',
    termEn: 'Astronomical Spectroscopy',
    defEn: 'Splitting starlight into wavelengths to reveal chemical composition, temperature, magnetic fields, and radial velocity via Doppler shifts.',
    termPl: 'Spektroskopia astronomiczna',
    defPl: 'Rozszczepianie światła obiektów kosmicznych na widmo w celu zbadania ich składu chemicznego, temperatury i prędkości radialnej.',
    domain: 'observing',
  },
  {
    id: 'dark-energy',
    termEn: 'Dark Energy',
    defEn: 'Mysterious form of energy making up ~68% of the universe’s energy budget, driving the accelerating expansion of space.',
    termPl: 'Ciemna energia',
    defPl: 'Nieznana forma energii stanowiąca ok. 68% bilansu Wszechświata, odpowiedzialna za przyspieszającą ekspansję kosmosu.',
    domain: 'deep-space',
  },
  {
    id: 'magnetar',
    termEn: 'Magnetar',
    defEn: 'A rare class of neutron star possessing the strongest known magnetic fields in the universe — up to 10¹¹ Tesla.',
    termPl: 'Magnetar',
    defPl: 'Rzadki typ gwiazdy neutronowej o najsilniejszym znanym polu magnetycznym we Wszechświecie (do 10¹¹ tesli).',
    domain: 'deep-space',
  },
  {
    id: 'roche-limit',
    termEn: 'Roche Limit',
    defEn: 'Minimum orbital distance at which a body held together only by self-gravity can approach a planet before tidal forces tear it apart into rings.',
    termPl: 'Granica Roche’a',
    defPl: 'Minimalna odległość od planety, poniżej której siły pływowe rozrywają zbliżający się księżyc lub kometę, tworząc pierścienie.',
    domain: 'fundamentals',
  },
  {
    id: 'albedo',
    termEn: 'Albedo',
    defEn: 'Fraction of incoming sunlight reflected by a body’s surface, ranging from 0 (pitch black) to 1 (perfect reflector; Enceladus is ~0.99).',
    termPl: 'Albedo',
    defPl: 'Współczynnik odbicia światła słonecznego przez powierzchnię ciała niebieskiego w skali 0–1 (np. lodowy Enceladus ma albedo ok. 0,99).',
    domain: 'fundamentals',
  },
  {
    id: 'perihelion-aphelion',
    termEn: 'Perihelion & Aphelion',
    defEn: 'The closest (perihelion) and farthest (aphelion) points along an object’s elliptical orbit around the Sun.',
    termPl: 'Peryhelium i aphelium',
    defPl: 'Najbliższy (peryhelium) oraz najdalszy (aphelium) punkt na eliptycznej orbicie ciała krążącego wokół Słońca.',
    domain: 'fundamentals',
  },
  {
    id: 'delta-v',
    termEn: 'Delta-v (Δv)',
    defEn: 'Total change in velocity required for a spacecraft to perform orbital maneuvers such as launch, Hohmann transfer, or lunar landing.',
    termPl: 'Delta-v (Δv)',
    defPl: 'Całkowita zmiana prędkości potrzebna statkowi kosmicznemu do wykonania manewrów orbitalnych, np. wejścia na orbitę lub przelotu na Marsa.',
    domain: 'missions',
  },
  {
    id: 'transit-method',
    termEn: 'Transit Photometry',
    defEn: 'Exoplanet detection technique measuring the tiny periodic dip in a star’s brightness when an orbiting planet crosses in front of it.',
    termPl: 'Metoda tranzytów',
    defPl: 'Technika odkrywania egzoplanet poprzez pomiar minimalnych, okresowych spadków jasności gwiazdy podczas przejścia planety na tle jej tarczy.',
    domain: 'observing',
  },
  {
    id: 'kessler-syndrome',
    termEn: 'Kessler Syndrome',
    defEn: 'A cascading collision scenario in low Earth orbit where space debris impacts generate exponentially more fragments.',
    termPl: 'Syndrom Kesslera',
    defPl: 'Scenariusz reakcji łańcuchowej zderzeń śmieci kosmicznych na niskiej orbicie okołoziemskiej, mogący utrudnić przyszłe loty.',
    domain: 'missions',
  },
];

function inferDomain(term: string): GlossaryEntry['domain'] {
  const lower = term.toLowerCase();
  if (lower.includes('telescope') || lower.includes('magnitude') || lower.includes('eclipse')) return 'observing';
  if (lower.includes('satellite')) return 'missions';
  if (lower.includes('black hole') || lower.includes('galaxy') || lower.includes('nebula') || lower.includes('pulsar') || lower.includes('redshift') || lower.includes('supernova') || lower.includes('exoplanet')) {
    return 'deep-space';
  }
  return 'fundamentals';
}

export const GLOSSARY_ITEMS: GlossaryEntry[] = [
  ...ORIGINAL_GLOSSARY_EN.map((item, idx) => ({
    id: `orig-gl-${idx}`,
    termEn: item.term,
    defEn: item.def,
    termPl: ORIGINAL_GLOSSARY_PL[idx]?.term ?? item.term,
    defPl: ORIGINAL_GLOSSARY_PL[idx]?.def ?? item.def,
    domain: inferDomain(item.term),
  })),
  ...EXTRA_GLOSSARY,
];
