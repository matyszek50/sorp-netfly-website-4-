import type { Timestamp } from 'firebase/firestore';

export type Lang = 'pl' | 'en';
export type TextSize = 's' | 'm' | 'l';
export type QuizCount = 5 | 10 | 15;
export type QuizDifficulty = 'all' | 'beginner' | 'intermediate' | 'expert';
export type UserRole = 'member' | 'researcher' | 'admin';

export type ObjectCategory =
  | 'Planet'
  | 'Exoplanet'
  | 'Dwarf planet'
  | 'Moon'
  | 'Star'
  | 'Black hole'
  | 'Neutron star'
  | 'Galaxy'
  | 'Nebula'
  | 'Star cluster'
  | 'Constellation'
  | 'Comet'
  | 'Asteroid'
  | 'Small body'
  | 'Spacecraft';

export const OBJECT_CATEGORIES: ObjectCategory[] = [
  'Planet',
  'Exoplanet',
  'Dwarf planet',
  'Moon',
  'Star',
  'Black hole',
  'Neutron star',
  'Galaxy',
  'Nebula',
  'Star cluster',
  'Constellation',
  'Comet',
  'Asteroid',
  'Small body',
  'Spacecraft',
];

export type PostCategory = 'mission' | 'discovery' | 'event' | 'community';

export type EquipmentType =
  | 'Naked Eye'
  | 'Binoculars'
  | 'Refractor'
  | 'Reflector / Dobsonian'
  | 'Astrophotography Rig'
  | 'Observatory Telescope';

export const EQUIPMENT_TYPES: EquipmentType[] = [
  'Naked Eye',
  'Binoculars',
  'Refractor',
  'Reflector / Dobsonian',
  'Astrophotography Rig',
  'Observatory Telescope',
];

export interface CelestialObject {
  id: string;
  name: string;
  namePl: string;
  category: ObjectCategory;
  description: string;
  descriptionPl: string;
  distance: string;
  diameter: string;
  constellation: string;
  discoveryYear: string;
  magnitude: string;
  temperature: string;
  funFact: string;
  funFactPl: string;
  status: 'published' | 'draft';
  source: 'curated' | 'firestore';
  createdBy?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface UserPublicProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  bio: string;
  role: UserRole;
  isPublic: boolean;
  quizzesPlayed: number;
  bestScore: number;
  totalCorrect: number;
  totalQuestions: number;
  watchlist: string[];
  observedIds: string[];
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface UserPreferences {
  lang: Lang;
  textSize: TextSize;
  reducedMotion: boolean;
  starryBg: boolean;
  quizCount: QuizCount;
}

export interface PostItem {
  id: string;
  title: string;
  description: string;
  category: PostCategory;
  imageData: string;
  pinned: boolean;
  likesCount: number;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  status: 'published' | 'archived';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  text: string;
  status: 'active' | 'removed';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ObservationLog {
  id: string;
  objectId: string;
  objectName: string;
  objectCategory: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  observedDate: string;
  location: string;
  equipment: EquipmentType;
  seeing: number;
  notes: string;
  visibility: 'public' | 'private';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface QuizScoreRecord {
  id: string;
  userId: string;
  displayName: string;
  photoURL: string;
  score: number;
  total: number;
  percentage: number;
  difficulty: QuizDifficulty;
  isPublic: boolean;
  createdAt?: Timestamp | null;
}

export interface ModerationReport {
  id: string;
  postId: string;
  commentId: string;
  commentText: string;
  commentAuthorName: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AdminAuditLog {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  detail: string;
  createdAt?: Timestamp | null;
}

export type ActiveTab =
  | 'home'
  | 'explore'
  | 'catalog'
  | 'posts'
  | 'glossary'
  | 'profile'
  | 'admin';
