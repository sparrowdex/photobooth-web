# Releasing the Android app

Releases are built and published automatically by GitHub Actions
([.github/workflows/android-release.yml](.github/workflows/android-release.yml)).
Nobody needs to build or upload an APK by hand.

## Release a new version

1. In `android/app/build.gradle`, bump both:
   - `versionCode`: add 1 (it must always go up, or phones refuse the update)
   - `versionName`: the new version, e.g. `"1.2.0"`
2. In `CHANGELOG.md`, add a section under `## [Unreleased]` headed exactly
   `## [1.2.0] - YYYY-MM-DD` listing what changed. This becomes the release notes.
3. Commit and push to `main`.
4. Tag and push the tag:
   ```
   git tag v1.2.0
   git push origin v1.2.0
   ```
5. Wait 3–5 minutes. The "Android release" run in the repo's **Actions** tab builds a
   signed APK and creates the GitHub release with it attached.

To rebuild an existing release (e.g. a broken APK), go to Actions → Android release →
**Run workflow**, enter the tag (e.g. `v1.2.0`), and it replaces the APK on that release.
Don't delete or move an existing tag.

## Signing key

- Every release must be signed with the **same key**, or it won't install over the
  previous version.
- The key lives in `android/keystore/` (`pink-photobooth.keystore` + `keystore.properties`
  with the password). This folder is **git-ignored**: it's only on the owner's laptop and in
  their backup. Never commit it, paste it, or print the password.
- GitHub Actions gets the key from the repo secrets `ANDROID_KEYSTORE_BASE64`,
  `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
- Never generate a new key for this app. If the key is lost, existing installs can't be updated.

## Notes

- App id: `com.sreejadas.pinkphotobooth`. Don't change it (that would make a separate app).
- Local test builds: Android Studio's Run ▶ (debug), or Build → Generate Signed App Bundle /
  APK, which signs with the key above automatically.
