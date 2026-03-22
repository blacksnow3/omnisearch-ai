/**
 * Real device actions using web APIs, intent URLs, and Capacitor native plugins.
 * Uses Capacitor when available, falls back to web APIs.
 */
import { isNative, openNativeCamera, nativeShare, openInBrowser, hapticFeedback } from './nativeSearch';

// Open the device camera - native or web fallback
export const openCamera = async (): Promise<void> => {
  if (isNative()) {
    const photo = await openNativeCamera();
    if (!photo) throw new Error('Camera cancelled');
    return;
  }
  // Web fallback
  try {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    input.click();
  } catch {
    throw new Error('Camera access not available');
  }
};

// Open Wi-Fi settings (Android intent / iOS fallback)
export const openWifiSettings = (): void => {
  // Android Chrome supports intent URIs
  const isAndroid = /android/i.test(navigator.userAgent);
  if (isAndroid) {
    window.location.href = 'intent://#Intent;action=android.settings.WIFI_SETTINGS;end';
    return;
  }
  // iOS: open Settings app (only works from installed PWA in some cases)
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIOS) {
    window.location.href = 'App-Prefs:WIFI';
    return;
  }
  // Fallback: inform user
  throw new Error('Cannot open Wi-Fi settings from browser on this device');
};

// Open Bluetooth settings
export const openBluetoothSettings = (): void => {
  const isAndroid = /android/i.test(navigator.userAgent);
  if (isAndroid) {
    window.location.href = 'intent://#Intent;action=android.settings.BLUETOOTH_SETTINGS;end';
    return;
  }
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIOS) {
    window.location.href = 'App-Prefs:Bluetooth';
    return;
  }
  throw new Error('Cannot open Bluetooth settings from browser');
};

// Open display/brightness settings
export const openDisplaySettings = (): void => {
  const isAndroid = /android/i.test(navigator.userAgent);
  if (isAndroid) {
    window.location.href = 'intent://#Intent;action=android.settings.DISPLAY_SETTINGS;end';
    return;
  }
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIOS) {
    window.location.href = 'App-Prefs:DISPLAY';
    return;
  }
  throw new Error('Cannot open display settings from browser');
};

// Make a phone call
export const makeCall = (phoneNumber: string): void => {
  window.location.href = `tel:${phoneNumber}`;
};

// Send SMS
export const sendMessage = (phoneNumber: string): void => {
  window.location.href = `sms:${phoneNumber}`;
};

// Send email
export const sendEmail = (email: string): void => {
  window.location.href = `mailto:${email}`;
};

// Open Maps/Navigation
export const openMaps = (query?: string): void => {
  const url = query
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : 'https://www.google.com/maps';
  window.open(url, '_blank');
};

// Open a URL
export const openUrl = async (url: string): Promise<void> => {
  if (isNative()) {
    await openInBrowser(url);
    return;
  }
  window.open(url, '_blank');
};

// Share content using native share or Web Share API
export const shareContent = async (title: string, text?: string): Promise<void> => {
  if (isNative()) {
    await nativeShare(title, text);
    return;
  }
  if (navigator.share) {
    await navigator.share({ title, text: text || title });
  } else {
    await navigator.clipboard.writeText(text || title);
    throw new Error('Copied to clipboard (sharing not supported)');
  }
};

// Open a native app by package name (Android) or URL scheme
export const openNativeApp = async (packageName: string): Promise<void> => {
  if (isNative()) {
    try {
      const { DeviceSearch } = await import('./capacitorPlugins');
      await DeviceSearch.openApp({ packageName });
      await hapticFeedback();
    } catch {
      throw new Error(`Cannot open ${packageName}`);
    }
    return;
  }
  throw new Error('Native app opening only available in installed app');
};

// Copy to clipboard
export const copyToClipboard = async (text: string): Promise<void> => {
  await navigator.clipboard.writeText(text);
};

// Open general device settings
export const openDeviceSettings = (): void => {
  const isAndroid = /android/i.test(navigator.userAgent);
  if (isAndroid) {
    window.location.href = 'intent://#Intent;action=android.settings.SETTINGS;end';
    return;
  }
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIOS) {
    window.location.href = 'App-Prefs:';
    return;
  }
  throw new Error('Cannot open device settings from browser');
};

/**
 * Execute a real device action based on result data
 */
export const executeAction = async (
  actionType: string,
  resultTitle: string,
  resultSubtitle: string,
  resultCategory: string
): Promise<string> => {
  try {
    switch (resultCategory) {
      case 'apps':
        if (resultTitle.toLowerCase() === 'camera') {
          await openCamera();
          return 'Opening camera...';
        }
        if (resultTitle.toLowerCase() === 'maps') {
          openMaps();
          return 'Opening Maps...';
        }
        if (resultTitle.toLowerCase() === 'settings') {
          openDeviceSettings();
          return 'Opening Settings...';
        }
        // For other apps, try to open via web
        if (resultTitle.toLowerCase() === 'whatsapp') {
          window.open('https://wa.me/', '_blank');
          return 'Opening WhatsApp...';
        }
        if (resultTitle.toLowerCase() === 'spotify') {
          window.open('https://open.spotify.com', '_blank');
          return 'Opening Spotify...';
        }
        if (resultTitle.toLowerCase() === 'chrome') {
          window.open('https://www.google.com', '_blank');
          return 'Opening Chrome...';
        }
        return `Opening ${resultTitle}...`;

      case 'contacts':
        if (actionType === 'call' || actionType === 'Call') {
          // Extract phone from subtitle
          const phone = resultSubtitle.match(/[\+\d\s\-\(\)]+/)?.[0]?.trim();
          if (phone) {
            makeCall(phone);
            return `Calling ${resultTitle}...`;
          }
          return 'No phone number available';
        }
        if (actionType === 'message' || actionType === 'Message') {
          const phone = resultSubtitle.match(/[\+\d\s\-\(\)]+/)?.[0]?.trim();
          if (phone) {
            sendMessage(phone);
            return `Messaging ${resultTitle}...`;
          }
          if (resultSubtitle.includes('@')) {
            sendEmail(resultSubtitle);
            return `Emailing ${resultTitle}...`;
          }
          return 'No contact info available';
        }
        if (actionType === 'share' || actionType === 'Share') {
          await shareContent(resultTitle, resultSubtitle);
          return `Shared ${resultTitle}`;
        }
        break;

      case 'settings':
        if (resultTitle.toLowerCase().includes('wi-fi') || resultTitle.toLowerCase().includes('wifi')) {
          openWifiSettings();
          return 'Opening Wi-Fi settings...';
        }
        if (resultTitle.toLowerCase().includes('bluetooth')) {
          openBluetoothSettings();
          return 'Opening Bluetooth settings...';
        }
        if (resultTitle.toLowerCase().includes('display') || resultTitle.toLowerCase().includes('brightness')) {
          openDisplaySettings();
          return 'Opening Display settings...';
        }
        openDeviceSettings();
        return `Opening ${resultTitle}...`;

      case 'files':
      case 'notes':
        if (actionType === 'copy' || actionType === 'Copy') {
          await copyToClipboard(resultTitle);
          return `Copied "${resultTitle}" to clipboard`;
        }
        if (actionType === 'share' || actionType === 'Share') {
          await shareContent(resultTitle, resultSubtitle);
          return `Shared ${resultTitle}`;
        }
        // For "open" action on files, trigger file picker
        return `${resultTitle}`;

      case 'messages':
        if (actionType === 'reply' || actionType === 'Reply') {
          // Try SMS for phone contacts
          sendMessage('');
          return `Replying to ${resultTitle}...`;
        }
        break;

      case 'web':
        // Open web results
        const urlMatch = resultSubtitle.match(/([\w.-]+\.\w+)/);
        if (urlMatch) {
          openUrl(`https://${urlMatch[1]}`);
          return `Opening ${urlMatch[1]}...`;
        }
        break;

      case 'calendar':
        if (resultSubtitle.toLowerCase().includes('zoom')) {
          openUrl('https://zoom.us/join');
          return 'Opening Zoom...';
        }
        if (actionType === 'navigate' || actionType === 'Navigate') {
          openMaps(resultTitle);
          return `Navigating to ${resultTitle}...`;
        }
        break;

      case 'images':
        if (actionType === 'share' || actionType === 'Share') {
          await shareContent(resultTitle, resultSubtitle);
          return `Shared ${resultTitle}`;
        }
        break;
    }

    return `${actionType}: ${resultTitle}`;
  } catch (err: any) {
    return err.message || `Could not perform action`;
  }
};
