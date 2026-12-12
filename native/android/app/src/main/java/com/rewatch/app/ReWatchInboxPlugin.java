package com.rewatch.app;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

@CapacitorPlugin(name = "ReWatchInbox")
public class ReWatchInboxPlugin extends Plugin {
    @PluginMethod
    public void getPending(PluginCall call) {
        JSONObject first = ShareQueue.peek(getContext());
        JSObject response = new JSObject();
        response.put("share", first == null ? JSONObject.NULL : first);
        call.resolve(response);
    }

    @PluginMethod
    public void ack(PluginCall call) {
        String id = call.getString("id");
        if (id == null || id.isEmpty()) {
            call.reject("id requerido");
            return;
        }
        if (!ShareQueue.ack(getContext(), id)) {
            call.reject("No coincide el primer elemento pendiente");
            return;
        }
        call.resolve();
    }
}
