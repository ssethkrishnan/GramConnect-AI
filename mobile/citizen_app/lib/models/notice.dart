class Notice {
  const Notice({
    required this.id,
    required this.category,
    required this.status,
    required this.isEmergency,
    required this.createdAt,
  });

  factory Notice.fromJson(Map<String, dynamic> json) => Notice(
        id: json['id'] as String,
        category: json['category'] as String,
        status: json['status'] as String,
        isEmergency: json['isEmergency'] as bool? ?? false,
        createdAt: DateTime.parse(json['createdAt'] as String),
      );

  final String id;
  final String category;
  final String status;
  final bool isEmergency;
  final DateTime createdAt;
}

class NoticeTranslation {
  const NoticeTranslation({required this.language, required this.title, required this.body});

  factory NoticeTranslation.fromJson(Map<String, dynamic> json) => NoticeTranslation(
        language: json['language'] as String,
        title: json['title'] as String,
        body: json['body'] as String,
      );

  final String language;
  final String title;
  final String body;
}
