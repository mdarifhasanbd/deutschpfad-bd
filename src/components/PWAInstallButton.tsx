import { useState } from 'react';
import { Download, Smartphone, X, WifiOff, FolderArchive, Loader2 } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';
import { useOnlineStatus } from './useOnlineStatus';
import { apiUrl } from '../lib/api';

export function DownloadProjectZipButton({
  variant = 'secondary',
}: {
  variant?: 'secondary' | 'primary' | 'link';
}) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownloadZip = async () => {
    if (downloading) return;
    setDownloading(true);
    setError(null);
    try {
      const response = await fetch(apiUrl('/api/export-zip'));
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.error || 'ZIP download failed.');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'deutschpfad-bd-project.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'ZIP তৈরি করতে সমস্যা হয়েছে।');
    } finally {
      setDownloading(false);
    }
  };

  if (variant === 'link') {
    return (
      <button
        type="button"
        onClick={handleDownloadZip}
        disabled={downloading}
        className="hover:text-slate-900 cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
      >
        {downloading ? 'Preparing ZIP...' : 'Download ZIP'}
      </button>
    );
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleDownloadZip}
        disabled={downloading}
        className={`min-h-[44px] px-5 py-2.5 text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
          variant === 'primary'
            ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
            : 'bg-white text-slate-800 border border-slate-200 hover:bg-slate-50'
        }`}
      >
        {downloading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            Preparing ZIP...
          </>
        ) : (
          <>
            <FolderArchive className="w-4 h-4" aria-hidden="true" />
            Download Project ZIP
          </>
        )}
      </button>
      {error && <span className="text-xs text-red-700">{error}</span>}
    </div>
  );
}

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={install}
          className="min-h-[44px] px-5 py-2.5 bg-[#1D4ED8] text-white text-sm font-medium rounded-lg hover:bg-[#1E40AF] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Install Android App
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowGuideModal(true)}
          className="min-h-[44px] px-5 py-2.5 bg-white text-slate-800 border border-slate-200 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="w-4 h-4" aria-hidden="true" />
          {isIOS ? 'Install on iPhone' : 'Use as Android App / APK'}
        </button>
      )}

      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h3 id="install-guide-title" className="text-lg font-semibold text-slate-900">
                  {isIOS
                    ? 'iPhone / iPad-এ অ্যাপ ইনস্টল'
                    : 'Android ফোনে App / APK হিসেবে ব্যবহার'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  DeutschPfad BD এখন PWA এবং GitHub Actions APK বিল্ডের জন্য প্রস্তুত
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close guide"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                <p>
                  ১. Safari ব্রাউজারের নিচের <strong>Share</strong> বাটনে ট্যাপ করুন।
                </p>
                <p>
                  ২. নিচে স্ক্রল করে <strong>Add to Home Screen</strong> নির্বাচন করুন।
                </p>
                <p>
                  ৩. Add চাপলে এটি আপনার ফোনে আলাদা অ্যাপ হিসেবে সেভ হয়ে যাবে।
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1.5">
                  <p className="font-semibold text-slate-900">
                    পদ্ধতি ১: সরাসরি Android App ইনস্টল (সবচেয়ে সহজ)
                  </p>
                  <p>
                    ১. অ্যাপের Shared / Published লিংক ফোনের <strong>Google Chrome</strong>-এ খুলুন।
                  </p>
                  <p>
                    ২. Chrome-এর উপরের ডানে <strong>⋮</strong> মেনু থেকে{' '}
                    <strong>Install app / Add to Home screen</strong> চাপুন—সাথে সাথেই অ্যাপটি ইনস্টল হবে।
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2.5">
                  <p className="font-semibold text-slate-900">
                    পদ্ধতি ২: প্রজেক্ট ZIP নামিয়ে GitHub Actions দিয়ে .APK তৈরি
                  </p>
                  <p>
                    ১. নিচের বাটনে ক্লিক করে সম্পূর্ণ প্রজেক্টের <strong>.zip</strong> ফাইলটি ডাউনলোড করুন (এতে <code>.github/workflows/build-android-apk.yml</code> যুক্ত আছে)।
                  </p>
                  <p>
                    ২. ZIP আনজিপ করে <strong>GitHub Desktop</strong> বা <code>git push</code> দিয়ে আপনার GitHub রিপোজিটরিতে আপলোড করুন।
                  </p>
                  <p>
                    ৩. GitHub-এর <strong>Actions → Build Android APK</strong> রান শেষ হলে <strong>Artifacts</strong> থেকে <code>DeutschPfad-BD-A1-A2.apk</code> ডাউনলোড করুন।
                  </p>
                  <div className="pt-1">
                    <DownloadProjectZipButton variant="primary" />
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="min-h-[40px] px-5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-900 px-3.5 py-2 text-xs font-medium text-white shadow-lg border border-amber-700"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Offline Mode — Saved lessons & vocabulary are available</span>
    </div>
  );
}
