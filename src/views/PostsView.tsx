import React, { useEffect, useState } from 'react';
import {
  Heart,
  MessageSquare,
  Pin,
  Trash2,
  Flag,
  Edit3,
  Check,
  X,
  ImagePlus,
  Send,
  Plus,
  LogIn,
} from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { useApp } from '../context/AppContext';
import { POST_CATEGORY_LABELS, t } from '../data/i18n';
import { compressImageFile, formatTimestamp } from '../utils/astronomy';
import type { PostCategory, PostComment, PostItem } from '../types';

function PostCard({ post }: { post: PostItem }) {
  const {
    prefs,
    user,
    isAdmin,
    togglePostLike,
    togglePinPost,
    deletePost,
    addComment,
    editComment,
    deleteComment,
    reportComment,
  } = useApp();
  const lang = prefs.lang;

  const [liked, setLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [reportingComment, setReportingComment] = useState<PostComment | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Real-time subscription to current user's like doc for this post
  useEffect(() => {
    if (!user) {
      setLiked(false);
      return;
    }
    const path = `posts/${post.id}/likes/${user.uid}`;
    const unsub = onSnapshot(
      doc(db, 'posts', post.id, 'likes', user.uid),
      (snap) => setLiked(snap.exists()),
      (err) => handleFirestoreError(err, OperationType.GET, path)
    );
    return unsub;
  }, [post.id, user]);

  // Lazy real-time subscription to comments only when panel is opened
  useEffect(() => {
    if (!commentsOpen) return;
    const path = `posts/${post.id}/comments`;
    const q = query(collection(db, path), where('status', '==', 'active'), limit(80));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: PostComment[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PostComment, 'id'>),
        }));
        list.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? Date.now();
          const tb = b.createdAt?.toMillis?.() ?? Date.now();
          return ta - tb;
        });
        setComments(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, path)
    );
    return unsub;
  }, [commentsOpen, post.id]);

  const handleLike = async () => {
    if (likeBusy) return;
    setLikeBusy(true);
    try {
      await togglePostLike(post.id, liked);
    } finally {
      setLikeBusy(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const txt = newComment;
    setNewComment('');
    await addComment(post.id, txt);
  };

  const handleSaveEdit = async (commentId: string) => {
    if (!editingText.trim()) return;
    await editComment(post.id, commentId, editingText);
    setEditingId(null);
    setEditingText('');
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingComment || !reportReason.trim()) return;
    await reportComment(post.id, reportingComment, reportReason);
    setReportingComment(null);
    setReportReason('');
  };

  const canDeletePost = user && (post.authorId === user.uid || isAdmin);

  return (
    <article className="bg-[#0D121D] border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 space-y-4">
        {/* Top Metadata Line (Zero-Pill) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-wider">
            {post.pinned && (
              <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                <Pin className="w-3 h-3" />
                {t(lang, 'pinned')}
              </span>
            )}
            {post.pinned && <span className="text-slate-600">·</span>}
            <span className="text-cyan-400">
              {POST_CATEGORY_LABELS[post.category]?.[lang] || post.category}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400">{formatTimestamp(post.createdAt, lang)}</span>
          </div>

          <div className="flex items-center gap-1.5">
            {isAdmin && (
              <button
                type="button"
                onClick={() => togglePinPost(post)}
                title={post.pinned ? 'Unpin' : 'Pin'}
                className={`p-1.5 rounded border text-xs transition-colors cursor-pointer ${
                  post.pinned
                    ? 'border-amber-500/50 text-amber-300 bg-amber-500/10'
                    : 'border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Pin className="w-3.5 h-3.5" />
              </button>
            )}
            {canDeletePost && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                title="Delete post"
                className="p-1.5 rounded border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            {canDeletePost && confirmDelete && (
              <div className="flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => deletePost(post.id, post.title)}
                  className="px-2 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer"
                >
                  {lang === 'pl' ? 'Usuń' : 'Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2 py-1 rounded border border-slate-700 text-slate-300 cursor-pointer"
                >
                  {lang === 'pl' ? 'Anuluj' : 'Cancel'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Title & Body */}
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white leading-snug">{post.title}</h3>
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
            {post.description}
          </p>
        </div>

        {post.imageData && (
          <div className="rounded-lg overflow-hidden border border-slate-800 bg-[#07090E]">
            <img
              src={post.imageData}
              alt={post.title}
              className="w-full max-h-[420px] object-contain mx-auto"
            />
          </div>
        )}

        {/* Author + Interactive Footer */}
        <div className="pt-3 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            {post.authorPhoto ? (
              <img
                src={post.authorPhoto}
                alt=""
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover border border-slate-700"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center font-mono text-[11px] text-cyan-300">
                {post.authorName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <span className="font-medium">{post.authorName}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={likeBusy}
              onClick={handleLike}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-mono transition-colors cursor-pointer ${
                liked
                  ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                  : 'bg-[#07090E] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-rose-400 text-rose-400' : ''}`} />
              <span>{post.likesCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setCommentsOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                commentsOpen
                  ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                  : 'bg-[#07090E] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {t(lang, 'comments')}
              {commentsOpen ? ` (${comments.length})` : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Real-Time Comments Stream */}
      {commentsOpen && (
        <div className="border-t border-slate-800 bg-[#090D16] p-5 space-y-4">
          {comments.length === 0 ? (
            <div className="text-xs text-slate-500 font-mono">
              {lang === 'pl' ? 'Brak komentarzy. Rozpocznij dyskusję!' : 'No comments yet. Start the discussion!'}
            </div>
          ) : (
            <div className="space-y-3">
              {comments.map((c) => {
                const isOwn = user?.uid === c.authorId;
                return (
                  <div
                    key={c.id}
                    className="bg-[#0D121D] border border-slate-800/90 rounded-lg p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        {c.authorPhoto ? (
                          <img
                            src={c.authorPhoto}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-full object-cover"
                          />
                        ) : null}
                        <span className="font-semibold text-slate-200">{c.authorName}</span>
                        <span className="text-slate-600">·</span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {formatTimestamp(c.createdAt, lang)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        {isOwn && editingId !== c.id && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(c.id);
                              setEditingText(c.text);
                            }}
                            className="p-1 text-slate-500 hover:text-cyan-300 cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {(isOwn || isAdmin) && (
                          <button
                            type="button"
                            onClick={() => deleteComment(post.id, c.id)}
                            className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {user && !isOwn && (
                          <button
                            type="button"
                            onClick={() => setReportingComment(c)}
                            className="p-1 text-slate-500 hover:text-amber-400 cursor-pointer"
                            title={t(lang, 'report')}
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {editingId === c.id ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editingText}
                          maxLength={1200}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="flex-1 px-3 py-1.5 rounded bg-[#07090E] border border-slate-700 text-sm text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(c.id)}
                          className="p-2 rounded bg-cyan-500 text-slate-950 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-2 rounded border border-slate-700 text-slate-300 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {c.text}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Inline Report Box */}
          {reportingComment && (
            <form
              onSubmit={handleSubmitReport}
              className="bg-amber-500/5 border border-amber-500/30 rounded-lg p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs font-mono text-amber-300">
                <span>
                  {lang === 'pl' ? 'Zgłoś komentarz autora:' : 'Report comment by'}{' '}
                  {reportingComment.authorName}
                </span>
                <button
                  type="button"
                  onClick={() => setReportingComment(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={400}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder={lang === 'pl' ? 'Powód zgłoszenia…' : 'Reason for report…'}
                  className="flex-1 px-3 py-1.5 rounded bg-[#07090E] border border-slate-700 text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-amber-500 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  {t(lang, 'report')}
                </button>
              </div>
            </form>
          )}

          {/* Add Comment Form */}
          {user ? (
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                maxLength={1200}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={t(lang, 'addComment')}
                className="flex-1 px-3.5 py-2 rounded-md bg-[#07090E] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {t(lang, 'send')}
              </button>
            </form>
          ) : (
            <div className="text-xs text-slate-400">
              {lang === 'pl'
                ? 'Zaloguj się przez Google, aby komentować.'
                : 'Sign in with Google to join the discussion.'}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function PostsView() {
  const { prefs, user, isAdmin, login, posts, createPost, notify } = useApp();
  const lang = prefs.lang;

  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<PostCategory>('community');
  const [pinned, setPinned] = useState(false);
  const [imageData, setImageData] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filterCat, setFilterCat] = useState<'all' | PostCategory>('all');

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setImageData(compressed);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image error', 'error');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2 || description.trim().length < 4) return;
    setSubmitting(true);
    try {
      await createPost({
        title,
        description,
        category: isAdmin ? category : 'community',
        imageData,
        pinned: isAdmin ? pinned : false,
      });
      setTitle('');
      setDescription('');
      setImageData('');
      setPinned(false);
      setComposerOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const visiblePosts =
    filterCat === 'all' ? posts : posts.filter((p) => p.category === filterCat);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-cyan-400">
            REAL-TIME RESEARCH FEED · {posts.length} DISPATCHES
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            {t(lang, 'postsTitle')}
          </h1>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => setComposerOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t(lang, 'newPost')}
          </button>
        ) : (
          <button
            type="button"
            onClick={login}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-cyan-500/40 bg-cyan-500/10 text-cyan-200 font-semibold text-xs hover:bg-cyan-500/20 transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            {t(lang, 'signIn')}
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {(['all', 'mission', 'discovery', 'event', 'community'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
              filterCat === cat
                ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                : 'bg-[#0D121D] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {cat === 'all'
              ? t(lang, 'allCategories')
              : POST_CATEGORY_LABELS[cat][lang]}
          </button>
        ))}
      </div>

      {/* Post Composer */}
      {composerOpen && user && (
        <form
          onSubmit={handleCreate}
          className="bg-[#0D121D] border border-cyan-500/40 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">{t(lang, 'newPost')}</h2>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <input
            type="text"
            required
            minLength={2}
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={lang === 'pl' ? 'Tytuł raportu lub wpisu…' : 'Dispatch headline…'}
            className="w-full px-3.5 py-2.5 rounded-md bg-[#07090E] border border-slate-700 text-sm text-white placeholder-slate-500"
          />

          <textarea
            required
            minLength={4}
            maxLength={4000}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              lang === 'pl'
                ? 'Opisz obserwację, misję lub odkrycie…'
                : 'Share observation findings, mission news, or astronomical notes…'
            }
            className="w-full px-3.5 py-2.5 rounded-md bg-[#07090E] border border-slate-700 text-sm text-white placeholder-slate-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {isAdmin && (
                <>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PostCategory)}
                    className="px-3 py-1.5 rounded-md bg-[#07090E] border border-slate-700 text-xs text-white"
                  >
                    {(['mission', 'discovery', 'event', 'community'] as PostCategory[]).map(
                      (c) => (
                        <option key={c} value={c}>
                          {POST_CATEGORY_LABELS[c][lang]}
                        </option>
                      )
                    )}
                  </select>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pinned}
                      onChange={(e) => setPinned(e.target.checked)}
                      className="accent-cyan-500"
                    />
                    {t(lang, 'pinned')}
                  </label>
                </>
              )}

              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 bg-[#07090E] text-xs text-slate-300 hover:border-cyan-500/50 cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5 text-cyan-400" />
                {lang === 'pl' ? 'Dodaj zdjęcie' : 'Attach image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {imageData && (
                <button
                  type="button"
                  onClick={() => setImageData('')}
                  className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  {lang === 'pl' ? 'Usuń zdjęcie' : 'Remove image'}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-md bg-cyan-500 text-slate-950 font-semibold text-xs hover:bg-cyan-400 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? '…' : t(lang, 'publishPost')}
            </button>
          </div>

          {imageData && (
            <img
              src={imageData}
              alt="Preview"
              className="max-h-48 rounded-lg border border-slate-800 object-contain"
            />
          )}
        </form>
      )}

      {/* Feed */}
      {visiblePosts.length === 0 ? (
        <div className="bg-[#0D121D] border border-slate-800 rounded-xl p-12 text-center space-y-2">
          <div className="text-base font-semibold text-white">
            {lang === 'pl' ? 'Brak wpisów w tej kategorii' : 'No dispatches published yet'}
          </div>
          <p className="text-sm text-slate-400">
            {lang === 'pl'
              ? 'Opublikuj pierwszy wpis — zsynchronizuje się na żywo dla wszystkich użytkowników SORP.'
              : 'Publish the first dispatch — it syncs live across all connected observers.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visiblePosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
