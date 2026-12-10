import React, { useRef, useState } from 'react';
import { Database, LogIn, LogOut, Upload, User as UserIcon } from 'lucide-react';
import { useFirebase } from '@/contexts/FirebaseContext';
import { seedMetroReferenceData } from '@/services/firestoreService';
import { uploadMetroAsset } from '@/services/storageService';

const AuthBar: React.FC = () => {
  const { user, authReady, isAdmin, authBusy, authError, signInWithGoogle, logout } =
    useFirebase();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSeedMetroData = async () => {
    setSyncing(true);
    setStatusMsg(null);
    try {
      const counts = await seedMetroReferenceData();
      setStatusMsg(
        `Synced ${counts.stations} stations, ${counts.schedules} schedules & ${counts.fares} fare slabs`
      );
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const handleUploadAsset = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSyncing(true);
    setStatusMsg(null);
    try {
      await uploadMetroAsset(file);
      setStatusMsg('Uploaded map asset to Firebase Storage');
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err) {
      setStatusMsg(
        err instanceof Error
          ? err.message
          : 'Storage upload failed (enable Storage in Firebase Console)'
      );
    } finally {
      setSyncing(false);
      e.target.value = '';
    }
  };

  return (
    <div className="fixed top-4 left-4 z-50 flex flex-col items-start gap-1.5 max-w-[calc(100vw-5.5rem)]">
      <div className="inline-flex flex-wrap items-center gap-2 rounded-xl bg-white/85 dark:bg-gray-800/85 backdrop-blur-sm border border-gray-200 dark:border-gray-700 px-3 py-1.5 shadow-sm">
        {!authReady ? (
          <span className="text-xs text-gray-500 dark:text-gray-400">Connecting...</span>
        ) : user ? (
          <>
            <div className="flex items-center gap-2">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Commuter avatar'}
                  className="w-6 h-6 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <UserIcon className="w-3.5 h-3.5" />
                </div>
              )}
              <span className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate max-w-[140px]">
                {user.displayName || user.email}
              </span>
            </div>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={handleSeedMetroData}
                  disabled={syncing}
                  title="Sync metro stations, schedules, and fares to Cloud Firestore"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-[11px] font-medium hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Database className="w-3 h-3" />
                  Sync DB
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={syncing}
                  title="Upload network map asset to Firebase Storage"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3 h-3" />
                  Asset
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadAsset}
                  className="hidden"
                />
              </>
            )}

            <button
              type="button"
              onClick={logout}
              disabled={authBusy}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={authBusy}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogIn className="w-3.5 h-3.5" />
            {authBusy ? 'Signing in...' : 'Sign in with Google'}
          </button>
        )}
      </div>

      {(authError || statusMsg) && (
        <div className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-gray-800/95 border border-gray-200 dark:border-gray-700 text-[11px] text-gray-700 dark:text-gray-200 shadow-sm">
          {authError || statusMsg}
        </div>
      )}
    </div>
  );
};

export default AuthBar;
