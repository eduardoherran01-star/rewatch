// Installs the Android native share receiver into a generated Capacitor project.
// Idempotent; refuses to overwrite a customized MainActivity.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const android = path.join(root, 'android');
const app = path.join(android, 'app', 'src', 'main');
const packageDir = path.join(app, 'java', 'com', 'rewatch', 'app');
const manifest = path.join(app, 'AndroidManifest.xml');
const templates = path.join(root, 'native', 'android');

if (!fs.existsSync(manifest)) {
  console.error('Primero ejecuta: npm run build:web && npx cap add android');
  process.exit(1);
}

fs.mkdirSync(packageDir, { recursive: true });
for (const filename of ['MainActivity.java', 'ShareQueue.java', 'ReWatchInboxPlugin.java']) {
  const destination = path.join(packageDir, filename);
  const source = path.join(templates, 'app', 'src', 'main', 'java', 'com', 'rewatch', 'app', filename);
  if (filename === 'MainActivity.java' && fs.existsSync(destination)) {
    const current = fs.readFileSync(destination, 'utf8');
    // Only overwrite the Capacitor default skeleton or our own previous version.
    const capacitor9Default = /^\s*package com\.rewatch\.app;\s*import android\.os\.Bundle;\s*import androidx\.activity\.EdgeToEdge;\s*import com\.getcapacitor\.BridgeActivity;\s*public class MainActivity extends BridgeActivity\s*\{\s*@Override\s*protected void onCreate\(Bundle savedInstanceState\)\s*\{\s*super\.onCreate\(savedInstanceState\);\s*EdgeToEdge\.enable\(this\);\s*\}\s*\}\s*$/s;
    const permitted = current.includes('registerPlugin(ReWatchInboxPlugin.class)') ||
      /^\s*package com\.rewatch\.app;\s*import com\.getcapacitor\.BridgeActivity;\s*public class MainActivity extends BridgeActivity \{\s*\}\s*$/s.test(current) ||
      capacitor9Default.test(current);
    if (!permitted) throw new Error('MainActivity.java contiene cambios personalizados; integra el receptor manualmente.');
  }
  fs.copyFileSync(source, destination);
}

let xml = fs.readFileSync(manifest, 'utf8');
if (!xml.includes('android.intent.action.SEND')) {
  const activity = /(<activity\b[^>]*android:name="\.MainActivity"[^>]*>)([\s\S]*?)(<\/activity>)/;
  const match = xml.match(activity);
  if (!match) throw new Error('No se encontró <activity android:name=".MainActivity"> para agregar ACTION_SEND.');
  if (!match[1].includes('android:exported="true"')) {
    throw new Error('MainActivity debe tener android:exported="true".');
  }
  const filter = fs.readFileSync(path.join(templates,'intent-filter.xml'),'utf8').replace(/<!--[^]*?-->\s*/,'');
  xml = xml.replace(activity, (all, beginning, middle, end) => beginning + middle + '\n' + filter + '\n' + end);
  fs.writeFileSync(manifest, xml);
}
console.log('Share receiver Android instalado. Ejecuta npx cap sync android y compila en Android Studio.');
