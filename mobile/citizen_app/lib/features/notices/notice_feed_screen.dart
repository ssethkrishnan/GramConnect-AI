import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'notices_provider.dart';

class NoticeFeedScreen extends ConsumerWidget {
  const NoticeFeedScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final noticesAsync = ref.watch(noticeFeedProvider);

    return RefreshIndicator(
      onRefresh: () => ref.refresh(noticeFeedProvider.future),
      child: noticesAsync.when(
        data: (notices) {
          if (notices.isEmpty) {
            return const _EmptyState();
          }
          return ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: notices.length,
            separatorBuilder: (_, __) => const SizedBox(height: 8),
            itemBuilder: (context, index) {
              final notice = notices[index];
              return Card(
                child: ListTile(
                  leading: Icon(
                    notice.isEmergency ? Icons.warning_amber : Icons.campaign_outlined,
                    color: notice.isEmergency ? Colors.red : null,
                  ),
                  title: Text(notice.category),
                  subtitle: Text(DateFormat.yMMMd().add_jm().format(notice.createdAt)),
                  onTap: () => _showDetail(context, ref, notice.id),
                ),
              );
            },
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => Center(child: Text('Could not load notices: $error')),
      ),
    );
  }

  void _showDetail(BuildContext context, WidgetRef ref, String noticeId) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (context) => Consumer(
        builder: (context, ref, _) {
          final detailAsync = ref.watch(noticeDetailProvider(noticeId));
          return Padding(
            padding: const EdgeInsets.all(20),
            child: detailAsync.when(
              data: (translations) => Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: translations
                    .map(
                      (translation) => Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(translation.title, style: Theme.of(context).textTheme.titleMedium),
                            const SizedBox(height: 4),
                            Text(translation.body),
                          ],
                        ),
                      ),
                    )
                    .toList(),
              ),
              loading: () => const SizedBox(
                height: 120,
                child: Center(child: CircularProgressIndicator()),
              ),
              error: (error, _) => Text('Could not load notice: $error'),
            ),
          );
        },
      ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  const _EmptyState();

  @override
  Widget build(BuildContext context) {
    return ListView(
      children: const [
        Padding(
          padding: EdgeInsets.all(48),
          child: Center(child: Text('No notices yet for your panchayat.')),
        ),
      ],
    );
  }
}
