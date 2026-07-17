enum PendingActionType { statusUpdate, evidence }

/// One queued mutation waiting to reach the backend. `clientRef` is sent
/// to the backend so a retried sync (flaky connectivity, app killed
/// mid-upload) never creates a duplicate status update or checkin -
/// mirrors the backend's `work_order_updates.client_ref` /
/// `worker_checkins.client_ref` idempotency keys.
class PendingAction {
  PendingAction({
    required this.clientRef,
    required this.type,
    required this.workOrderId,
    required this.payload,
    required this.createdAt,
    this.lastError,
  });

  factory PendingAction.fromJson(Map<String, dynamic> json) => PendingAction(
        clientRef: json['clientRef'] as String,
        type: PendingActionType.values.byName(json['type'] as String),
        workOrderId: json['workOrderId'] as String,
        payload: Map<String, dynamic>.from(json['payload'] as Map),
        createdAt: DateTime.parse(json['createdAt'] as String),
        lastError: json['lastError'] as String?,
      );

  final String clientRef;
  final PendingActionType type;
  final String workOrderId;
  final Map<String, dynamic> payload;
  final DateTime createdAt;
  String? lastError;

  Map<String, dynamic> toJson() => {
        'clientRef': clientRef,
        'type': type.name,
        'workOrderId': workOrderId,
        'payload': payload,
        'createdAt': createdAt.toIso8601String(),
        'lastError': lastError,
      };
}
