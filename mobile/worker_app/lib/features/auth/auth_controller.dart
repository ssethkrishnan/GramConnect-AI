import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api_client.dart';
import '../../core/secure_store.dart';
import '../../models/user.dart';
import '../../providers.dart';

enum AuthStatus { unknown, signedOut, otpSent, signedIn }

class AuthState {
  const AuthState({this.status = AuthStatus.unknown, this.user, this.devOtp, this.error});

  final AuthStatus status;
  final CurrentUser? user;
  final String? devOtp;
  final String? error;

  AuthState copyWith({AuthStatus? status, CurrentUser? user, String? devOtp, String? error}) {
    return AuthState(
      status: status ?? this.status,
      user: user ?? this.user,
      devOtp: devOtp,
      error: error,
    );
  }
}

class AuthController extends StateNotifier<AuthState> {
  AuthController(this._api, this._store) : super(const AuthState()) {
    _restore();
  }

  final ApiClient _api;
  final SecureStore _store;

  Future<void> _restore() async {
    final token = await _store.readToken();
    if (token == null) {
      state = state.copyWith(status: AuthStatus.signedOut);
      return;
    }
    try {
      final me = await _api.get('/me') as Map<String, dynamic>;
      state = state.copyWith(status: AuthStatus.signedIn, user: CurrentUser.fromJson(me));
    } catch (_) {
      await _store.clearToken();
      state = state.copyWith(status: AuthStatus.signedOut);
    }
  }

  Future<bool> requestOtp({required String phone, required String panchayatCode}) async {
    try {
      final result = await _api.post('/auth/request-otp', {
        'phone': phone,
        'panchayatCode': panchayatCode,
      });
      state = state.copyWith(status: AuthStatus.otpSent, devOtp: result['devOtp'] as String?);
      return true;
    } catch (error) {
      state = state.copyWith(error: error.toString());
      return false;
    }
  }

  Future<bool> verifyOtp({
    required String phone,
    required String panchayatCode,
    required String otp,
  }) async {
    try {
      final result = await _api.post('/auth/verify-otp', {
        'phone': phone,
        'panchayatCode': panchayatCode,
        'otp': otp,
      });
      await _store.saveToken(result['accessToken'] as String);
      final me = await _api.get('/me') as Map<String, dynamic>;
      state = state.copyWith(status: AuthStatus.signedIn, user: CurrentUser.fromJson(me));
      return true;
    } catch (error) {
      state = state.copyWith(error: error.toString());
      return false;
    }
  }

  Future<void> signOut() async {
    await _store.clearToken();
    state = const AuthState(status: AuthStatus.signedOut);
  }
}

final authControllerProvider = StateNotifierProvider<AuthController, AuthState>((ref) {
  return AuthController(ref.watch(apiClientProvider), ref.watch(secureStoreProvider));
});
