import 'package:shared_preferences/shared_preferences.dart';

/// Persists the JWT and language preference across app restarts.
/// Phase 1 keeps this simple (SharedPreferences); move the token to
/// flutter_secure_storage before handling real citizen data at scale.
class SessionStore {
  static const _tokenKey = 'gc_token';
  static const _languageKey = 'gc_language';

  Future<String?> readToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_tokenKey);
  }

  Future<void> saveToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
  }

  Future<void> clearToken() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
  }

  Future<String> readLanguage() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_languageKey) ?? 'ta';
  }

  Future<void> saveLanguage(String language) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_languageKey, language);
  }
}
