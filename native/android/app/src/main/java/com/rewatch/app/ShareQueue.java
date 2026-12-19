package com.rewatch.app;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.text.TextUtils;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.UUID;

/**
 * Native queue used while the webview isn't ready yet. A share stays queued
 * until JS confirms that a video was successfully saved or already exists.
 */
final class ShareQueue {
    private static final String PREFS = "rewatch_native_inbox";
    private static final String KEY = "pending";
    private static final int MAX_ITEMS = 30;
    private ShareQueue() {}

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static JSONArray read(Context context) {
        try {
            return new JSONArray(prefs(context).getString(KEY, "[]"));
        } catch (JSONException error) {
            return new JSONArray();
        }
    }

    static synchronized void capture(Context context, Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        if (!"text/plain".equals(intent.getType())) return;
        CharSequence sharedText = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
        if (TextUtils.isEmpty(sharedText)) return;
        String text = sharedText.toString().substring(0, Math.min(sharedText.length(), 4096));
        String title = intent.getStringExtra(Intent.EXTRA_SUBJECT);
        try {
            JSONObject share = new JSONObject();
            share.put("id", UUID.randomUUID().toString());
            share.put("text", text);
            share.put("title", title == null ? "" : title.substring(0, Math.min(title.length(), 200)));
            JSONArray old = read(context);
            JSONArray next = new JSONArray();
            for (int i = Math.max(0, old.length() - MAX_ITEMS + 1); i < old.length(); i++) next.put(old.get(i));
            next.put(share);
            prefs(context).edit().putString(KEY, next.toString()).commit();
        } catch (JSONException ignored) {
            // An invalid intent must never crash the main activity.
        }
    }

    static synchronized JSONObject peek(Context context) {
        JSONArray queue = read(context);
        return queue.optJSONObject(0);
    }

    static synchronized boolean ack(Context context, String id) {
        if (TextUtils.isEmpty(id)) return false;
        JSONArray queue = read(context);
        if (queue.length() == 0) return false;
        JSONObject first = queue.optJSONObject(0);
        if (first == null || !id.equals(first.optString("id"))) return false;
        JSONArray remaining = new JSONArray();
        for (int i = 1; i < queue.length(); i++) {
            Object item = queue.opt(i);
            if (item != null) remaining.put(item);
        }
        return prefs(context).edit().putString(KEY, remaining.toString()).commit();
    }
}
