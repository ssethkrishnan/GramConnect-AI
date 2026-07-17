class CurrentUser {
  const CurrentUser({required this.id, required this.phone, required this.roles});

  factory CurrentUser.fromJson(Map<String, dynamic> json) => CurrentUser(
        id: json['id'] as String,
        phone: json['phone'] as String,
        roles: (json['roles'] as List<dynamic>? ?? []).cast<String>(),
      );

  final String id;
  final String phone;
  final List<String> roles;
}
