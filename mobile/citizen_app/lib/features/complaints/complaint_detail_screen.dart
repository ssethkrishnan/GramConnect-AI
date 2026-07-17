import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers.dart';
import '../../widgets/status_chip.dart';
import 'complaints_provider.dart';

class ComplaintDetailScreen extends ConsumerWidget {
  const ComplaintDetailScreen({super.key, required this.complaintId});

  final String complaintId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final complaintsAsync = ref.watch(myComplaintsProvider);
    final timelineAsync = ref.watch(complaintTimelineProvider(complaintId));

    return Scaffold(
      appBar: AppBar(title: const Text('Complaint details')),
      body: complaintsAsync.when(
        data: (complaints) {
          final matches = complaints.where((item) => item.id == complaintId);
          final complaint = matches.isEmpty ? null : matches.first;
          if (complaint == null) {
            return const Center(child: Text('Complaint not found'));
          }
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(complaint.title, style: Theme.of(context).textTheme.titleLarge),
                  ),
                  StatusChip(status: complaint.lifecycleStatus),
                ],
              ),
              const SizedBox(height: 8),
              Text(complaint.category, style: Theme.of(context).textTheme.bodySmall),
              const SizedBox(height: 12),
              Text(complaint.description),
              const SizedBox(height: 24),
              Text('Timeline', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              timelineAsync.when(
                data: (events) => Column(
                  children: events
                      .map(
                        (event) => ListTile(
                          contentPadding: EdgeInsets.zero,
                          leading: const Icon(Icons.circle, size: 12),
                          title: Text(event.toStatus.replaceAll('_', ' ')),
                          subtitle: Text(
                            DateFormat.yMMMd().add_jm().format(event.createdAt) +
                                (event.note != null ? '\n${event.note}' : ''),
                          ),
                        ),
                      )
                      .toList(),
                ),
                loading: () => const Padding(
                  padding: EdgeInsets.all(16),
                  child: Center(child: CircularProgressIndicator()),
                ),
                error: (error, _) => Text('Could not load timeline: $error'),
              ),
              if (complaint.lifecycleStatus == 'closed') ...[
                const SizedBox(height: 24),
                _FeedbackForm(complaintId: complaintId),
              ],
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (error, _) => Center(child: Text('Could not load complaint: $error')),
      ),
    );
  }
}

class _FeedbackForm extends ConsumerStatefulWidget {
  const _FeedbackForm({required this.complaintId});

  final String complaintId;

  @override
  ConsumerState<_FeedbackForm> createState() => _FeedbackFormState();
}

class _FeedbackFormState extends ConsumerState<_FeedbackForm> {
  int _rating = 5;
  bool _submitted = false;
  bool _submitting = false;

  Future<void> _submit() async {
    setState(() => _submitting = true);
    try {
      await ref.read(apiClientProvider).post('/complaints/${widget.complaintId}/feedback', {
        'rating': _rating,
      });
      if (mounted) setState(() => _submitted = true);
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Could not submit feedback: $error')));
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_submitted) {
      return const Text('Thanks for your feedback!');
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Rate this resolution', style: Theme.of(context).textTheme.titleMedium),
        Row(
          children: List.generate(
            5,
            (index) => IconButton(
              icon: Icon(index < _rating ? Icons.star : Icons.star_border, color: Colors.amber),
              onPressed: () => setState(() => _rating = index + 1),
            ),
          ),
        ),
        FilledButton(
          onPressed: _submitting ? null : _submit,
          child: Text(_submitting ? 'Submitting…' : 'Submit feedback'),
        ),
      ],
    );
  }
}
