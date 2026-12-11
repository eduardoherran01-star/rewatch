package com.rewatch.app;

import android.content.Intent;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

/**
 * Install this class after "npx cap add android". It preserves Capacitor's
 * normal lifecycle and receives ACTION_SEND for cold and warm launches.
 */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ReWatchInboxPlugin.class);
        ShareQueue.capture(this, getIntent());
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        ShareQueue.capture(this, intent);
    }
}
