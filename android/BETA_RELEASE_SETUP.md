# ECOCAUSAL AI public beta and update channel

## What the beta channel does

- Each signed beta build is published as a GitHub prerelease.
- The Android app checks the public GitHub prerelease feed.
- It downloads the newest APK and asks Android's package installer to install it.
- Users can update from any location with an internet connection.

Updates are not silent. Android requires the user to approve installation. The app may ask the user to allow ECOCAUSAL AI to install apps from this source.

## One-time signing setup (required for reliable updates)

Android only accepts an in-place update when the new APK is signed with the same signing certificate as the installed APK. A CI-generated debug key changes between GitHub runners, so debug APKs are not a valid long-term beta update channel.

Create one persistent beta keystore on a trusted computer:

```powershell
keytool -genkeypair -v -keystore ecocausal-beta.jks -alias ecocausal-beta -keyalg RSA -keysize 3072 -validity 10000
```

Keep the keystore and passwords in a secure offline backup. Never commit the keystore to this repository.

Convert the keystore to one-line Base64 in PowerShell:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path .\ecocausal-beta.jks))) | Set-Clipboard
```

In GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret name | Value |
|---|---|
| `ECOCAUSAL_KEYSTORE_BASE64` | Base64 value copied from PowerShell |
| `ECOCAUSAL_KEYSTORE_PASSWORD` | Keystore password |
| `ECOCAUSAL_KEY_ALIAS` | `ecocausal-beta` |
| `ECOCAUSAL_KEY_PASSWORD` | Key password |

Once all four secrets exist, the next Android workflow run creates a signed release APK and publishes a GitHub prerelease. Do not change or lose this signing key: all future updates must use it.

## First migration from the current debug APK

The currently distributed debug APK was signed by a temporary GitHub runner key. It cannot be updated in place by the future persistent-key beta APK. For the first signed beta installation only, uninstall the old debug build, then install the first signed beta release. Later releases will update in place, subject to Android's installer approval.

## Beta release workflow

Changes under `android/**` trigger the GitHub Actions build. Before signing is configured, CI continues to produce a debug artifact only. After signing is configured, CI publishes a versioned prerelease asset named `ecocausal-ai-<build-number>.apk`.

Public beta releases: https://github.com/benjaminashabire2026-hub/Benjvmin243/releases

## Distribution and security

GitHub prereleases are public. Do not put secrets, private datasets, API tokens, or credentials inside the APK or release notes. The Android app downloads APKs from the repository's public release assets. This is a beta distribution mechanism, not Google Play managed distribution.
