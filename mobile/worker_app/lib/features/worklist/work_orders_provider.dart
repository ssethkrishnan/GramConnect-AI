import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../models/work_order.dart';
import '../../providers.dart';

final myWorkOrdersProvider = FutureProvider.autoDispose<List<WorkOrder>>((ref) async {
  final api = ref.watch(apiClientProvider);
  final result = await api.get('/work-orders/my', query: {'pageSize': 50}) as Map<String, dynamic>;
  final items = result['items'] as List<dynamic>? ?? [];
  return items.map((item) => WorkOrder.fromJson(item as Map<String, dynamic>)).toList();
});
