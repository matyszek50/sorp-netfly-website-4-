import type { Timestamp } from 'firebase/firestore';
import type { Lang } from '../types';

export interface MoonPhaseInfo {
  phase: number; // 0..1
  ageDays: number;
  illumination: number; // 0..100
  nameEn: string;
  namePl: string;
  svgPath: string;
}

export function getMoonPhase(date = new Date()): MoonPhaseInfo {
  const synodicMonth = 29.53058867;
  // Known New Moon reference: 2000-01-06 18:14 UTC
  const refMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const diffDays = (date.getTime() - refMs) / 86400000;
  const ageDays = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
  const phase = ageDays / synodicMonth;
  const illumination = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100);

  const names: { en: string; pl: string }[] = [
    { en: 'New Moon', pl: 'Nów' },
    { en: 'Waxing Crescent', pl: 'Przybywający sierp' },
    { en: 'First Quarter', pl: 'Pierwsza kwadra' },
    { en: 'Waxing Gibbous', pl: 'Przybywający garbaty' },
    { en: 'Full Moon', pl: 'Pełnia' },
    { en: 'Waning Gibbous', pl: 'Ubywający garbaty' },
    { en: 'Last Quarter', pl: 'Ostatnia kwadra' },
    { en: 'Waning Crescent', pl: 'Ubywający sierp' },
  ];
  const idx = Math.floor(((phase + 0.0625) % 1) * 8);
  const { en: nameEn, pl: namePl } = names[idx];

  // Clean SVG lit-hemisphere path on 100x100 viewBox (circle r=40 centered at 50,50)
  const rx = Math.abs(Math.cos(phase * 2 * Math.PI)) * 40;
  const waxing = phase < 0.5;
  const sweepOuter = waxing ? 1 : 0;
  const sweepInner = phase < 0.25 ? 0 : phase < 0.5 ? 1 : phase < 0.75 ? 0 : 1;
  const svgPath = `M 50 10 A 40 40 0 0 ${sweepOuter} 50 90 A ${rx.toFixed(2)} 40 0 0 ${sweepInner} 50 10 Z`;

  return {
    phase,
    ageDays: Number(ageDays.toFixed(1)),
    illumination,
    nameEn,
    namePl,
    svgPath,
  };
}

export interface WorldPhysics {
  id: string;
  nameEn: string;
  namePl: string;
  gravity: number; // ratio vs Earth (1.0)
  orbitalYears: number; // Earth years per local year
  distanceLightSec: number; // average distance from Earth/Sun scale
  accent: string;
}

export const WORLD_PHYSICS: WorldPhysics[] = [
  { id: 'mercury', nameEn: 'Mercury', namePl: 'Merkury', gravity: 0.378, orbitalYears: 0.2408, distanceLightSec: 460, accent: '#94a3b8' },
  { id: 'venus', nameEn: 'Venus', namePl: 'Wenus', gravity: 0.907, orbitalYears: 0.6152, distanceLightSec: 360, accent: '#f59e0b' },
  { id: 'moon', nameEn: 'Moon', namePl: 'Księżyc', gravity: 0.165, orbitalYears: 1.0, distanceLightSec: 1.28, accent: '#cbd5e1' },
  { id: 'mars', nameEn: 'Mars', namePl: 'Mars', gravity: 0.377, orbitalYears: 1.8808, distanceLightSec: 750, accent: '#ef4444' },
  { id: 'jupiter', nameEn: 'Jupiter', namePl: 'Jowisz', gravity: 2.528, orbitalYears: 11.862, distanceLightSec: 2600, accent: '#fb923c' },
  { id: 'saturn', nameEn: 'Saturn', namePl: 'Saturn', gravity: 1.065, orbitalYears: 29.457, distanceLightSec: 4770, accent: '#eab308' },
  { id: 'uranus', nameEn: 'Uranus', namePl: 'Uran', gravity: 0.886, orbitalYears: 84.02, distanceLightSec: 9580, accent: '#22d3ee' },
  { id: 'neptune', nameEn: 'Neptune', namePl: 'Neptun', gravity: 1.137, orbitalYears: 164.79, distanceLightSec: 14990, accent: '#3b82f6' },
  { id: 'pluto', nameEn: 'Pluto', namePl: 'Pluton', gravity: 0.063, orbitalYears: 247.94, distanceLightSec: 19700, accent: '#a8a29e' },
  { id: 'sun', nameEn: 'Sun', namePl: 'Słońce', gravity: 27.9, orbitalYears: 1.0, distanceLightSec: 499, accent: '#facc15' },
];

export const LIGHT_DESTINATIONS = [
  { id: 'moon', nameEn: 'Moon', namePl: 'Księżyc', km: 384400 },
  { id: 'sun', nameEn: 'Sun (1 AU)', namePl: 'Słońce (1 j.a.)', km: 149597870 },
  { id: 'mars-close', nameEn: 'Mars (Opposition)', namePl: 'Mars (Opozycja)', km: 78000000 },
  { id: 'jwst', nameEn: 'JWST at L2', namePl: 'Teleskop Webba (L2)', km: 1500000 },
  { id: 'jupiter', nameEn: 'Jupiter (Avg)', namePl: 'Jowisz (śr.)', km: 778500000 },
  { id: 'voyager1', nameEn: 'Voyager 1 Probe', namePl: 'Sonda Voyager 1', km: 24500000000 },
  { id: 'proxima', nameEn: 'Proxima Centauri', namePl: 'Proxima Centauri', km: 4.01e13 },
  { id: 'andromeda', nameEn: 'Andromeda Galaxy (M31)', namePl: 'Galaktyka Andromedy (M31)', km: 2.4e19 },
];

export function formatLightTime(km: number, lang: Lang): string {
  const cKmPerSec = 299792.458;
  const seconds = km / cKmPerSec;
  if (seconds < 60) return `${seconds.toFixed(2)} s`;
  if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    const rem = Math.round(seconds % 60);
    return `${mins} min ${rem} s`;
  }
  if (seconds < 86400) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    return lang === 'pl' ? `${hrs} godz. ${mins} min` : `${hrs} h ${mins} min`;
  }
  const years = seconds / (86400 * 365.25);
  if (years < 1000) {
    return lang === 'pl' ? `${years.toFixed(2)} lat` : `${years.toFixed(2)} years`;
  }
  return lang === 'pl'
    ? `${(years / 1e6).toFixed(2)} mln lat`
    : `${(years / 1e6).toFixed(2)}M years`;
}

export function formatTimestamp(ts: Timestamp | null | undefined, lang: Lang): string {
  if (!ts) return lang === 'pl' ? 'przed chwilą' : 'just now';
  try {
    const d = ts.toDate();
    return new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return '';
  }
}

export function compressImageFile(file: File, maxWidth = 720, quality = 0.68): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unsupported'));
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > 205000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.45);
        }
        if (dataUrl.length > 215000) {
          return reject(new Error('Image too large even after compression (max ~160KB).'));
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
