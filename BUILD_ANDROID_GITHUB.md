# Building the Pokémon Aetheria Android APK via GitHub Actions

Pokémon Aetheria is configured for **Capacitor 7** (`capacitor.config.ts`, app ID `com.aetheria.pokemon`, webDir `dist`).

> **Transparency Note:** The Arena coding sandbox runs Linux without Android SDK / Gradle installed, so an `.apk` binary is not generated inside the sandbox. Instead, `.github/workflows/android-apk.yml` builds the Android APK cleanly on GitHub-hosted runners.

## How to Build & Download the APK on GitHub
1. Open the repository on GitHub (`yerikhobigbun-hub/Pok-mon-Aetheria`).
2. Go to the **Actions** tab.
3. Select **Build Android APK (Capacitor 7)** and click **Run workflow** (or push to `main` / working branch).
4. Once the workflow finishes, scroll to **Artifacts** at the bottom of the run page and download **`pokemon-aetheria-debug-apk`**.
5. Install `app-debug.apk` on your Android device (enable *Install unknown apps* if prompted).

## Local Android Build Commands (If Building on Your Own PC)
```bash
npm install
npm run build
npx cap add android   # only needed the first time
npx cap sync android
cd android && ./gradlew assembleDebug
```
The output APK will be at `android/app/build/outputs/apk/debug/app-debug.apk`.
