/**
 * Native device search using Capacitor plugins.
 * When running as a native app, this provides real device data.
 * In PWA mode, it falls back gracefully.
 */
import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Browser } from '@capacitor/browser';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Device } from '@capacitor/device';
import { App } from '@capacitor/app';
import { SearchResult, CategoryType } from '@/data/mockData';

export const isNative = () => Capacitor.isNativePlatform();

// ── Device Info ──
export const getDeviceInfo = async () => {
  try {
    return await Device.getInfo();
  } catch {
    return null;
  }
};

// ── Camera (real native) ──
export const openNativeCamera = async (): Promise<string | null> => {
  try {
    const photo = await Camera.getPhoto({
      quality: 90,
      resultType: CameraResultType.Uri,
      allowEditing: false,
    });
    return photo.webPath || null;
  } catch {
    return null;
  }
};

// ── File System Search ──
export const searchFiles = async (query: string): Promise<SearchResult[]> => {
  const results: SearchResult[] = [];
  const q = query.toLowerCase();

  try {
    // Search common directories
    const dirs = [Directory.Documents, Directory.External, Directory.ExternalStorage];
    
    for (const dir of dirs) {
      try {
        const listing = await Filesystem.readdir({ path: '', directory: dir });
        for (const file of listing.files) {
          if (file.name.toLowerCase().includes(q)) {
            results.push({
              id: `file-${file.name}-${file.uri}`,
              title: file.name,
              subtitle: `${file.type === 'directory' ? 'Folder' : 'File'} • ${formatSize(file.size)}`,
              category: 'files',
              icon: file.type === 'directory' ? 'Folder' : getFileIcon(file.name),
              actions: [
                { label: 'Open', icon: 'ExternalLink', action: 'open' },
                { label: 'Share', icon: 'Share2', action: 'share' },
              ],
              timestamp: file.mtime ? formatTime(file.mtime) : undefined,
            });
          }
        }
      } catch {
        // Directory might not exist or be accessible
      }
    }
  } catch {
    // Filesystem not available
  }

  return results;
};

// ── Contacts Search (via native bridge) ──
export const searchContacts = async (query: string): Promise<SearchResult[]> => {
  // This requires a custom Capacitor plugin or the @capacitor-community/contacts plugin
  // For now, we use the native bridge pattern
  const results: SearchResult[] = [];

  if (!isNative()) return results;

  try {
    // Call native plugin via Capacitor bridge
    const { DeviceSearch } = await import('./capacitorPlugins');
    const contacts = await DeviceSearch.searchContacts({ query });
    
    return contacts.results.map((c: any, i: number) => ({
      id: `native-contact-${i}`,
      title: c.name || 'Unknown',
      subtitle: c.phone || c.email || '',
      category: 'contacts' as CategoryType,
      icon: 'User',
      actions: [
        ...(c.phone ? [{ label: 'Call', icon: 'Phone', action: 'call' }] : []),
        ...(c.phone ? [{ label: 'Message', icon: 'MessageSquare', action: 'message' }] : []),
        ...(c.email ? [{ label: 'Email', icon: 'Mail', action: 'email' }] : []),
      ],
    }));
  } catch {
    return results;
  }
};

// ── SMS / Messages Search (via native bridge) ──
export const searchMessages = async (query: string): Promise<SearchResult[]> => {
  if (!isNative()) return [];

  try {
    const { DeviceSearch } = await import('./capacitorPlugins');
    const messages = await DeviceSearch.searchMessages({ query });
    
    return messages.results.map((m: any, i: number) => ({
      id: `native-msg-${i}`,
      title: m.sender || 'Unknown',
      subtitle: m.body || '',
      category: 'messages' as CategoryType,
      icon: 'MessageSquare',
      actions: [
        { label: 'Reply', icon: 'Reply', action: 'reply' },
        { label: 'Open', icon: 'ExternalLink', action: 'open' },
      ],
      timestamp: m.date ? formatTime(m.date) : undefined,
      preview: m.body?.substring(0, 80),
    }));
  } catch {
    return [];
  }
};

// ── Installed Apps Search (via native bridge) ──
export const searchInstalledApps = async (query: string): Promise<SearchResult[]> => {
  if (!isNative()) return [];

  try {
    const { DeviceSearch } = await import('./capacitorPlugins');
    const apps = await DeviceSearch.searchApps({ query });
    
    return apps.results.map((a: any, i: number) => ({
      id: `native-app-${i}`,
      title: a.name || 'Unknown App',
      subtitle: a.packageName || '',
      category: 'apps' as CategoryType,
      icon: 'Grid3x3',
      actions: [
        { label: 'Open', icon: 'ExternalLink', action: 'open' },
      ],
    }));
  } catch {
    return [];
  }
};

// ── Share Content ──
export const nativeShare = async (title: string, text?: string, url?: string) => {
  try {
    await Share.share({ title, text, url, dialogTitle: 'Share via Touch Engine' });
  } catch {
    // User cancelled or share not available
  }
};

// ── Haptic Feedback ──
export const hapticFeedback = async () => {
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // Not available
  }
};

// ── Open URL in native browser ──
export const openInBrowser = async (url: string) => {
  try {
    await Browser.open({ url });
  } catch {
    window.open(url, '_blank');
  }
};

// ── Universal Native Search ──
// Searches across all device data sources in parallel
export const nativeUniversalSearch = async (
  query: string,
  category?: CategoryType | null
): Promise<SearchResult[]> => {
  if (!isNative() || !query || query.length < 2) return [];

  const searches: Promise<SearchResult[]>[] = [];

  if (!category || category === 'contacts') searches.push(searchContacts(query));
  if (!category || category === 'messages') searches.push(searchMessages(query));
  if (!category || category === 'apps') searches.push(searchInstalledApps(query));
  if (!category || category === 'files') searches.push(searchFiles(query));

  const results = await Promise.allSettled(searches);
  return results
    .filter((r): r is PromiseFulfilledResult<SearchResult[]> => r.status === 'fulfilled')
    .flatMap((r) => r.value);
};

// ── Helpers ──
function formatSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function formatTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

function getFileIcon(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf': return 'FileText';
    case 'jpg': case 'jpeg': case 'png': case 'gif': case 'webp': return 'Image';
    case 'mp4': case 'mov': case 'avi': return 'Video';
    case 'mp3': case 'wav': case 'flac': return 'Music';
    case 'doc': case 'docx': return 'FileText';
    case 'xls': case 'xlsx': return 'FileSpreadsheet';
    default: return 'File';
  }
}
