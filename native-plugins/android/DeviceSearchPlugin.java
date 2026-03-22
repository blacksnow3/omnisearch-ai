package app.lovable.touchengine.plugins;

import android.Manifest;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.provider.ContactsContract;
import android.provider.Telephony;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;

import org.json.JSONException;

import java.util.List;

@CapacitorPlugin(
    name = "DeviceSearch",
    permissions = {
        @Permission(strings = { Manifest.permission.READ_CONTACTS }, alias = "contacts"),
        @Permission(strings = { Manifest.permission.READ_SMS }, alias = "sms"),
    }
)
public class DeviceSearchPlugin extends Plugin {

    @PluginMethod
    public void searchContacts(PluginCall call) {
        String query = call.getString("query", "");
        JSArray results = new JSArray();

        if (!getPermissionState("contacts").equals("granted")) {
            requestPermissionForAlias("contacts", call, "contactsPermsCallback");
            return;
        }

        try {
            ContentResolver resolver = getContext().getContentResolver();
            String selection = ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " LIKE ?";
            String[] selectionArgs = new String[]{"%" + query + "%"};

            Cursor cursor = resolver.query(
                ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                new String[]{
                    ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                    ContactsContract.CommonDataKinds.Phone.NUMBER,
                },
                selection,
                selectionArgs,
                ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " ASC LIMIT 20"
            );

            if (cursor != null) {
                while (cursor.moveToNext()) {
                    JSObject contact = new JSObject();
                    contact.put("name", cursor.getString(0));
                    contact.put("phone", cursor.getString(1));
                    results.put(contact);
                }
                cursor.close();
            }
        } catch (Exception e) {
            // Handle error
        }

        JSObject ret = new JSObject();
        ret.put("results", results);
        call.resolve(ret);
    }

    @PluginMethod
    public void searchMessages(PluginCall call) {
        String query = call.getString("query", "");
        JSArray results = new JSArray();

        if (!getPermissionState("sms").equals("granted")) {
            requestPermissionForAlias("sms", call, "smsPermsCallback");
            return;
        }

        try {
            ContentResolver resolver = getContext().getContentResolver();
            Uri smsUri = Telephony.Sms.CONTENT_URI;
            String selection = Telephony.Sms.BODY + " LIKE ?";
            String[] selectionArgs = new String[]{"%" + query + "%"};

            Cursor cursor = resolver.query(
                smsUri,
                new String[]{
                    Telephony.Sms.ADDRESS,
                    Telephony.Sms.BODY,
                    Telephony.Sms.DATE,
                    Telephony.Sms.THREAD_ID,
                },
                selection,
                selectionArgs,
                Telephony.Sms.DATE + " DESC LIMIT 20"
            );

            if (cursor != null) {
                while (cursor.moveToNext()) {
                    JSObject message = new JSObject();
                    message.put("sender", cursor.getString(0));
                    message.put("body", cursor.getString(1));
                    message.put("date", cursor.getLong(2));
                    message.put("threadId", cursor.getString(3));
                    message.put("app", "sms");
                    results.put(message);
                }
                cursor.close();
            }
        } catch (Exception e) {
            // Handle error
        }

        JSObject ret = new JSObject();
        ret.put("results", results);
        call.resolve(ret);
    }

    @PluginMethod
    public void searchApps(PluginCall call) {
        String query = call.getString("query", "").toLowerCase();
        JSArray results = new JSArray();

        try {
            PackageManager pm = getContext().getPackageManager();
            List<ApplicationInfo> apps = pm.getInstalledApplications(PackageManager.GET_META_DATA);

            for (ApplicationInfo app : apps) {
                String label = pm.getApplicationLabel(app).toString();
                if (label.toLowerCase().contains(query)) {
                    JSObject appObj = new JSObject();
                    appObj.put("name", label);
                    appObj.put("packageName", app.packageName);
                    results.put(appObj);
                }
            }
        } catch (Exception e) {
            // Handle error
        }

        JSObject ret = new JSObject();
        ret.put("results", results);
        call.resolve(ret);
    }

    @PluginMethod
    public void openApp(PluginCall call) {
        String packageName = call.getString("packageName", "");
        try {
            PackageManager pm = getContext().getPackageManager();
            Intent intent = pm.getLaunchIntentForPackage(packageName);
            if (intent != null) {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
                call.resolve();
            } else {
                call.reject("App not found: " + packageName);
            }
        } catch (Exception e) {
            call.reject("Failed to open app: " + e.getMessage());
        }
    }

    @PluginMethod
    public void openAppContent(PluginCall call) {
        String packageName = call.getString("packageName", "");
        String uri = call.getString("uri", "");
        String intentAction = call.getString("intentAction", Intent.ACTION_VIEW);

        try {
            Intent intent = new Intent(intentAction);
            if (!uri.isEmpty()) {
                intent.setData(Uri.parse(uri));
            }
            if (!packageName.isEmpty()) {
                intent.setPackage(packageName);
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Failed to open content: " + e.getMessage());
        }
    }

    @PluginMethod
    private void contactsPermsCallback(PluginCall call) {
        if (getPermissionState("contacts").equals("granted")) {
            searchContacts(call);
        } else {
            call.reject("Contacts permission denied");
        }
    }

    @PluginMethod
    private void smsPermsCallback(PluginCall call) {
        if (getPermissionState("sms").equals("granted")) {
            searchMessages(call);
        } else {
            call.reject("SMS permission denied");
        }
    }
}
