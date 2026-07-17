# GramConnect Worker App (Phase 1)

Flutter app implementing plan section 7's worker screens: login + assigned
work list, work-order detail, start work, add photo/location evidence,
complete or report blockage, and offline synchronization status - talking
to the [backend](../../backend) API.

> **Verified with Flutter 3.44.6 (stable):** `flutter pub get`, `flutter
> analyze` (0 issues) and `flutter test` (widget smoke test boots the app to
> the login screen) all pass. Not run through `flutter run` against a real
> device/emulator, and the offline sync queue's interaction with the backend
> is untested end-to-end - see "Known gaps" below.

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

## How offline sync works

Every status update or evidence submission is written to an encrypted local
queue (`flutter_secure_storage`, see `core/secure_store.dart`) **before**
any network call - so a dropped connection or a killed app never loses the
worker's action:

1. `SyncQueueController.enqueue()` (`features/sync/sync_queue_controller.dart`)
   appends a `PendingAction` with a client-generated `clientRef` UUID,
   persists the queue, then attempts an immediate flush.
2. `connectivityProvider` (via `connectivity_plus`) triggers `flush()`
   automatically whenever the device regains a network path.
3. Each flushed action sends its `clientRef` to the backend
   (`PATCH /work-orders/:id/status`, `POST /work-orders/:id/evidence`),
   which the backend uses to de-duplicate retried requests - see
   `backend/src/modules/work-orders/work-orders.service.ts`. A retry after
   a half-completed sync never creates a duplicate status update or
   check-in.
4. A 4xx response (bad data, invalid transition) drops the action instead
   of retrying forever; anything else (timeout, 5xx, no connection) stays
   queued.

The sync status screen (`features/sync/sync_status_screen.dart`) shows
online/offline state, the pending queue, and a manual "Sync now" button.

## Known gaps / follow-ups

- **Optimistic UI:** work-order status shown in the list/detail screens
  comes from the last successful server fetch, not the local pending
  queue - so a status change made offline won't visually update until it
  syncs and the list is refetched. Overlaying `SyncQueueController`'s
  pending actions onto `myWorkOrdersProvider` is the natural next step.
- **Photo upload:** `image_picker` captures and compresses (`imageQuality:
  70`) a local file, but it is not yet uploaded to object storage - the
  evidence payload's `photoStorageKey` is left null. Wire this once the
  backend's S3 upload flow lands.
- Same `build_runner`-free StateNotifier approach as the citizen app, for
  the same reason (no Flutter SDK available to run codegen here).

## Structure

```
lib/
  core/            API client (dio), encrypted session/queue storage, constants
  models/          WorkOrder, PendingAction, CurrentUser
  providers.dart   API client, connectivity stream
  features/
    auth/          OTP login + AuthController
    worklist/      Assigned work list
    detail/        Work order detail - start / complete / report blockage
    evidence/      GPS + photo capture, queued for sync
    sync/          SyncQueueController (the offline queue) + status screen
  app.dart         MaterialApp.router + go_router routes/redirects
  main.dart        Entry point
```
