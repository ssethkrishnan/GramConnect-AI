class GovAsset {
  const GovAsset({
    required this.id,
    required this.name,
    required this.category,
    this.latitude,
    this.longitude,
  });

  factory GovAsset.fromJson(Map<String, dynamic> json) {
    final location = json['location'] as Map<String, dynamic>?;
    return GovAsset(
      id: json['id'] as String,
      name: json['name'] as String,
      category: json['category'] as String,
      latitude: (location?['latitude'] as num?)?.toDouble(),
      longitude: (location?['longitude'] as num?)?.toDouble(),
    );
  }

  final String id;
  final String name;
  final String category;
  final double? latitude;
  final double? longitude;
}
