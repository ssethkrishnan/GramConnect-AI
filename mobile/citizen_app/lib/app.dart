import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'features/auth/auth_controller.dart';
import 'features/auth/login_screen.dart';
import 'features/complaints/complaint_detail_screen.dart';
import 'features/complaints/create_complaint_screen.dart';
import 'features/home/home_screen.dart';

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
      if (signedIn && onLogin) return '/home';
      return null;
    },
    routes: [
      GoRoute(path: '/login', builder: (context, state) => const LoginScreen()),
      GoRoute(path: '/home', builder: (context, state) => const HomeScreen()),
      GoRoute(
        path: '/complaints/new',
        builder: (context, state) => const CreateComplaintScreen(),
      ),
      GoRoute(
        path: '/complaints/:id',
        builder: (context, state) =>
            ComplaintDetailScreen(complaintId: state.pathParameters['id']!),
      ),
    ],
  );
});

class GramConnectApp extends ConsumerWidget {
  const GramConnectApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(_routerProvider);

    return MaterialApp.router(
      title: 'GramConnect',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorSchemeSeed: const Color(0xFF1F8A4C),
        useMaterial3: true,
      ),
      routerConfig: router,
    );
  }
}
