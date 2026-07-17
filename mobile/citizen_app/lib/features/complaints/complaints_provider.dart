import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../models/complaint.dart';
import '../../providers.dart';

final myComplaintsProvider = FutureProvider.autoDispose<List<Complaint>>((ref) async {
  final api = ref.watch(apiClientProvider);
  final result = await api.get('/complaints', query: {'pageSize': 50}) as Map<String, dynamic>;
  final items = result['items'] as List<dynamic>? ?? [];
  return items.map((item) => Complaint.fromJson(item as Map<String, dynamic>)).toList();
});

final complaintTimelineProvider =
    FutureProvider.autoDispose.family<List<ComplaintEvent>, String>((ref, complaintId) async {
  final api = ref.watch(apiClientProvider);
  final result = await api.get('/complaints/$complaintId/timeline') as List<dynamic>;
  return result.map((item) => ComplaintEvent.fromJson(item as Map<String, dynamic>)).toList();
});

const _draftPrefsKey = 'gc_complaint_draft';

/// Persists the in-progress complaint form so switching apps (to take a
/// photo) or losing connectivity mid-fill doesn't lose the citizen's work -
/// plan section 7: "Save incomplete complaint locally".
class ComplaintDraftStore {
  Future<ComplaintDraft> load() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_draftPrefsKey);
    if (raw == null) return ComplaintDraft();
    try {
      return ComplaintDraft.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      return ComplaintDraft();
    }
  }

  Future<void> save(ComplaintDraft draft) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_draftPrefsKey, jsonEncode(draft.toJson()));
  }

  Future<void> clear() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_draftPrefsKey);
  }
}

final complaintDraftStoreProvider = Provider((ref) => ComplaintDraftStore());
