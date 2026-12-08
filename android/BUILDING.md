# ECOCAUSAL Android build

## Automated debug APK

Every change under `android/` triggers the GitHub Actions workflow
`.github/workflows/ecocausal-android.yml`.

The workflow downloads the source from the repository archive API (rather than
Git checkout) because this repository uses Git SHA-256 object identifiers.
It then installs JDK 17 and Gradle 8.7, builds the debug APK, and uploads
`app-debug.apk` as the `ecocausal-ai-debug-apk` artifact.

## Local build

Requirements: JDK 17, Android SDK with API 35, and Gradle 8.7.

From the repository root:

```powershell
gradle -p android :app:assembleDebug
```

Output:

`android/app/build/outputs/apk/debug/app-debug.apk`

A debug APK is for testing, not Play Store release. A release build must be
signed with a private keystore that must never be committed to this repository.
