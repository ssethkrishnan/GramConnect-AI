import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../models/asset.dart';
import '../../providers.dart';

/// Wide default bounding box (roughly all of India) used until the device
/// location is available - plan section 7's asset/public information map.
const defaultMapBounds = (minLat: 6.0, maxLat: 37.0, minLng: 68.0, maxLng: 97.5);

final panchayatAssetsProvider = FutureProvider.autoDispose<List<GovAsset>>((ref) async {
  final api = ref.watch(apiClientProvider);
  final result = await api.get('/assets/map', query: {
    'minLat': defaultMapBounds.minLat,
    'maxLat': defaultMapBounds.maxLat,
    'minLng': defaultMapBounds.minLng,
    'maxLng': defaultMapBounds.maxLng,
  }) as List<dynamic>;
  return result.map((item) => GovAsset.fromJson(item as Map<String, dynamic>)).toList();
});
