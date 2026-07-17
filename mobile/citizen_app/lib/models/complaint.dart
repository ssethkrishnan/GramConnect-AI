class Complaint {
  const Complaint({
    required this.id,
    required this.title,
    required this.category,
    required this.description,
    required this.lifecycleStatus,
    required this.createdAt,
    this.latitude,
    this.longitude,
  });

  factory Complaint.fromJson(Map<String, dynamic> json) => Complaint(
        id: json['id'] as String,
        title: json['title'] as String,
        category: json['category'] as String,
        description: json['description'] as String,
        lifecycleStatus: json['lifecycleStatus'] as String,
        createdAt: DateTime.parse(json['createdAt'] as String),
        latitude: (json['latitude'] as num?)?.toDouble(),
        longitude: (json['longitude'] as num?)?.toDouble(),
      );

  final String id;
  final String title;
  final String category;
  final String description;
  final String lifecycleStatus;
  final DateTime createdAt;
  final double? latitude;
  final double? longitude;
}

class ComplaintEvent {
  const ComplaintEvent({
    required this.toStatus,
    required this.createdAt,
    this.note,
  });

  factory ComplaintEvent.fromJson(Map<String, dynamic> json) => ComplaintEvent(
        toStatus: json['toStatus'] as String,
        createdAt: DateTime.parse(json['createdAt'] as String),
        note: json['note'] as String?,
      );

  final String toStatus;
  final DateTime createdAt;
  final String? note;
}

/// A complaint the citizen has started filling in but not submitted yet -
/// persisted locally so a dropped connection doesn't lose the draft
/// (plan section 7: "Save incomplete complaint locally").
class ComplaintDraft {
  ComplaintDraft({
    this.category = '',
    this.title = '',
    this.description = '',
    this.latitude,
    this.longitude,
    this.photoPath,
  });

  factory ComplaintDraft.fromJson(Map<String, dynamic> json) => ComplaintDraft(
        category: json['category'] as String? ?? '',
        title: json['title'] as String? ?? '',
        description: json['description'] as String? ?? '',
        latitude: (json['latitude'] as num?)?.toDouble(),
        longitude: (json['longitude'] as num?)?.toDouble(),
        photoPath: json['photoPath'] as String?,
      );

  String category;
  String title;
  String description;
  double? latitude;
  double? longitude;
  String? photoPath;

  Map<String, dynamic> toJson() => {
        'category': category,
        'title': title,
        'description': description,
        'latitude': latitude,
        'longitude': longitude,
        'photoPath': photoPath,
      };

  bool get isEmpty => category.isEmpty && title.isEmpty && description.isEmpty;
}
