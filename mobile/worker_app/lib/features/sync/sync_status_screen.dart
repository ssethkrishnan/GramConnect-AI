import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers.dart';
import 'sync_queue_controller.dart';

class SyncStatusScreen extends ConsumerWidget {
  const SyncStatusScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final syncState = ref.watch(syncQueueProvider);
    final connectivity = ref.watch(connectivityProvider);
    final online = connectivity.value ?? false;

    return Scaffold(
      appBar: AppBar(title: const Text('Sync status')),
      body: Column(
        children: [
          ListTile(
            leading: Icon(
              online ? Icons.wifi : Icons.wifi_off,
              color: online ? Colors.green : Colors.red,
            ),
            title: Text(online ? 'Online' : 'Offline'),
            subtitle: Text(
              syncState.pending.isEmpty
                  ? 'Everything is synced'
                  : '${syncState.pending.length} item(s) waiting to sync',
            ),
            trailing: FilledButton(
              onPressed: online && !syncState.syncing
                  ? () => ref.read(syncQueueProvider.notifier).flush()
                  : null,
              child: Text(syncState.syncing ? 'Syncing…' : 'Sync now'),
            ),
          ),
          const Divider(height: 1),
          Expanded(
            child: syncState.pending.isEmpty
                ? const Center(child: Text('Nothing pending upload.'))
                : ListView.builder(
                    itemCount: syncState.pending.length,
                    itemBuilder: (context, index) {
                      final action = syncState.pending[index];
                      return ListTile(
                        leading: Icon(
                          action.type.name == 'statusUpdate'
                              ? Icons.sync_outlined
                              : Icons.image_outlined,
                        ),
                        title: Text(
                          action.type.name == 'statusUpdate'
                              ? 'Status update - ${action.payload['status']}'
                              : 'Evidence upload',
                        ),
                        subtitle: Text(
                          'Work order ${action.workOrderId.substring(0, 8)} · '
                          '${DateFormat.yMMMd().add_jm().format(action.createdAt)}'
                          '${action.lastError != null ? '\nLast error: ${action.lastError}' : ''}',
                        ),
                        trailing: const Icon(Icons.cloud_upload_outlined, color: Colors.orange),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
