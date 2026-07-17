import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../features/sync/sync_queue_controller.dart';

/// Small app-bar indicator: how many actions are still waiting to reach
/// the server, and whether a flush is in progress right now.
class SyncBadge extends ConsumerWidget {
  const SyncBadge({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final syncState = ref.watch(syncQueueProvider);
    final count = syncState.pending.length;

    if (syncState.syncing) {
      return const Padding(
        padding: EdgeInsets.symmetric(horizontal: 12),
        child: SizedBox(
          width: 18,
          height: 18,
          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
        ),
      );
    }

    if (count == 0) {
      return const Padding(
        padding: EdgeInsets.symmetric(horizontal: 12),
        child: Icon(Icons.cloud_done_outlined),
      );
    }

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 8),
      child: Chip(
        avatar: const Icon(Icons.cloud_upload_outlined, size: 16, color: Colors.white),
        label: Text('$count pending', style: const TextStyle(color: Colors.white, fontSize: 12)),
        backgroundColor: Colors.orange,
        visualDensity: VisualDensity.compact,
      ),
    );
  }
}
