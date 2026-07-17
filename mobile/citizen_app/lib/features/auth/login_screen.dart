import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'auth_controller.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _panchayatController = TextEditingController();
  final _phoneController = TextEditingController();
  final _otpController = TextEditingController();
  String _language = 'ta';
  bool _submitting = false;

  @override
  void dispose() {
    _panchayatController.dispose();
    _phoneController.dispose();
    _otpController.dispose();
    super.dispose();
  }

  Future<void> _handleRequestOtp() async {
    setState(() => _submitting = true);
    final ok = await ref.read(authControllerProvider.notifier).requestOtp(
          phone: _phoneController.text.trim(),
          panchayatCode: _panchayatController.text.trim(),
        );
    if (mounted) setState(() => _submitting = false);
    if (!ok && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(ref.read(authControllerProvider).error ?? 'Could not send OTP')),
      );
    }
  }

  Future<void> _handleVerifyOtp() async {
    setState(() => _submitting = true);
    final ok = await ref.read(authControllerProvider.notifier).verifyOtp(
          phone: _phoneController.text.trim(),
          panchayatCode: _panchayatController.text.trim(),
          otp: _otpController.text.trim(),
        );
    if (mounted) setState(() => _submitting = false);
    if (ok && mounted) {
      context.go('/home');
    } else if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(ref.read(authControllerProvider).error ?? 'Incorrect OTP')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authControllerProvider);
    final otpSent = authState.status == AuthStatus.otpSent;

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                'GramConnect',
                style: Theme.of(context).textTheme.headlineMedium,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Text(
                _language == 'ta' ? 'உங்கள் ஊராட்சி சேவைகள்' : 'Your panchayat services',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 24),
              SegmentedButton<String>(
                segments: const [
                  ButtonSegment(value: 'ta', label: Text('தமிழ்')),
                  ButtonSegment(value: 'en', label: Text('English')),
                ],
                selected: {_language},
                onSelectionChanged: (selection) => setState(() => _language = selection.first),
              ),
              const SizedBox(height: 24),
              if (!otpSent) ...[
                TextField(
                  controller: _panchayatController,
                  decoration: const InputDecoration(
                    labelText: 'Panchayat code',
                    hintText: 'TN-VLR-001',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _phoneController,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'Mobile number',
                    hintText: '+919876543210',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 20),
                FilledButton(
                  onPressed: _submitting ? null : _handleRequestOtp,
                  child: Text(_submitting ? 'Sending…' : 'Send OTP'),
                ),
              ] else ...[
                if (authState.devOtp != null)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Text(
                      'Dev OTP: ${authState.devOtp}',
                      style: const TextStyle(color: Colors.orange, fontWeight: FontWeight.bold),
                      textAlign: TextAlign.center,
                    ),
                  ),
                TextField(
                  controller: _otpController,
                  keyboardType: TextInputType.number,
                  maxLength: 6,
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 24, letterSpacing: 8),
                  decoration: const InputDecoration(counterText: '', border: OutlineInputBorder()),
                ),
                const SizedBox(height: 12),
                FilledButton(
                  onPressed: _submitting ? null : _handleVerifyOtp,
                  child: Text(_submitting ? 'Verifying…' : 'Verify & continue'),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
