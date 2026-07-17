import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'features/auth/auth_controller.dart';
import 'features/auth/login_screen.dart';
import 'features/detail/work_order_detail_screen.dart';
import 'features/evidence/evidence_capture_screen.dart';
import 'features/sync/sync_status_screen.dart';
import 'features/worklist/work_list_screen.dart';

// Rebuilding the router on every auth change is a scaffold-level
// simplification (loses in-app nav stack across sign-in/out); switch to
// GoRouter's `refreshListenable` if that stack needs to survive.
final _routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authControllerProvider);

  return GoRouter(
    initialLocation: '/login',
    redirect: (context, state) {
      final signedIn = authState.status == AuthStatus.signedIn;
      final onLogin = state.matchedLocation == '/login';
      if (authState.status == AuthStatus.unknown) return null;
      if (!signedIn && !onLogin) return '/login';
      if (signedIn && onLogin) return '/worklist';
      return null;
    },
    routes: [
      GoRoute(path: '/login', builder: (context, state) => const LoginScreen()),
      GoRoute(path: '/worklist', builder: (context, state) => const WorkListScreen()),
      GoRoute(
        path: '/worklist/:id',
        builder: (context, state) =>
            WorkOrderDetailScreen(workOrderId: state.pathParameters['id']!),
      ),
      GoRoute(
        path: '/worklist/:id/evidence',
        builder: (context, state) =>
            EvidenceCaptureScreen(workOrderId: state.pathParameters['id']!),
      ),
      GoRoute(path: '/sync', builder: (context, state) => const SyncStatusScreen()),
    ],
  );
});

class GramConnectWorkerApp extends ConsumerWidget {
  const GramConnectWorkerApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(_routerProvider);

    return MaterialApp.router(
      title: 'GramConnect Worker',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(colorSchemeSeed: const Color(0xFF1F5AA8), useMaterial3: true),
      routerConfig: router,
    );
  }
}
