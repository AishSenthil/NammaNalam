import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, PlusSquare, MoreVertical, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Automatically hide when already running in standalone installed mode
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition-colors text-xs font-semibold shrink-0"
        title={isIOS ? 'Install on iPhone / iPad' : isAndroid ? 'Install on Android' : 'Install Mobile App (iOS & Android)'}
        aria-label={isInstallable ? 'Install App' : isIOS ? 'Install on iPhone / iPad' : isAndroid ? 'Install on Android' : 'Install Mobile App (iOS & Android)'}
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Install App</span>
      </button>

      {showGuide && createPortal(
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-sm">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">Install நம்ம நலம்</h3>
                  <p className="text-[11px] text-stone-500">Works offline on iOS & Android</p>
                </div>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-xl bg-stone-100 text-stone-600 hover:bg-stone-200 transition-colors"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* iOS Instructions */}
              {(!isAndroid || isIOS) && (
                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-bold text-stone-900">iPhone & iPad (Safari)</p>
                  <ol className="space-y-2 text-xs text-stone-700">
                    <li className="flex items-start space-x-2">
                      <Share className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                      <span>
                        Tap the <strong>Share</strong> icon in the Safari toolbar.
                      </span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <PlusSquare className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                      <span>
                        Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                      </span>
                    </li>
                  </ol>
                </div>
              )}

              {/* Android Instructions */}
              {(!isIOS || isAndroid) && (
                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-bold text-stone-900">Android (Chrome)</p>
                  <ol className="space-y-2 text-xs text-stone-700">
                    <li className="flex items-start space-x-2">
                      <MoreVertical className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                      <span>
                        Tap the browser menu <strong>(⋮)</strong> at the top right of Chrome.
                      </span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <Download className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                      <span>
                        Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                      </span>
                    </li>
                  </ol>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-2xl bg-stone-900 py-2.5 text-xs font-semibold text-white hover:bg-stone-800 transition-colors"
            >
              Got it
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
