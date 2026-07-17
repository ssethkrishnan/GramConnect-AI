import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../widgets/sync_badge.dart';
import '../auth/auth_controller.dart';
import 'work_orders_provider.dart';

const _statusColors = <String, Color>{
  'pending': Colors.grey,
  'in_progress': Colors.orange,
  'blocked': Colors.red,
  'completed': Colors.green,
};

class WorkListScreen extends ConsumerWidget {
  const WorkListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final workOrdersAsync = ref.watch(myWorkOrdersProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('My work orders'),
        actions: [
          IconButton(
            icon: const SyncBadge(),
            tooltip: 'Sync status',
            onPressed: () => context.push('/sync'),
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () async {
              await ref.read(authControllerProvider.notifier).signOut();
              if (context.mounted) context.go('/login');
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => ref.refresh(myWorkOrdersProvider.future),
        child: workOrdersAsync.when(
          data: (workOrders) {
            if (workOrders.isEmpty) {
              return ListView(
                children: const [
                  Padding(
                    padding: EdgeInsets.all(48),
                    child: Center(child: Text('No work orders assigned right now.')),
                  ),
                ],
              );
            }
            return ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: workOrders.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, index) {
                final workOrder = workOrders[index];
                return Card(
                  child: ListTile(
                    leading: CircleAvatar(
                      backgroundColor: _statusColors[workOrder.status] ?? Colors.grey,
                      child: const Icon(Icons.build_outlined, color: Colors.white, size: 18),
                    ),
                    title: Text(
                      workOrder.instructions,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    subtitle: Text(
                      workOrder.dueAt != null
                          ? 'Due ${DateFormat.yMMMd().format(workOrder.dueAt!)}'
                          : workOrder.status.replaceAll('_', ' '),
                    ),
                    onTap: () => context.push('/worklist/${workOrder.id}'),
                  ),
                );
              },
            );
          },
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (error, _) => Center(child: Text('Could not load work orders: $error')),
        ),
      ),
    );
  }
}
