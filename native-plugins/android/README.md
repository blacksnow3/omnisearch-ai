# Native Android Plugin: DeviceSearch

This directory contains the native Android implementation for the `DeviceSearch` Capacitor plugin.

## Setup Instructions

After running `npx cap add android`, copy the plugin files to your Android project:

1. Copy `DeviceSearchPlugin.java` to:
   `android/app/src/main/java/app/lovable/touchengine/plugins/`

2. Register the plugin in `MainActivity.java`:
   ```java
   import app.lovable.touchengine.plugins.DeviceSearchPlugin;
   
   public class MainActivity extends BridgeActivity {
     @Override
     public void onCreate(Bundle savedInstanceState) {
       registerPlugin(DeviceSearchPlugin.class);
       super.onCreate(savedInstanceState);
     }
   }
   ```

3. Add required permissions to `AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.READ_CONTACTS" />
   <uses-permission android:name="android.permission.READ_SMS" />
   <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" />
   <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
   <uses-permission android:name="android.permission.CAMERA" />
   ```

## What This Plugin Does

- **searchContacts**: Queries the device ContactsContract for matching names/phones
- **searchMessages**: Queries SMS ContentProvider for matching message bodies
- **searchApps**: Queries PackageManager for installed apps matching the query
- **openApp**: Launches an app by its package name
- **openAppContent**: Opens specific content within an app using Android Intents
