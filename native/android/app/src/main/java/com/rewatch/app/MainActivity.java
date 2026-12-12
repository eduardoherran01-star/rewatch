package com.rewatch.app;

import android.content.Intent;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;

import com.getcapacitor.BridgeActivity;

/**
 * Install this class after "npx cap add android". It preserves Capacitor's
 * normal lifecycle and receives ACTION_SEND for cold and warm launches.
 */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ReWatchInboxPlugin.class);
        Intent initial = getIntent();
        ShareQueue.capture(this, initial);
        if (initial != null && Intent.ACTION_SEND.equals(initial.getAction())) {
            setIntent(new Intent(Intent.ACTION_MAIN));
        }
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        ShareQueue.capture(this, intent);
        setIntent(new Intent(Intent.ACTION_MAIN));
    }
}
