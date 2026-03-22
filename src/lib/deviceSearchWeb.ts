/**
 * Web implementation of DeviceSearch using browser APIs:
 * - Contact Picker API (Chrome Android)
 * - File System Access API
 * - Installed apps: not available in web
 */
import type { DeviceSearchPlugin } from './capacitorPlugins';
import { WebPlugin } from '@capacitor/core';

export class DeviceSearchWeb extends WebPlugin implements DeviceSearchPlugin {
  async searchContacts(options: { query: string }) {
    // Use Contact Picker API if available (Chrome on Android)
    if ('contacts' in navigator && 'ContactsManager' in window) {
      try {
        const props = ['name', 'email', 'tel'];
        // @ts-ignore - Contact Picker API
        const contacts = await navigator.contacts.select(props, { multiple: true });
        const q = options.query.toLowerCase();
        const filtered = contacts
          .filter((c: any) => {
            const name = c.name?.[0]?.toLowerCase() || '';
            const tel = c.tel?.[0] || '';
            const email = c.email?.[0] || '';
            return name.includes(q) || tel.includes(q) || email.includes(q);
          })
          .slice(0, 20)
          .map((c: any) => ({
            name: c.name?.[0] || 'Unknown',
            phone: c.tel?.[0] || undefined,
            email: c.email?.[0] || undefined,
          }));
        return { results: filtered };
      } catch {
        return { results: [] };
      }
    }
    return { results: [] };
  }

  async searchMessages(_options: { query: string }) {
    // SMS access not available in web browsers
    return { results: [] };
  }

  async searchApps(_options: { query: string }) {
    // Installed apps list not available in web browsers
    return { results: [] };
  }

  async openApp(_options: { packageName: string }) {
    console.log('[DeviceSearch] Web: cannot open native apps');
  }

  async openAppContent(_options: { packageName: string; uri?: string }) {
    console.log('[DeviceSearch] Web: cannot open app content');
  }
}
