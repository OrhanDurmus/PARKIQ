package tr.com.rotapark.app;

import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "RotaparkAuth")
public class RotaparkAuth extends Plugin {
    @PluginMethod
    public void open(PluginCall call) {
        Uri uri = Uri.parse(call.getString("url", ""));
        if (!"https".equals(uri.getScheme()) || uri.getHost() == null ||
            !uri.getHost().matches("[a-zA-Z0-9-]+[.]supabase[.]co") || uri.getPort() != -1 ||
            !"/auth/v1/authorize".equals(uri.getPath()) || uri.getUserInfo() != null ||
            !"tr.com.rotapark.app://auth/callback".equals(uri.getQueryParameter("redirect_to"))) {
            call.reject("Invalid authorization URL");
            return;
        }
        try {
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW, uri)
                .addCategory(Intent.CATEGORY_BROWSABLE));
            call.resolve();
        } catch (android.content.ActivityNotFoundException e) {
            call.reject("No browser installed", e);
        }
    }

    @PluginMethod
    public void openStaff(PluginCall call) {
        // The browser authenticates independently against the existing management site.
        Uri target = Uri.parse("https://rotapark-staging.pages.dev/staff/");
        try {
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW, target)
                .addCategory(Intent.CATEGORY_BROWSABLE));
            call.resolve();
        } catch (android.content.ActivityNotFoundException e) {
            call.reject("No browser installed", e);
        }
    }

    @PluginMethod
    public void openNavigation(PluginCall call) {
        Uri uri = Uri.parse(call.getString("url", ""));
        String host = uri.getHost();
        boolean allowed = "https".equals(uri.getScheme()) && uri.getPort() == -1 &&
            uri.getUserInfo() == null &&
            (("www.google.com".equals(host) && "/maps/dir/".equals(uri.getPath())) ||
             ("yandex.com.tr".equals(host) && "/maps/".equals(uri.getPath())));
        if (!allowed) {
            call.reject("Invalid navigation URL");
            return;
        }
        try {
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW, uri)
                .addCategory(Intent.CATEGORY_BROWSABLE));
            call.resolve();
        } catch (android.content.ActivityNotFoundException e) {
            call.reject("No navigation handler installed", e);
        }
    }

    private boolean isCallback(Uri uri) {
        return uri != null && "tr.com.rotapark.app".equals(uri.getScheme()) &&
            "auth".equals(uri.getEncodedAuthority()) && "/callback".equals(uri.getPath());
    }

    @PluginMethod
    public void takeCallback(PluginCall call) {
        JSObject result = new JSObject();
        Intent intent = getActivity().getIntent();
        Uri uri = intent == null ? null : intent.getData();
        if (isCallback(uri)) {
            intent.setData(null);
            result.put("url", uri.toString());
        }
        call.resolve(result);
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        Uri uri = intent.getData();
        if (isCallback(uri)) {
            JSObject event = new JSObject();
            event.put("url", uri.toString());
            notifyListeners("callback", event, true);
        }
    }
}
