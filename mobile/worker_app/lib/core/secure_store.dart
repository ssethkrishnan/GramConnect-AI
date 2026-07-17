import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Plan section 7: "Local encrypted offline storage" for the worker app -
/// both the session token and the pending-sync queue (which can contain
/// GPS coordinates) go through flutter_secure_storage rather than plain
/// SharedPreferences.
class SecureStore {
  const SecureStore();

  static const _storage = FlutterSecureStorage();
  static const _tokenKey = 'gc_worker_token';
  static const _queueKey = 'gc_worker_sync_queue';

  Future<String?> readToken() => _storage.read(key: _tokenKey);

  Future<void> saveToken(String token) => _storage.write(key: _tokenKey, value: token);

  Future<void> clearToken() => _storage.delete(key: _tokenKey);

  Future<List<Map<String, dynamic>>> readQueue() async {
    final raw = await _storage.read(key: _queueKey);
    if (raw == null || raw.isEmpty) return [];
    final decoded = jsonDecode(raw) as List<dynamic>;
    return decoded.cast<Map<String, dynamic>>();
  }

  Future<void> writeQueue(List<Map<String, dynamic>> queue) {
    return _storage.write(key: _queueKey, value: jsonEncode(queue));
  }
}
