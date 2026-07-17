import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/session.dart';
import '../auth/auth_controller.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  String _language = 'ta';
  bool _pushEnabled = true;
  bool _smsFallback = true;

  @override
  void initState() {
    super.initState();
    SessionStore().readLanguage().then((value) {
      if (mounted) setState(() => _language = value);
    });
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(authControllerProvider).user;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        ListTile(
          leading: const CircleAvatar(child: Icon(Icons.person)),
          title: Text(user?.phone ?? '—'),
          subtitle: Text(user?.roles.join(', ') ?? ''),
        ),
        const Divider(height: 32),
        Text('Language', style: Theme.of(context).textTheme.titleSmall),
        SegmentedButton<String>(
          segments: const [
            ButtonSegment(value: 'ta', label: Text('தமிழ்')),
            ButtonSegment(value: 'en', label: Text('English')),
          ],
          selected: {_language},
          onSelectionChanged: (selection) async {
            final value = selection.first;
            setState(() => _language = value);
            await SessionStore().saveLanguage(value);
          },
        ),
        const Divider(height: 32),
        Text('Notifications', style: Theme.of(context).textTheme.titleSmall),
        SwitchListTile(
          title: const Text('Push notifications'),
          value: _pushEnabled,
          onChanged: (value) => setState(() => _pushEnabled = value),
        ),
        SwitchListTile(
          title: const Text('SMS fallback when offline'),
          subtitle: const Text('Used automatically where push is unavailable'),
          value: _smsFallback,
          onChanged: (value) => setState(() => _smsFallback = value),
        ),
        const Divider(height: 32),
        OutlinedButton.icon(
          onPressed: () async {
            await ref.read(authControllerProvider.notifier).signOut();
            if (context.mounted) context.go('/login');
          },
          icon: const Icon(Icons.logout),
          label: const Text('Sign out'),
        ),
      ],
    );
  }
}
