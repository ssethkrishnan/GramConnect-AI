import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../widgets/status_chip.dart';
import 'complaints_provider.dart';

class MyComplaintsScreen extends ConsumerWidget {
  const MyComplaintsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final complaintsAsync = ref.watch(myComplaintsProvider);

    return Scaffold(
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push('/complaints/new'),
        icon: const Icon(Icons.add),
        label: const Text('New complaint'),
      ),
      body: RefreshIndicator(
        onRefresh: () => ref.refresh(myComplaintsProvider.future),
        child: complaintsAsync.when(
          data: (complaints) {
            if (complaints.isEmpty) {
              return ListView(
                children: const [
                  Padding(
                    padding: EdgeInsets.all(48),
                    child: Center(child: Text('You have not filed any complaints yet.')),
                  ),
                ],
              );
            }
            return ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: complaints.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, index) {
                final complaint = complaints[index];
                return Card(
                  child: ListTile(
                    title: Text(complaint.title),
                    subtitle: Text(
                      '${complaint.category} · ${DateFormat.yMMMd().format(complaint.createdAt)}',
                    ),
                    trailing: StatusChip(status: complaint.lifecycleStatus),
                    onTap: () => context.push('/complaints/${complaint.id}'),
                  ),
                );
              },
            );
          },
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (error, _) => Center(child: Text('Could not load complaints: $error')),
        ),
      ),
    );
  }
}
