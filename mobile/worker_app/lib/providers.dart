import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/api_client.dart';
import 'core/secure_store.dart';

final secureStoreProvider = Provider<SecureStore>((ref) => const SecureStore());

final apiClientProvider = Provider<ApiClient>((ref) {
  return ApiClient(ref.watch(secureStoreProvider));
});

/// True when the device currently has any network path (wifi/mobile/etc).
/// Used to gate automatic sync attempts and to drive the "pending upload"
/// vs "synced" indicator in the UI (plan section 7).
final connectivityProvider = StreamProvider<bool>((ref) {
  return Connectivity()
      .onConnectivityChanged
      .map((results) => results.any((result) => result != ConnectivityResult.none));
});
