import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Camera, Mic, MapPin, Bell, Check, X } from 'lucide-react';

interface Permission {
  name: string;
  icon: React.ReactNode;
  description: string;
  request: () => Promise<boolean>;
}

const PermissionsRequest = () => {
  const [show, setShow] = useState(false);
  const [permissions, setPermissions] = useState<(Permission & { granted: boolean | null })[]>([]);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    const alreadyRequested = localStorage.getItem('permissions_requested');
    if (alreadyRequested) return;

    // Small delay to let app load
    const timer = setTimeout(() => setShow(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!show) return;

    const perms: (Permission & { granted: boolean | null })[] = [
      {
        name: 'Notifications',
        icon: <Bell className="w-4 h-4" />,
        description: 'Smart alerts & suggestions',
        granted: null,
        request: async () => {
          if (!('Notification' in window)) return false;
          const result = await Notification.requestPermission();
          return result === 'granted';
        },
      },
      {
        name: 'Camera',
        icon: <Camera className="w-4 h-4" />,
        description: 'Photo search & scanning',
        granted: null,
        request: async () => {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            stream.getTracks().forEach(t => t.stop());
            return true;
          } catch { return false; }
        },
      },
      {
        name: 'Microphone',
        icon: <Mic className="w-4 h-4" />,
        description: 'Voice search',
        granted: null,
        request: async () => {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(t => t.stop());
            return true;
          } catch { return false; }
        },
      },
      {
        name: 'Location',
        icon: <MapPin className="w-4 h-4" />,
        description: 'Local results & navigation',
        granted: null,
        request: async () => {
          return new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(
              () => resolve(true),
              () => resolve(false),
              { timeout: 5000 }
            );
          });
        },
      },
    ];

    setPermissions(perms);
  }, [show]);

  const handleRequestAll = async () => {
    setRequesting(true);
    const updated = [...permissions];
    
    for (let i = 0; i < updated.length; i++) {
      try {
        const granted = await updated[i].request();
        updated[i] = { ...updated[i], granted };
        setPermissions([...updated]);
      } catch {
        updated[i] = { ...updated[i], granted: false };
        setPermissions([...updated]);
      }
    }

    setRequesting(false);
    localStorage.setItem('permissions_requested', 'true');
    
    // Auto-close after showing results
    setTimeout(() => setShow(false), 2000);
  };

  const handleSkip = () => {
    localStorage.setItem('permissions_requested', 'true');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && permissions.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-sm bg-card border border-border rounded-2xl p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">App Permissions</h3>
                <p className="text-xs text-muted-foreground">Allow access for the best experience</p>
              </div>
            </div>

            <div className="space-y-2">
              {permissions.map((perm) => (
                <div
                  key={perm.name}
                  className="flex items-center gap-3 p-3 rounded-xl bg-secondary"
                >
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-primary">
                    {perm.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{perm.name}</p>
                    <p className="text-[11px] text-muted-foreground">{perm.description}</p>
                  </div>
                  {perm.granted === true && <Check className="w-4 h-4 text-success" />}
                  {perm.granted === false && <X className="w-4 h-4 text-destructive" />}
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleRequestAll}
                disabled={requesting}
                className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm disabled:opacity-50"
              >
                {requesting ? 'Requesting...' : 'Allow All Permissions'}
              </motion.button>
              <button
                onClick={handleSkip}
                className="w-full py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Skip for now
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PermissionsRequest;
