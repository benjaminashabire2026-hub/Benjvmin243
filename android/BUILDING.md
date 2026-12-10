# ECOCAUSAL Android build

## Automated debug APK

The GitHub Actions workflow `.github/workflows/ecocausal-android.yml` runs on
manual dispatch or changes under `android/**`. It installs JDK 17 and Gradle
8.7, builds the Android debug APK, and uploads it as the
`ecocausal-ai-debug-apk` artifact when beta signing secrets are not configured.
When the persistent beta keystore secrets are configured, it creates a signed
beta release and GitHub prerelease instead.

Open **Actions → ECOCAUSAL Android Beta → latest run → Artifacts** to retrieve
the APK. A debug APK is installable for testing but is not a production signing
identity.

## Local build

Requirements: JDK 17, Android SDK with API 35, and Gradle 8.7.

From the repository root:

```powershell
gradle -p android :app:assembleDebug
```

Output:

`android/app/build/outputs/apk/debug/app-debug.apk`

## Semester 2 reader integration status

The combined Botany + Biochemistry reader source and the three original course
archives are preserved in the separate BENJVMIN243 Semester 2 Android project
package. They have not yet been imported into this ECOCAUSAL Android module.
Do not treat an ECOCAUSAL APK build as the Semester 2 reader APK. The reader
integration must retain the original lecture files and scanned Botany PDFs.
