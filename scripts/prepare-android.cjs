const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const main = path.join(root, 'android/app/src/main');
const java = path.join(main, 'java/tr/com/rotapark/app');
const activity = path.join(java, 'MainActivity.java');
const {select,renderAuth}=require('./android-build-profile.cjs');
const profile=select();
fs.writeFileSync(path.join(java,'RotaparkAuth.java'),renderAuth(fs.readFileSync(path.join(__dirname,'android-native/RotaparkAuth.java'),'utf8'),profile));
fs.copyFileSync(path.join(__dirname, 'android-native/RotaparkSpeech.java'), path.join(java, 'RotaparkSpeech.java'));

const activitySource = fs.readFileSync(activity, 'utf8');
const activityAnchor = 'public class MainActivity extends BridgeActivity {';
if (!activitySource.includes(activityAnchor)) throw new Error('Unexpected MainActivity template');
if (!activitySource.includes('registerPlugin(RotaparkAuth.class)')) {
  fs.writeFileSync(activity, activitySource.replace(activityAnchor, activityAnchor + `
    @Override
    public void onCreate(android.os.Bundle state) {
        registerPlugin(RotaparkAuth.class);
        super.onCreate(state);
    }
`));
}

const speechRegistration = 'registerPlugin(RotaparkSpeech.class);';
const registeredActivity = fs.readFileSync(activity, 'utf8');
if (!registeredActivity.includes(speechRegistration)) {
  fs.writeFileSync(activity, registeredActivity.replace('registerPlugin(RotaparkAuth.class);',
    'registerPlugin(RotaparkAuth.class);\n        ' + speechRegistration));
}

const manifest = path.join(main, 'AndroidManifest.xml');
let xml = fs.readFileSync(manifest, 'utf8').replace('android:allowBackup="true"', 'android:allowBackup="false"');
if (!xml.includes('android.intent.action.TTS_SERVICE')) {
  xml = xml.replace('<application', `<queries>
        <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>
    </queries>
    <application`);
}
for (const permission of ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION']) {
  if (!xml.includes('android.permission.' + permission)) {
    xml = xml.replace('<application', `<uses-permission android:name="android.permission.${permission}" />\n    <application`);
  }
}
if (!xml.includes('android:scheme="tr.com.rotapark.app"')) {
  if (!xml.includes('</activity>')) throw new Error('Missing MainActivity manifest entry');
  xml = xml.replace('</activity>', `
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="tr.com.rotapark.app" android:host="auth" android:path="/callback" />
            </intent-filter>
        </activity>`);
}
fs.writeFileSync(manifest, xml.replace(/android:(icon|roundIcon)="@mipmap\/ic_launcher(?:_round)?"/g,
  'android:$1="@drawable/rotapark_brand"'));

const res = path.join(main, 'res');
const drawable = path.join(res, 'drawable-nodpi');
fs.mkdirSync(drawable, { recursive: true });
fs.copyFileSync(path.join(root, 'rotapark-icon-512.png'), path.join(drawable, 'rotapark_brand.png'));
const styles = path.join(res, 'values/styles.xml');
const theme = fs.readFileSync(styles, 'utf8');
fs.writeFileSync(styles, theme.replace('<item name="android:background">@drawable/splash</item>', `
        <item name="windowSplashScreenBackground">#020202</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/rotapark_brand</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>`));

// Capacitor 7 generates API 35. Keep API 36 and the compatible Android
// Gradle Plugin pinned whenever the ignored native project is regenerated.
function setGradleSetting(file, pattern, replacement) {
  const source = fs.readFileSync(file, 'utf8');
  if (!pattern.test(source)) throw new Error('Missing Android setting in ' + file);
  fs.writeFileSync(file, source.replace(pattern, replacement));
}
const android = path.join(root, 'android');
const variables = path.join(android, 'variables.gradle');
setGradleSetting(variables, /\bcompileSdkVersion\s*=\s*\d+/, 'compileSdkVersion = 36');
setGradleSetting(variables, /\btargetSdkVersion\s*=\s*\d+/, 'targetSdkVersion = 36');
setGradleSetting(path.join(android, 'build.gradle'),
  /com\.android\.tools\.build:gradle:[\d.]+/, 'com.android.tools.build:gradle:8.10.1');

// Set release version only after successful profile preflight; staging defaults stay unchanged.
if(profile.name==='release'){
 const gradle=path.join(android,'app/build.gradle');
 setGradleSetting(gradle,/\bversionCode\s+\d+/,'versionCode '+profile.versionCode);
 setGradleSetting(gradle,/\bversionName\s+["'][^"']+["']/,'versionName "'+profile.versionName+'"');
}
