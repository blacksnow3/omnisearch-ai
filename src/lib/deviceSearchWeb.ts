/**
 * Web fallback for the DeviceSearch Capacitor plugin.
 * Returns empty results when not running on native platform.
 */
import type { DeviceSearchPlugin } from './capacitorPlugins';
import { WebPlugin } from '@capacitor/core';

export class DeviceSearchWeb extends WebPlugin implements DeviceSearchPlugin {
  async searchContacts(_options: { query: string }) {
    console.log('[DeviceSearch] Web fallback: contacts not available');
    return { results: [] };
  }

  async searchMessages(_options: { query: string }) {
    console.log('[DeviceSearch] Web fallback: messages not available');
    return { results: [] };
  }

  async searchApps(_options: { query: string }) {
    console.log('[DeviceSearch] Web fallback: apps list not available');
    return { results: [] };
  }

  async openApp(_options: { packageName: string }) {
    console.log('[DeviceSearch] Web fallback: cannot open app');
  }

  async openAppContent(_options: { packageName: string; uri?: string }) {
    console.log('[DeviceSearch] Web fallback: cannot open app content');
  }
}
