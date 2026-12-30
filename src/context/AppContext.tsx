import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  onSnapshot,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
  increment,
} from 'firebase/firestore';
import {
  auth,
  db,
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import { CURATED_CATALOG } from '../data/catalog';
import type {
  ActiveTab,
  AdminAuditLog,
  CelestialObject,
  EquipmentType,
  ModerationReport,
  ObjectCategory,
  ObservationLog,
  PostCategory,
  PostComment,
  PostItem,
  QuizDifficulty,
  QuizScoreRecord,
  UserPreferences,
  UserPublicProfile,
  UserRole,
} from '../types';

const LOCAL_PREFS_KEY = 'sorp_ui_prefs_v2';

const DEFAULT_PREFS: UserPreferences = {
  lang: 'pl',
  textSize: 'm',
  reducedMotion: false,
  starryBg: true,
  quizCount: 10,
};

function loadLocalPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(LOCAL_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      lang: parsed.lang === 'en' ? 'en' : 'pl',
      textSize: ['s', 'm', 'l'].includes(parsed.textSize) ? parsed.textSize : 'm',
      reducedMotion: Boolean(parsed.reducedMotion),
      starryBg: parsed.starryBg !== false,
      quizCount: [5, 10, 15].includes(parsed.quizCount) ? parsed.quizCount : 10,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  // Navigation & UI
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  prefs: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  toast: ToastMessage | null;
  notify: (text: string, tone?: ToastMessage['tone']) => void;

  // Auth & Profile
  authReady: boolean;
  user: User | null;
  profile: UserPublicProfile | null;
  isAdmin: boolean;
  signingIn: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (patch: { displayName: string; bio: string; isPublic: boolean }) => Promise<void>;

  // Live Synchronized Datasets
  allObjects: CelestialObject[];
  cloudObjects: CelestialObject[];
  posts: PostItem[];
  observations: ObservationLog[];
  quizScores: QuizScoreRecord[];
  publicProfiles: UserPublicProfile[];
  reports: ModerationReport[];
  adminLogs: AdminAuditLog[];

  // Interactive Mutations
  toggleWatchlist: (objectId: string) => Promise<void>;
  toggleObserved: (objectId: string) => Promise<void>;
  createPost: (input: {
    title: string;
    description: string;
    category: PostCategory;
    imageData: string;
    pinned?: boolean;
  }) => Promise<void>;
  togglePinPost: (post: PostItem) => Promise<void>;
  deletePost: (postId: string, title?: string) => Promise<void>;
  togglePostLike: (postId: string, currentlyLiked: boolean) => Promise<void>;
  addComment: (postId: string, text: string) => Promise<void>;
  editComment: (postId: string, commentId: string, text: string) => Promise<void>;
  deleteComment: (postId: string, commentId: string) => Promise<void>;
  reportComment: (postId: string, comment: PostComment, reason: string) => Promise<void>;

  createObservation: (input: {
    objectId: string;
    objectName: string;
    objectCategory: string;
    observedDate: string;
    location: string;
    equipment: EquipmentType;
    seeing: number;
    notes: string;
    visibility: 'public' | 'private';
  }) => Promise<void>;
  deleteObservation: (obsId: string) => Promise<void>;

  recordQuizResult: (input: {
    score: number;
    total: number;
    difficulty: QuizDifficulty;
  }) => Promise<void>;

  // Admin Mutations
  saveCelestialObject: (input: {
    id?: string;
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
  }) => Promise<void>;
  deleteCelestialObject: (objectId: string, name: string) => Promise<void>;
  seedFeaturedCloudObjects: () => Promise<number>;
  resolveReport: (report: ModerationReport, decision: 'resolved' | 'dismissed', removeComment: boolean) => Promise<void>;
  updateUserRole: (target: UserPublicProfile, role: UserRole) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

function getTimeMs(ts: { toMillis?: () => number } | null | undefined): number {
  if (!ts || typeof ts.toMillis !== 'function') return Date.now();
  return ts.toMillis();
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [prefs, setPrefs] = useState<UserPreferences>(loadLocalPrefs);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserPublicProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [cloudObjects, setCloudObjects] = useState<CelestialObject[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [publicObservations, setPublicObservations] = useState<ObservationLog[]>([]);
  const [ownObservations, setOwnObservations] = useState<ObservationLog[]>([]);
  const [publicQuizScores, setPublicQuizScores] = useState<QuizScoreRecord[]>([]);
  const [ownQuizScores, setOwnQuizScores] = useState<QuizScoreRecord[]>([]);
  const [publicProfiles, setPublicProfiles] = useState<UserPublicProfile[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminAuditLog[]>([]);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3600);
  }, []);

  // Apply typography scaling & reduced motion classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('text-size-s', 'text-size-m', 'text-size-l');
    root.classList.add(`text-size-${prefs.textSize}`);
    root.classList.toggle('reduced-motion', prefs.reducedMotion);
    root.lang = prefs.lang;
    try {
      localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  // 1. Auth State & Cloud Profile Bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      try {
        const bootstrapped =
          firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL && firebaseUser.emailVerified === true;

        let inAdminsCollection = false;
        try {
          const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          inAdminsCollection = adminSnap.exists();
        } catch {
          inAdminsCollection = false;
        }
        const computedAdmin = bootstrapped || inAdminsCollection;
        setIsAdmin(computedAdmin);

        // Bootstrap public profile if absent
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          const cleanName = (firebaseUser.displayName || 'SORP Observer').trim().slice(0, 80);
          await setDoc(userRef, {
            uid: firebaseUser.uid,
            displayName: cleanName,
            photoURL: (firebaseUser.photoURL || '').slice(0, 2048),
            bio: '',
            role: computedAdmin ? 'admin' : 'member',
            isPublic: true,
            quizzesPlayed: 0,
            bestScore: 0,
            totalCorrect: 0,
            totalQuestions: 0,
            watchlist: [],
            observedIds: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        // Bootstrap / load private PII + preferences doc
        const privRef = doc(db, 'users', firebaseUser.uid, 'private', 'info');
        const privSnap = await getDoc(privRef);
        if (!privSnap.exists()) {
          const local = loadLocalPrefs();
          await setDoc(privRef, {
            uid: firebaseUser.uid,
            email: (firebaseUser.email || 'observer@sorp.local').slice(0, 254),
            lang: local.lang,
            textSize: local.textSize,
            reducedMotion: local.reducedMotion,
            starryBg: local.starryBg,
            quizCount: local.quizCount,
            updatedAt: serverTimestamp(),
          });
        } else {
          const pData = privSnap.data();
          setPrefs({
            lang: pData.lang === 'en' ? 'en' : 'pl',
            textSize: ['s', 'm', 'l'].includes(pData.textSize) ? pData.textSize : 'm',
            reducedMotion: Boolean(pData.reducedMotion),
            starryBg: pData.starryBg !== false,
            quizCount: [5, 10, 15].includes(pData.quizCount) ? pData.quizCount : 10,
          });
        }
      } catch (err) {
        console.error('Auth bootstrap error:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // 2. Real-Time User Profile Subscription
  useEffect(() => {
    if (!authReady || !user) return;
    const path = `users/${user.uid}`;
    const unsub = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserPublicProfile);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, path)
    );
    return unsub;
  }, [authReady, user]);

  // 3. Real-Time Cloud Celestial Objects
  useEffect(() => {
    if (!authReady) return;
    const path = 'celestialObjects';
    const q = isAdmin
      ? query(collection(db, path), limit(200))
      : query(collection(db, path), where('status', '==', 'published'), limit(200));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: CelestialObject[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CelestialObject, 'id' | 'source'>),
          source: 'firestore',
        }));
        items.sort((a, b) => getTimeMs(b.createdAt) - getTimeMs(a.createdAt));
        setCloudObjects(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path)
    );
    return unsub;
  }, [authReady, isAdmin]);

  // 4. Real-Time Posts Stream
  useEffect(() => {
    if (!authReady) return;
    const path = 'posts';
    const q = query(collection(db, path), where('status', '==', 'published'), limit(80));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: PostItem[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PostItem, 'id'>),
        }));
        list.sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return getTimeMs(b.createdAt) - getTimeMs(a.createdAt);
        });
        setPosts(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path)
    );
    return unsub;
  }, [authReady]);

  // 5. Real-Time Public Observations Stream
  useEffect(() => {
    if (!authReady) return;
    const path = 'observations';
    const q = query(collection(db, path), where('visibility', '==', 'public'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ObservationLog[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ObservationLog, 'id'>),
        }));
        setPublicObservations(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path)
    );
    return unsub;
  }, [authReady]);

  // 5b. Real-Time Own Observations Stream (includes private logs)
  useEffect(() => {
    if (!authReady || !user) {
      setOwnObservations([]);
      return;
    }
    const path = 'observations';
    const q = query(collection(db, path), where('authorId', '==', user.uid), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ObservationLog[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ObservationLog, 'id'>),
        }));
        setOwnObservations(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path)
    );
    return unsub;
  }, [authReady, user]);

  // 6. Real-Time Global Quiz Scores Stream
  useEffect(() => {
    if (!authReady) return;
    const path = 'quizScores';
    const q = query(collection(db, path), where('isPublic', '==', true), limit(150));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: QuizScoreRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<QuizScoreRecord, 'id'>),
        }));
        setPublicQuizScores(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path)
    );
    return unsub;
  }, [authReady]);

  // 6b. Real-Time Own Quiz Scores Stream
  useEffect(() => {
    if (!authReady || !user) {
      setOwnQuizScores([]);
      return;
    }
    const path = 'quizScores';
    const q = query(collection(db, path), where('userId', '==', user.uid), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: QuizScoreRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<QuizScoreRecord, 'id'>),
        }));
        setOwnQuizScores(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path)
    );
    return unsub;
  }, [authReady, user]);

  // 7. Public Observer Profiles (for Leaderboard & Admin Roster)
  useEffect(() => {
    if (!authReady) return;
    const path = 'users';
    const q = isAdmin
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('isPublic', '==', true), limit(60));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: UserPublicProfile[] = snap.docs.map((d) => d.data() as UserPublicProfile);
        setPublicProfiles(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path)
    );
    return unsub;
  }, [authReady, isAdmin]);

  // 8. Admin-Only Live Streams (Moderation Reports & Audit Logs)
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setReports([]);
      setAdminLogs([]);
      return;
    }
    const unsubReports = onSnapshot(
      query(collection(db, 'reports'), limit(100)),
      (snap) => {
        const list: ModerationReport[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ModerationReport, 'id'>),
        }));
        list.sort((a, b) => getTimeMs(b.createdAt) - getTimeMs(a.createdAt));
        setReports(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reports')
    );

    const unsubLogs = onSnapshot(
      query(collection(db, 'adminLogs'), limit(100)),
      (snap) => {
        const list: AdminAuditLog[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdminAuditLog, 'id'>),
        }));
        list.sort((a, b) => getTimeMs(b.createdAt) - getTimeMs(a.createdAt));
        setAdminLogs(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'adminLogs')
    );

    return () => {
      unsubReports();
      unsubLogs();
    };
  }, [authReady, isAdmin]);

  // Merged Datasets
  const allObjects = useMemo(() => {
    const publishedCloud = cloudObjects.filter((o) => o.status === 'published' || isAdmin);
    const cloudNames = new Set(publishedCloud.map((o) => o.name.toLowerCase()));
    const filteredCurated = CURATED_CATALOG.filter((o) => !cloudNames.has(o.name.toLowerCase()));
    return [...publishedCloud, ...filteredCurated];
  }, [cloudObjects, isAdmin]);

  const observations = useMemo(() => {
    const map = new Map<string, ObservationLog>();
    for (const o of publicObservations) map.set(o.id, o);
    for (const o of ownObservations) map.set(o.id, o);
    return Array.from(map.values()).sort((a, b) => getTimeMs(b.createdAt) - getTimeMs(a.createdAt));
  }, [publicObservations, ownObservations]);

  const quizScores = useMemo(() => {
    const map = new Map<string, QuizScoreRecord>();
    for (const s of publicQuizScores) map.set(s.id, s);
    for (const s of ownQuizScores) map.set(s.id, s);
    return Array.from(map.values()).sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      if (b.score !== a.score) return b.score - a.score;
      return getTimeMs(b.createdAt) - getTimeMs(a.createdAt);
    });
  }, [publicQuizScores, ownQuizScores]);

  // ─── Actions ───────────────────────────────────────────────────────────────

  const writeAdminLog = useCallback(
    async (action: string, detail: string) => {
      if (!user || !isAdmin) return;
      try {
        await addDoc(collection(db, 'adminLogs'), {
          actorId: user.uid,
          actorName: (profile?.displayName || user.displayName || 'Admin').slice(0, 80),
          action: action.slice(0, 80),
          detail: detail.slice(0, 400),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('Audit log error:', err);
      }
    },
    [user, isAdmin, profile]
  );

  const login = useCallback(async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      notify(prefs.lang === 'pl' ? 'Zalogowano pomyślnie przez Google.' : 'Signed in with Google.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed';
      if (!msg.includes('popup-closed-by-user')) {
        notify(msg, 'error');
      }
    } finally {
      setSigningIn(false);
    }
  }, [notify, prefs.lang]);

  const logout = useCallback(async () => {
    await signOutUser();
    setActiveTab('home');
    notify(prefs.lang === 'pl' ? 'Wylogowano z konta SORP.' : 'Signed out.', 'info');
  }, [notify, prefs.lang]);

  const updatePreferences = useCallback(
    async (patch: Partial<UserPreferences>) => {
      const next: UserPreferences = { ...prefs, ...patch };
      setPrefs(next);
      if (user) {
        const path = `users/${user.uid}/private/info`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'private', 'info'), {
            lang: next.lang,
            textSize: next.textSize,
            reducedMotion: next.reducedMotion,
            starryBg: next.starryBg,
            quizCount: next.quizCount,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [prefs, user]
  );

  const updateProfile = useCallback(
    async (patch: { displayName: string; bio: string; isPublic: boolean }) => {
      if (!user) return;
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: patch.displayName.trim().slice(0, 80) || 'SORP Observer',
          bio: patch.bio.trim().slice(0, 300),
          isPublic: patch.isPublic,
          updatedAt: serverTimestamp(),
        });
        notify(prefs.lang === 'pl' ? 'Zapisano profil w chmurze.' : 'Profile synced to cloud.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, notify, prefs.lang]
  );

  const toggleWatchlist = useCallback(
    async (objectId: string) => {
      if (!user || !profile) {
        notify(prefs.lang === 'pl' ? 'Zaloguj się, aby zapisywać obiekty na liście.' : 'Sign in to save to watchlist.', 'info');
        return;
      }
      const cleanId = objectId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
      const exists = profile.watchlist.includes(cleanId);
      const next = exists
        ? profile.watchlist.filter((id) => id !== cleanId)
        : [cleanId, ...profile.watchlist].slice(0, 100);
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          watchlist: next,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, profile, notify, prefs.lang]
  );

  const toggleObserved = useCallback(
    async (objectId: string) => {
      if (!user || !profile) {
        notify(prefs.lang === 'pl' ? 'Zaloguj się, aby oznaczać zaobserwowane obiekty.' : 'Sign in to track observed objects.', 'info');
        return;
      }
      const cleanId = objectId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
      const exists = profile.observedIds.includes(cleanId);
      const next = exists
        ? profile.observedIds.filter((id) => id !== cleanId)
        : [cleanId, ...profile.observedIds].slice(0, 200);
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          observedIds: next,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, profile, notify, prefs.lang]
  );

  const createPost = useCallback(
    async (input: {
      title: string;
      description: string;
      category: PostCategory;
      imageData: string;
      pinned?: boolean;
    }) => {
      if (!user) return;
      const path = 'posts';
      try {
        const finalCategory: PostCategory = isAdmin ? input.category : 'community';
        const finalPinned = isAdmin ? Boolean(input.pinned) : false;
        await addDoc(collection(db, path), {
          title: input.title.trim().slice(0, 160),
          description: input.description.trim().slice(0, 4000),
          category: finalCategory,
          imageData: (input.imageData || '').slice(0, 220000),
          pinned: finalPinned,
          likesCount: 0,
          authorId: user.uid,
          authorName: (profile?.displayName || user.displayName || 'SORP Observer').slice(0, 80),
          authorPhoto: (profile?.photoURL || user.photoURL || '').slice(0, 2048),
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        if (isAdmin) {
          await writeAdminLog('create_post', input.title.trim());
        }
        notify(prefs.lang === 'pl' ? 'Opublikowano nowy wpis na żywo.' : 'Dispatch published live.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, isAdmin, profile, writeAdminLog, notify, prefs.lang]
  );

  const togglePinPost = useCallback(
    async (post: PostItem) => {
      if (!isAdmin) return;
      const path = `posts/${post.id}`;
      try {
        await updateDoc(doc(db, 'posts', post.id), {
          pinned: !post.pinned,
          updatedAt: serverTimestamp(),
        });
        await writeAdminLog(post.pinned ? 'unpin_post' : 'pin_post', post.title);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [isAdmin, writeAdminLog]
  );

  const deletePost = useCallback(
    async (postId: string, title?: string) => {
      if (!user) return;
      const path = `posts/${postId}`;
      try {
        await deleteDoc(doc(db, 'posts', postId));
        if (isAdmin) {
          await writeAdminLog('delete_post', title || postId);
        }
        notify(prefs.lang === 'pl' ? 'Wpis został usunięty.' : 'Dispatch deleted.', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, isAdmin, writeAdminLog, notify, prefs.lang]
  );

  const togglePostLike = useCallback(
    async (postId: string, currentlyLiked: boolean) => {
      if (!user) {
        notify(prefs.lang === 'pl' ? 'Zaloguj się, aby polubić wpis.' : 'Sign in to like dispatches.', 'info');
        return;
      }
      const postRef = doc(db, 'posts', postId);
      const likeRef = doc(db, 'posts', postId, 'likes', user.uid);
      const batch = writeBatch(db);
      try {
        if (currentlyLiked) {
          batch.delete(likeRef);
          batch.update(postRef, { likesCount: increment(-1) });
        } else {
          batch.set(likeRef, {
            postId,
            userId: user.uid,
            createdAt: serverTimestamp(),
          });
          batch.update(postRef, { likesCount: increment(1) });
        }
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `posts/${postId}/likes/${user.uid}`);
      }
    },
    [user, notify, prefs.lang]
  );

  const addComment = useCallback(
    async (postId: string, text: string) => {
      if (!user) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      const path = `posts/${postId}/comments`;
      try {
        await addDoc(collection(db, 'posts', postId, 'comments'), {
          postId,
          authorId: user.uid,
          authorName: (profile?.displayName || user.displayName || 'SORP Observer').slice(0, 80),
          authorPhoto: (profile?.photoURL || user.photoURL || '').slice(0, 2048),
          text: trimmed.slice(0, 1200),
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, profile]
  );

  const editComment = useCallback(
    async (postId: string, commentId: string, text: string) => {
      if (!user) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      const path = `posts/${postId}/comments/${commentId}`;
      try {
        await updateDoc(doc(db, 'posts', postId, 'comments', commentId), {
          text: trimmed.slice(0, 1200),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const deleteComment = useCallback(
    async (postId: string, commentId: string) => {
      if (!user) return;
      const path = `posts/${postId}/comments/${commentId}`;
      try {
        await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const reportComment = useCallback(
    async (postId: string, comment: PostComment, reason: string) => {
      if (!user) {
        notify(prefs.lang === 'pl' ? 'Zaloguj się, aby zgłosić komentarz.' : 'Sign in to report comments.', 'info');
        return;
      }
      const path = 'reports';
      try {
        await addDoc(collection(db, path), {
          postId,
          commentId: comment.id,
          commentText: comment.text.slice(0, 1200),
          commentAuthorName: comment.authorName.slice(0, 80),
          reporterId: user.uid,
          reporterName: (profile?.displayName || user.displayName || 'SORP Observer').slice(0, 80),
          reason: (reason.trim() || 'Inappropriate content').slice(0, 400),
          status: 'open',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        notify(prefs.lang === 'pl' ? 'Zgłoszenie przekazano do moderacji.' : 'Report sent to moderation queue.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, profile, notify, prefs.lang]
  );

  const createObservation = useCallback(
    async (input: {
      objectId: string;
      objectName: string;
      objectCategory: string;
      observedDate: string;
      location: string;
      equipment: EquipmentType;
      seeing: number;
      notes: string;
      visibility: 'public' | 'private';
    }) => {
      if (!user) return;
      const path = 'observations';
      try {
        const cleanObjId = input.objectId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || 'custom-target';
        await addDoc(collection(db, path), {
          objectId: cleanObjId,
          objectName: input.objectName.trim().slice(0, 120),
          objectCategory: input.objectCategory.trim().slice(0, 60),
          authorId: user.uid,
          authorName: (profile?.displayName || user.displayName || 'SORP Observer').slice(0, 80),
          authorPhoto: (profile?.photoURL || user.photoURL || '').slice(0, 2048),
          observedDate: input.observedDate.slice(0, 32),
          location: input.location.trim().slice(0, 120),
          equipment: input.equipment,
          seeing: Math.max(1, Math.min(5, Math.round(input.seeing))),
          notes: input.notes.trim().slice(0, 1500),
          visibility: input.visibility,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        // Also automatically add to observedIds if not already marked
        if (profile && !profile.observedIds.includes(cleanObjId)) {
          await updateDoc(doc(db, 'users', user.uid), {
            observedIds: [cleanObjId, ...profile.observedIds].slice(0, 200),
            updatedAt: serverTimestamp(),
          });
        }
        notify(prefs.lang === 'pl' ? 'Obserwacja zapisana w dzienniku Firebase!' : 'Observation logged to Firestore!', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, profile, notify, prefs.lang]
  );

  const deleteObservation = useCallback(
    async (obsId: string) => {
      if (!user) return;
      const path = `observations/${obsId}`;
      try {
        await deleteDoc(doc(db, 'observations', obsId));
        notify(prefs.lang === 'pl' ? 'Usunięto wpis z dziennika obserwacji.' : 'Observation removed.', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, notify, prefs.lang]
  );

  const recordQuizResult = useCallback(
    async (input: { score: number; total: number; difficulty: QuizDifficulty }) => {
      if (!user || !profile) return;
      const percentage = Math.round((input.score / Math.max(1, input.total)) * 100);
      const scorePath = 'quizScores';
      try {
        await addDoc(collection(db, scorePath), {
          userId: user.uid,
          displayName: (profile.displayName || user.displayName || 'SORP Observer').slice(0, 80),
          photoURL: (profile.photoURL || user.photoURL || '').slice(0, 2048),
          score: input.score,
          total: input.total,
          percentage,
          difficulty: input.difficulty,
          isPublic: profile.isPublic,
          createdAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'users', user.uid), {
          quizzesPlayed: profile.quizzesPlayed + 1,
          bestScore: Math.max(profile.bestScore, percentage),
          totalCorrect: profile.totalCorrect + input.score,
          totalQuestions: profile.totalQuestions + input.total,
          updatedAt: serverTimestamp(),
        });
        notify(prefs.lang === 'pl' ? 'Wynik quizu zapisany w chmurze!' : 'Quiz score synced to leaderboard!', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, scorePath);
      }
    },
    [user, profile, notify, prefs.lang]
  );

  const saveCelestialObject = useCallback(
    async (input: {
      id?: string;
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
    }) => {
      if (!user || !isAdmin) return;
      const payload = {
        name: input.name.trim().slice(0, 120),
        namePl: (input.namePl.trim() || input.name.trim()).slice(0, 120),
        category: input.category,
        description: input.description.trim().slice(0, 1000),
        descriptionPl: (input.descriptionPl.trim() || input.description.trim()).slice(0, 1000),
        distance: input.distance.trim().slice(0, 80),
        diameter: input.diameter.trim().slice(0, 80),
        constellation: input.constellation.trim().slice(0, 80),
        discoveryYear: input.discoveryYear.trim().slice(0, 40),
        magnitude: input.magnitude.trim().slice(0, 40),
        temperature: input.temperature.trim().slice(0, 60),
        funFact: input.funFact.trim().slice(0, 500),
        funFactPl: input.funFactPl.trim().slice(0, 500),
        status: input.status,
      };
      try {
        if (input.id) {
          await updateDoc(doc(db, 'celestialObjects', input.id), {
            ...payload,
            updatedAt: serverTimestamp(),
          });
          await writeAdminLog('update_object', payload.name);
        } else {
          await addDoc(collection(db, 'celestialObjects'), {
            ...payload,
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await writeAdminLog('create_object', payload.name);
        }
        notify(prefs.lang === 'pl' ? 'Obiekt zapisany w bazie Firebase.' : 'Celestial object saved to Firestore.', 'success');
      } catch (err) {
        handleFirestoreError(err, input.id ? OperationType.UPDATE : OperationType.CREATE, 'celestialObjects');
      }
    },
    [user, isAdmin, writeAdminLog, notify, prefs.lang]
  );

  const deleteCelestialObject = useCallback(
    async (objectId: string, name: string) => {
      if (!isAdmin) return;
      const path = `celestialObjects/${objectId}`;
      try {
        await deleteDoc(doc(db, 'celestialObjects', objectId));
        await writeAdminLog('delete_object', name);
        notify(prefs.lang === 'pl' ? 'Usunięto obiekt z bazy Firebase.' : 'Deleted cloud catalog object.', 'info');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [isAdmin, writeAdminLog, notify, prefs.lang]
  );

  const seedFeaturedCloudObjects = useCallback(async (): Promise<number> => {
    if (!user || !isAdmin) return 0;
    const featuredIds = [
      'exo-proxima-centauri-b',
      'bh-sagittarius-a-star',
      'sc-parker-solar-probe',
      'dso-jades-gs-z14-0',
      'ns-crab-pulsar',
      'ast-apophis',
    ];
    const existingNames = new Set(cloudObjects.map((o) => o.name.toLowerCase()));
    const toSeed = CURATED_CATALOG.filter(
      (obj) => featuredIds.includes(obj.id) && !existingNames.has(obj.name.toLowerCase())
    );
    if (toSeed.length === 0) return 0;
    try {
      const batch = writeBatch(db);
      for (const obj of toSeed) {
        const ref = doc(db, 'celestialObjects', obj.id);
        batch.set(ref, {
          name: obj.name,
          namePl: obj.namePl,
          category: obj.category,
          description: obj.description,
          descriptionPl: obj.descriptionPl,
          distance: obj.distance,
          diameter: obj.diameter,
          constellation: obj.constellation,
          discoveryYear: obj.discoveryYear,
          magnitude: obj.magnitude,
          temperature: obj.temperature,
          funFact: obj.funFact,
          funFactPl: obj.funFactPl,
          status: 'published',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await writeAdminLog('seed_catalog', `Synced ${toSeed.length} featured objects to Firestore`);
      notify(
        prefs.lang === 'pl'
          ? `Dodano ${toSeed.length} obiektów flagowych do bazy Firebase.`
          : `Synced ${toSeed.length} featured objects to Firestore.`,
        'success'
      );
      return toSeed.length;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'celestialObjects');
    }
  }, [user, isAdmin, cloudObjects, writeAdminLog, notify, prefs.lang]);

  const resolveReport = useCallback(
    async (report: ModerationReport, decision: 'resolved' | 'dismissed', removeComment: boolean) => {
      if (!isAdmin) return;
      try {
        if (removeComment) {
          try {
            await deleteDoc(doc(db, 'posts', report.postId, 'comments', report.commentId));
          } catch {
            // Comment might already be deleted
          }
        }
        await updateDoc(doc(db, 'reports', report.id), {
          status: decision,
          updatedAt: serverTimestamp(),
        });
        await writeAdminLog(
          removeComment ? 'remove_reported_comment' : `report_${decision}`,
          `${report.commentAuthorName}: ${report.reason}`
        );
        notify(prefs.lang === 'pl' ? 'Zaktualizowano zgłoszenie.' : 'Moderation report updated.', 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `reports/${report.id}`);
      }
    },
    [isAdmin, writeAdminLog, notify, prefs.lang]
  );

  const updateUserRole = useCallback(
    async (target: UserPublicProfile, role: UserRole) => {
      if (!user || !isAdmin) return;
      try {
        await updateDoc(doc(db, 'users', target.uid), {
          role,
          updatedAt: serverTimestamp(),
        });
        const adminRef = doc(db, 'admins', target.uid);
        if (role === 'admin') {
          await setDoc(adminRef, {
            uid: target.uid,
            displayName: target.displayName.slice(0, 80),
            grantedBy: user.uid,
            createdAt: serverTimestamp(),
          });
        } else {
          try {
            await deleteDoc(adminRef);
          } catch {
            // May not exist
          }
        }
        await writeAdminLog('change_role', `${target.displayName} → ${role}`);
        notify(prefs.lang === 'pl' ? `Zmieniono rolę na ${role}.` : `Role updated to ${role}.`, 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${target.uid}`);
      }
    },
    [user, isAdmin, writeAdminLog, notify, prefs.lang]
  );

  const value: AppContextValue = {
    activeTab,
    setActiveTab,
    prefs,
    updatePreferences,
    toast,
    notify,
    authReady,
    user,
    profile,
    isAdmin,
    signingIn,
    login,
    logout,
    updateProfile,
    allObjects,
    cloudObjects,
    posts,
    observations,
    quizScores,
    publicProfiles,
    reports,
    adminLogs,
    toggleWatchlist,
    toggleObserved,
    createPost,
    togglePinPost,
    deletePost,
    togglePostLike,
    addComment,
    editComment,
    deleteComment,
    reportComment,
    createObservation,
    deleteObservation,
    recordQuizResult,
    saveCelestialObject,
    deleteCelestialObject,
    seedFeaturedCloudObjects,
    resolveReport,
    updateUserRole,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
