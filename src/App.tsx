import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider, useApp } from './context/AppContext';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { Navbar } from './components/Navbar';
import { HomeView } from './views/HomeView';
import { ExploreView } from './views/ExploreView';
import { CatalogView } from './views/CatalogView';
import { PostsView } from './views/PostsView';
import { GlossaryView } from './views/GlossaryView';
import { ProfileView } from './views/ProfileView';
import { AdminView } from './views/AdminView';
import { SORP_LOGO_DATA_URI } from './data/assets';

function AppShell() {
  const { activeTab, prefs, toast, authReady } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#07090E] text-slate-100 relative">
      <StarfieldCanvas enabled={prefs.starryBg} reducedMotion={prefs.reducedMotion} />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {!authReady ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
              <div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-cyan-400 animate-spin" />
              <div className="text-xs font-mono uppercase tracking-widest">
                {prefs.lang === 'pl' ? 'Łączenie z bazą Firebase…' : 'Connecting to Firestore…'}
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'home' && <HomeView />}
              {activeTab === 'explore' && <ExploreView />}
              {activeTab === 'catalog' && <CatalogView />}
              {activeTab === 'posts' && <PostsView />}
              {activeTab === 'glossary' && <GlossaryView />}
              {activeTab === 'profile' && <ProfileView />}
              {activeTab === 'admin' && <AdminView />}
            </>
          )}
        </main>

        <footer className="border-t border-slate-800/80 bg-[#07090E]/90 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2.5">
              <img
                src={SORP_LOGO_DATA_URI}
                alt="SORP"
                className="w-6 h-6 rounded-full object-cover border border-slate-700"
              />
              <span className="font-mono uppercase tracking-wider text-slate-300">
                SORP — Space Observation &amp; Research Project
              </span>
            </div>
            <div className="font-mono text-[11px] text-slate-500">
              {prefs.lang === 'pl'
                ? 'Synchronizacja w czasie rzeczywistym · Firebase Cloud Firestore'
                : 'Real-Time Observatory Sync · Firebase Cloud Firestore'}
            </div>
          </div>
        </footer>
      </div>

      {/* Live Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg border text-xs font-medium shadow-xl max-w-sm ${
            toast.tone === 'success'
              ? 'bg-[#0D121D] border-emerald-500/50 text-emerald-200'
              : toast.tone === 'error'
              ? 'bg-[#0D121D] border-rose-500/50 text-rose-200'
              : 'bg-[#0D121D] border-cyan-500/50 text-cyan-200'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
