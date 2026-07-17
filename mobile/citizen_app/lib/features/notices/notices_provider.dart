import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../models/notice.dart';
import '../../providers.dart';

final noticeFeedProvider = FutureProvider.autoDispose<List<Notice>>((ref) async {
  final api = ref.watch(apiClientProvider);
  final result = await api.get('/notices', query: {'pageSize': 50}) as Map<String, dynamic>;
  final items = result['items'] as List<dynamic>? ?? [];
  return items.map((item) => Notice.fromJson(item as Map<String, dynamic>)).toList();
});

final noticeDetailProvider =
    FutureProvider.autoDispose.family<List<NoticeTranslation>, String>((ref, noticeId) async {
  final api = ref.watch(apiClientProvider);
  final result = await api.get('/notices/$noticeId') as Map<String, dynamic>;
  final translations = result['translations'] as List<dynamic>? ?? [];
  return translations
      .map((item) => NoticeTranslation.fromJson(item as Map<String, dynamic>))
      .toList();
});
