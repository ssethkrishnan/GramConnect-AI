# GramConnect Citizen App (Phase 1)

Flutter app implementing plan section 7's citizen screens: language/OTP login,
home dashboard (notice feed / complaints / map / profile tabs), create
complaint, my complaints, complaint detail + timeline + feedback, and the
asset/public information map - talking to the [backend](../../backend) API.

> **Verified with Flutter 3.44.6 (stable):** `flutter pub get`, `flutter
> analyze` (0 issues) and `flutter test` (widget smoke test boots the app to
> the login screen) all pass. Not run through `flutter run` against a real
> device/emulator, and the backend integration itself is untested end-to-end
> - see "Known gaps" below.

## First-time setup

The `android/` and `ios/` platform folders are committed (generated via
`flutter create .`, Linux/macOS/Windows/web targets were dropped since Phase
1 only ships mobile apps):

```bash
flutter pub get
flutter analyze
flutter test
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1
```

`10.0.2.2` is the Android emulator's alias for the host machine's
`localhost`; use your LAN IP for a physical device, or `localhost` for iOS
simulator.

## Structure

```
lib/
  core/            API client (dio), session storage (JWT + language), constants
  models/          Plain Dart classes mirroring backend DTOs
  providers.dart   Riverpod providers for the API client / session store
  features/
    auth/          OTP login screen + AuthController (StateNotifier)
    home/          Bottom-nav shell (Notices / Complaints / Map / Profile)
    notices/       Notice feed + detail bottom sheet
    complaints/    Create (with local draft persistence), list, detail + timeline + feedback
    assets/        Map view (flutter_map + OpenStreetMap tiles)
    profile/       Language + notification prefs, sign out
  app.dart         MaterialApp.router + go_router routes/redirects
  main.dart        Entry point
```

## Known gaps / follow-ups

- **Offline draft only for complaint creation.** Full offline queueing
  (submit while offline, sync later) is the worker app's job in Phase 1
  per the plan - the citizen app assumes connectivity to submit.
- **Photo upload is not wired to object storage.** `image_picker` captures
  a local file path; the backend's `complaint_media` entity expects a
  `storageKey` from an actual upload - add that call once the backend's S3
  wiring lands (see backend/README.md).
- **Push notifications** are not integrated (no Firebase setup) - the
  profile screen's toggle is a placeholder for that wiring.
- State management is a hand-rolled `StateNotifier`, not code-generated
  Riverpod, specifically so nothing here depends on `build_runner`, which
  could not be run in this environment.
