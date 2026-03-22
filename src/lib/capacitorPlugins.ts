/**
 * Custom Capacitor plugin definitions for deep device access.
 * These map to native Android/iOS plugin implementations.
 * 
 * When building the native app, you need to register these plugins
 * in the native project (Android: MainActivity.java, iOS: AppDelegate.swift).
 */
import { registerPlugin } from '@capacitor/core';

export interface ContactResult {
  name: string;
  phone?: string;
  email?: string;
}

export interface MessageResult {
  sender: string;
  body: string;
  date?: number;
  threadId?: string;
  app?: string; // 'sms', 'whatsapp', etc.
}

export interface AppResult {
  name: string;
  packageName: string;
  icon?: string;
}

export interface DeviceSearchPlugin {
  searchContacts(options: { query: string }): Promise<{ results: ContactResult[] }>;
  searchMessages(options: { query: string }): Promise<{ results: MessageResult[] }>;
  searchApps(options: { query: string }): Promise<{ results: AppResult[] }>;
  openApp(options: { packageName: string }): Promise<void>;
  openAppContent(options: { packageName: string; uri?: string; intentAction?: string }): Promise<void>;
}

// Register the plugin - this connects to native code when running on device
export const DeviceSearch = registerPlugin<DeviceSearchPlugin>('DeviceSearch', {
  web: () => import('./deviceSearchWeb').then((m) => new m.DeviceSearchWeb()),
});
