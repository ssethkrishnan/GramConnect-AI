class WorkOrder {
  const WorkOrder({
    required this.id,
    required this.instructions,
    required this.status,
    this.complaintId,
    this.assetId,
    this.dueAt,
  });

  factory WorkOrder.fromJson(Map<String, dynamic> json) => WorkOrder(
        id: json['id'] as String,
        instructions: json['instructions'] as String,
        status: json['status'] as String,
        complaintId: json['complaintId'] as String?,
        assetId: json['assetId'] as String?,
        dueAt: json['dueAt'] != null ? DateTime.parse(json['dueAt'] as String) : null,
      );

  final String id;
  final String instructions;
  final String status;
  final String? complaintId;
  final String? assetId;
  final DateTime? dueAt;
}
