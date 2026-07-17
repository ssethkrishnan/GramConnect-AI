import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import '../../models/complaint.dart';
import '../../providers.dart';
import 'complaints_provider.dart';

const _categories = ['water_supply', 'roads', 'streetlight', 'sanitation', 'other'];

class CreateComplaintScreen extends ConsumerStatefulWidget {
  const CreateComplaintScreen({super.key});

  @override
  ConsumerState<CreateComplaintScreen> createState() => _CreateComplaintScreenState();
}

class _CreateComplaintScreenState extends ConsumerState<CreateComplaintScreen> {
  late ComplaintDraft _draft;
  bool _loadingDraft = true;
  bool _fetchingLocation = false;
  bool _submitting = false;

  @override
  void initState() {
    super.initState();
    _draft = ComplaintDraft(category: _categories.first);
    _loadDraft();
  }

  Future<void> _loadDraft() async {
    final saved = await ref.read(complaintDraftStoreProvider).load();
    if (!mounted) return;
    setState(() {
      if (!saved.isEmpty) _draft = saved;
      _loadingDraft = false;
    });
  }

  Future<void> _persistDraft() => ref.read(complaintDraftStoreProvider).save(_draft);

  Future<void> _captureLocation() async {
    setState(() => _fetchingLocation = true);
    try {
      final permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        await Geolocator.requestPermission();
      }
      final position = await Geolocator.getCurrentPosition();
      setState(() {
        _draft.latitude = position.latitude;
        _draft.longitude = position.longitude;
      });
      await _persistDraft();
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Could not get location: $error')));
      }
    } finally {
      if (mounted) setState(() => _fetchingLocation = false);
    }
  }

  Future<void> _pickPhoto() async {
    final picker = ImagePicker();
    // maxWidth keeps the upload small on low-bandwidth connections (plan
    // section 7). Full compression/upload to object storage is a backend
    // follow-up - see backend/README.md.
    final photo = await picker.pickImage(source: ImageSource.camera, maxWidth: 1280);
    if (photo == null) return;
    setState(() => _draft.photoPath = photo.path);
    await _persistDraft();
  }

  Future<void> _submit() async {
    if (_draft.title.isEmpty || _draft.description.isEmpty) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Title and description are required')));
      return;
    }
    setState(() => _submitting = true);
    try {
      final api = ref.read(apiClientProvider);
      await api.post('/complaints', {
        'category': _draft.category,
        'title': _draft.title,
        'description': _draft.description,
        if (_draft.latitude != null) 'latitude': _draft.latitude,
        if (_draft.longitude != null) 'longitude': _draft.longitude,
      });
      await ref.read(complaintDraftStoreProvider).clear();
      ref.invalidate(myComplaintsProvider);
      if (mounted) context.pop();
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Could not submit complaint: $error')));
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loadingDraft) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    return Scaffold(
      appBar: AppBar(title: const Text('New complaint')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          DropdownButtonFormField<String>(
            initialValue: _draft.category.isEmpty ? _categories.first : _draft.category,
            decoration: const InputDecoration(labelText: 'Category', border: OutlineInputBorder()),
            items: _categories
                .map((category) => DropdownMenuItem(value: category, child: Text(category)))
                .toList(),
            onChanged: (value) {
              setState(() => _draft.category = value ?? _categories.first);
              _persistDraft();
            },
          ),
          const SizedBox(height: 12),
          TextFormField(
            initialValue: _draft.title,
            decoration: const InputDecoration(labelText: 'Title', border: OutlineInputBorder()),
            onChanged: (value) {
              _draft.title = value;
              _persistDraft();
            },
          ),
          const SizedBox(height: 12),
          TextFormField(
            initialValue: _draft.description,
            maxLines: 4,
            decoration:
                const InputDecoration(labelText: 'Description', border: OutlineInputBorder()),
            onChanged: (value) {
              _draft.description = value;
              _persistDraft();
            },
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: _fetchingLocation ? null : _captureLocation,
            icon: const Icon(Icons.my_location),
            label: Text(
              _draft.latitude != null
                  ? 'Location captured (${_draft.latitude!.toStringAsFixed(4)}, ${_draft.longitude!.toStringAsFixed(4)})'
                  : 'Attach current location',
            ),
          ),
          const SizedBox(height: 8),
          OutlinedButton.icon(
            onPressed: _pickPhoto,
            icon: const Icon(Icons.camera_alt_outlined),
            label: Text(_draft.photoPath != null ? 'Photo attached' : 'Add a photo'),
          ),
          const SizedBox(height: 24),
          FilledButton(
            onPressed: _submitting ? null : _submit,
            child: Text(_submitting ? 'Submitting…' : 'Submit complaint'),
          ),
        ],
      ),
    );
  }
}
