import 'package:flutter/material.dart';

const _statusColors = <String, Color>{
  'submitted': Colors.grey,
  'acknowledged': Colors.blue,
  'assigned': Colors.indigo,
  'in_progress': Colors.orange,
  'pending_verification': Colors.purple,
  'closed': Colors.green,
  'reopened': Colors.red,
};

class StatusChip extends StatelessWidget {
  const StatusChip({super.key, required this.status});

  final String status;

  @override
  Widget build(BuildContext context) {
    final color = _statusColors[status] ?? Colors.grey;
    return Chip(
      label: Text(
        status.replaceAll('_', ' '),
        style: const TextStyle(fontSize: 11, color: Colors.white),
      ),
      backgroundColor: color,
      visualDensity: VisualDensity.compact,
      materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
    );
  }
}
