import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:uuid/uuid.dart';
import '../../models/pending_action.dart';
import '../sync/sync_queue_controller.dart';

const _uuid = Uuid();

class EvidenceCaptureScreen extends ConsumerStatefulWidget {
  const EvidenceCaptureScreen({super.key, required this.workOrderId});

  final String workOrderId;

  @override
  ConsumerState<EvidenceCaptureScreen> createState() => _EvidenceCaptureScreenState();
}

class _EvidenceCaptureScreenState extends ConsumerState<EvidenceCaptureScreen> {
  Position? _position;
  String? _photoPath;
  bool _fetchingLocation = false;
  bool _saving = false;

  Future<void> _captureLocation() async {
    setState(() => _fetchingLocation = true);
    try {
      final permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        await Geolocator.requestPermission();
      }
      final position = await Geolocator.getCurrentPosition();
      setState(() => _position = position);
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Could not get location: $error')));
      }
    } finally {
      if (mounted) setState(() => _fetchingLocation = false);
    }
  }

  Future<void> _capturePhoto() async {
    final picker = ImagePicker();
    // Compressed to keep uploads small over patchy rural connectivity
    // (plan section 7: "media compression before upload").
    final photo = await picker.pickImage(
      source: ImageSource.camera,
      maxWidth: 1280,
      imageQuality: 70,
    );
    if (photo != null) setState(() => _photoPath = photo.path);
  }

  Future<void> _save() async {
    if (_position == null) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Capture your location first')));
      return;
    }
    setState(() => _saving = true);
    await ref.read(syncQueueProvider.notifier).enqueue(
          PendingAction(
            clientRef: _uuid.v4(),
            type: PendingActionType.evidence,
            workOrderId: widget.workOrderId,
            payload: {
              'latitude': _position!.latitude,
              'longitude': _position!.longitude,
              'occurredAt': DateTime.now().toIso8601String(),
              // photoStorageKey stays null until the file above is
              // actually uploaded to object storage - see worker README.
            },
            createdAt: DateTime.now(),
          ),
        );
    if (mounted) {
      setState(() => _saving = false);
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Evidence saved - will sync when online')));
      context.pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Add evidence')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          OutlinedButton.icon(
            onPressed: _fetchingLocation ? null : _captureLocation,
            icon: const Icon(Icons.my_location),
            label: Text(
              _position != null
                  ? 'Location captured (${_position!.latitude.toStringAsFixed(4)}, ${_position!.longitude.toStringAsFixed(4)})'
                  : 'Capture current location',
            ),
          ),
          const SizedBox(height: 12),
          OutlinedButton.icon(
            onPressed: _capturePhoto,
            icon: const Icon(Icons.camera_alt_outlined),
            label: Text(_photoPath != null ? 'Photo captured' : 'Take a photo'),
          ),
          const SizedBox(height: 24),
          FilledButton(
            onPressed: _saving ? null : _save,
            child: Text(_saving ? 'Saving…' : 'Save evidence'),
          ),
        ],
      ),
    );
  }
}
