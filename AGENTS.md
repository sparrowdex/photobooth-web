# Notes for AI agents

- **Releasing the Android app:** follow [RELEASING.md](RELEASING.md) exactly. Releases are
  made by pushing a `vX.Y.Z` tag; GitHub Actions builds the signed APK.
- **Never** commit, print, or regenerate anything in `android/keystore/` (the signing key).
- Android: after web changes run `npm run build && npx cap sync android`; the owner builds and
  runs in Android Studio, so don't run `gradlew` locally.
