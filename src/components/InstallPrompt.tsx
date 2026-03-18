import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Only dismiss permanently if user explicitly closed it
    const dismissed = localStorage.getItem('install_prompt_dismissed');
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
    
    // Don't show if already installed
    if (isStandalone) return;
    
    // If previously dismissed, wait longer before showing again (show every 3 days)
    if (dismissed) {
      const dismissedAt = parseInt(dismissed, 10);
      const threeDays = 3 * 24 * 60 * 60 * 1000;
      if (Date.now() - dismissedAt < threeDays) return;
    }

    // Check if iOS
    const ua = navigator.userAgent;
    const isIOSDevice = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;

    if (isIOSDevice) {
      setIsIOS(true);
      // Show immediately on iOS (with small delay for page load)
      setTimeout(() => setShowPrompt(true), 800);
      return;
    }

    // For Android/desktop, listen for beforeinstallprompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Show prompt almost immediately
      setTimeout(() => setShowPrompt(true), 800);
    };

    window.addEventListener('beforeinstallprompt', handler);
    
    // Fallback: if no beforeinstallprompt fires after 3s, show iOS-style instructions
    const fallbackTimer = setTimeout(() => {
      if (!deferredPrompt) {
        setShowPrompt(true);
      }
    }, 3000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      clearTimeout(fallbackTimer);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Store timestamp instead of boolean so we can show again after 3 days
    localStorage.setItem('install_prompt_dismissed', Date.now().toString());
  };

  const isAndroid = /android/i.test(navigator.userAgent);

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed bottom-6 left-4 right-4 z-50 glass-strong rounded-2xl p-5 glow-primary"
        >
          <button onClick={handleDismiss} className="absolute top-3 right-3 p-1 rounded-lg hover:bg-secondary">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Smartphone className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 space-y-2">
              <h3 className="font-semibold text-foreground text-sm">Install Touch Engine</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {isIOS
                  ? 'Tap the Share button (↑) in Safari, then "Add to Home Screen" to install.'
                  : deferredPrompt
                    ? 'Add Touch Engine to your home screen for the full app experience with real device access.'
                    : isAndroid
                      ? 'Tap the menu (⋮) in Chrome, then "Add to Home Screen" to install.'
                      : 'Add Touch Engine to your home screen for the full app experience.'}
              </p>
              {!isIOS && deferredPrompt && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleInstall}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium mt-2"
                >
                  <Download className="w-4 h-4" />
                  Install App
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default InstallPrompt;
