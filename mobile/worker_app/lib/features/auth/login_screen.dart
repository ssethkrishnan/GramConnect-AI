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
  bool _submitting = false;

  @override
  void dispose() {
    _panchayatController.dispose();
    _phoneController.dispose();
    _otpController.dispose();
    super.dispose();
  }

  Future<void> _requestOtp() async {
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

  Future<void> _verifyOtp() async {
    setState(() => _submitting = true);
    final ok = await ref.read(authControllerProvider.notifier).verifyOtp(
          phone: _phoneController.text.trim(),
          panchayatCode: _panchayatController.text.trim(),
          otp: _otpController.text.trim(),
        );
    if (mounted) setState(() => _submitting = false);
    if (ok && mounted) {
      context.go('/worklist');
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
              Icon(Icons.engineering_outlined, size: 56, color: Theme.of(context).colorScheme.primary),
              const SizedBox(height: 8),
              Text(
                'GramConnect Worker',
                style: Theme.of(context).textTheme.headlineSmall,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              if (!otpSent) ...[
                TextField(
                  controller: _panchayatController,
                  decoration: const InputDecoration(
                    labelText: 'Panchayat code',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _phoneController,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'Mobile number',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 20),
                FilledButton(
                  onPressed: _submitting ? null : _requestOtp,
                  child: Text(_submitting ? 'Sending…' : 'Send OTP'),
                ),
              ] else ...[
                if (authState.devOtp != null)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Text(
                      'Dev OTP: ${authState.devOtp}',
                      textAlign: TextAlign.center,
                      style: const TextStyle(color: Colors.orange, fontWeight: FontWeight.bold),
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
                  onPressed: _submitting ? null : _verifyOtp,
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
