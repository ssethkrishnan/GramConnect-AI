import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:uuid/uuid.dart';
import '../../models/pending_action.dart';
import '../../models/work_order.dart';
import '../../widgets/sync_badge.dart';
import '../sync/sync_queue_controller.dart';
import '../worklist/work_orders_provider.dart';

const _uuid = Uuid();

class WorkOrderDetailScreen extends ConsumerWidget {
  const WorkOrderDetailScreen({super.key, required this.workOrderId});

  final String workOrderId;

  Future<void> _updateStatus(
    WidgetRef ref,
    BuildContext context,
    String status, {
    String? note,
  }) async {
    await ref.read(syncQueueProvider.notifier).enqueue(
          PendingAction(
            clientRef: _uuid.v4(),
            type: PendingActionType.statusUpdate,
            workOrderId: workOrderId,
            payload: {
              'status': status,
              'occurredAt': DateTime.now().toIso8601String(),
              if (note != null) 'note': note,
            },
            createdAt: DateTime.now(),
          ),
        );
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Saved locally - will sync when online')),
      );
      ref.invalidate(myWorkOrdersProvider);
    }
  }

  Future<void> _reportBlockage(BuildContext context, WidgetRef ref) async {
    final note = await showDialog<String>(
      context: context,
      builder: (context) {
        final controller = TextEditingController();
        return AlertDialog(
          title: const Text('Report blockage'),
          content: TextField(
            controller: controller,
            decoration: const InputDecoration(hintText: 'What is blocking this task?'),
            maxLines: 3,
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
            FilledButton(
              onPressed: () => Navigator.pop(context, controller.text),
              child: const Text('Report'),
            ),
          ],
        );
      },
    );
    if (note != null && note.isNotEmpty && context.mounted) {
      await _updateStatus(ref, context, 'blocked', note: note);
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final workOrdersAsync = ref.watch(myWorkOrdersProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Work order'), actions: const [SyncBadge()]),
      body: workOrdersAsync.when(
        data: (workOrders) {
          final matches = workOrders.where((item) => item.id == workOrderId);
          final WorkOrder? workOrder = matches.isEmpty ? null : matches.first;
          if (workOrder == null) {
            return const Center(child: Text('Work order not found'));
          }
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(workOrder.instructions, style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 8),
              Chip(label: Text(workOrder.status.replaceAll('_', ' '))),
              const SizedBox(height: 24),
              if (workOrder.status == 'pending')
                FilledButton.icon(
                  onPressed: () => _updateStatus(ref, context, 'in_progress'),
                  icon: const Icon(Icons.play_arrow),
                  label: const Text('Start work'),
                ),
              if (workOrder.status == 'in_progress') ...[
                FilledButton.icon(
                  onPressed: () => context.push('/worklist/$workOrderId/evidence'),
                  icon: const Icon(Icons.camera_alt_outlined),
                  label: const Text('Add photo / location evidence'),
                ),
                const SizedBox(height: 8),
                FilledButton.icon(
                  onPressed: () => _updateStatus(ref, context, 'completed'),
                  icon: const Icon(Icons.check_circle_outline),
                  label: const Text('Mark complete'),
                ),
                const SizedBox(height: 8),
                OutlinedButton.icon(
                  onPressed: () => _reportBlockage(context, ref),
                  icon: const Icon(Icons.report_problem_outlined),
                  label: const Text('Report blockage'),
                ),
              ],
              if (workOrder.status == 'completed')
                const Text('This task is complete.', style: TextStyle(color: Colors.green)),
              if (workOrder.status == 'blocked')
                FilledButton.icon(
                  onPressed: () => _updateStatus(ref, context, 'in_progress'),
                  icon: const Icon(Icons.refresh),
                  label: const Text('Resume work'),
                ),
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => Center(child: Text('Could not load work order: $error')),
      ),
    );
  }
}
