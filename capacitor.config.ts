import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.80fac4a796244c4b867c3f0b0c5e4673',
  appName: 'touch-engine',
  webDir: 'dist',
  server: {
    url: 'https://80fac4a7-9624-4c4b-867c-3f0b0c5e4673.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
  plugins: {
    Camera: {
      permissions: ['camera'],
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#488AFF',
    },
  },
};

export default config;
