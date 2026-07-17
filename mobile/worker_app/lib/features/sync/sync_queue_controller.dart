import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../../core/secure_store.dart';
import '../../models/pending_action.dart';
import '../../providers.dart';

class SyncState {
  const SyncState({this.pending = const [], this.syncing = false});

  final List<PendingAction> pending;
  final bool syncing;

  SyncState copyWith({List<PendingAction>? pending, bool? syncing}) {
    return SyncState(pending: pending ?? this.pending, syncing: syncing ?? this.syncing);
  }
}

/// Owns the offline queue: every status update / evidence submission is
/// written here first (so it survives app kill or a dropped connection),
/// then flushed to the backend opportunistically. Each queued item carries
/// a client-generated `clientRef` that the backend uses to de-duplicate
/// retried requests (plan section 7: "retry-safe synchronization").
class SyncQueueController extends StateNotifier<SyncState> {
  SyncQueueController(this._api, this._store) : super(const SyncState()) {
    _load();
  }

  final ApiClient _api;
  final SecureStore _store;

  Future<void> _load() async {
    final raw = await _store.readQueue();
    state = state.copyWith(pending: raw.map(PendingAction.fromJson).toList());
  }

  Future<void> _persist() => _store.writeQueue(state.pending.map((a) => a.toJson()).toList());

  Future<void> enqueue(PendingAction action) async {
    state = state.copyWith(pending: [...state.pending, action]);
    await _persist();
    unawaited(flush());
  }

  bool get hasPending => state.pending.isNotEmpty;

  Future<void> flush() async {
    if (state.syncing || state.pending.isEmpty) return;
    state = state.copyWith(syncing: true);

    final remaining = <PendingAction>[];
    for (final action in state.pending) {
      try {
        await _send(action);
      } on DioException catch (error) {
        final status = error.response?.statusCode;
        // 4xx means the backend rejected the request itself (bad data,
        // already-transitioned status) - retrying won't help, so drop it
        // rather than block the rest of the queue forever. Anything else
        // (timeout, no connection, 5xx) is transient - keep it queued.
        if (status != null && status >= 400 && status < 500) {
          action.lastError = error.message;
          continue;
        }
        remaining.add(action);
      }
    }

    state = state.copyWith(pending: remaining, syncing: false);
    await _persist();
  }

  Future<void> _send(PendingAction action) {
    switch (action.type) {
      case PendingActionType.statusUpdate:
        return _api.patch('/work-orders/${action.workOrderId}/status', {
          ...action.payload,
          'clientRef': action.clientRef,
        });
      case PendingActionType.evidence:
        return _api.post('/work-orders/${action.workOrderId}/evidence', {
          ...action.payload,
          'clientRef': action.clientRef,
        });
    }
  }
}

final syncQueueProvider = StateNotifierProvider<SyncQueueController, SyncState>((ref) {
  final controller = SyncQueueController(ref.watch(apiClientProvider), ref.watch(secureStoreProvider));

  // Flush as soon as connectivity returns.
  ref.listen(connectivityProvider, (previous, next) {
    if (next.value == true) {
      controller.flush();
    }
  });

  return controller;
});
