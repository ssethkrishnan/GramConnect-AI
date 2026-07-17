import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import 'assets_provider.dart';

class AssetMapScreen extends ConsumerWidget {
  const AssetMapScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final assetsAsync = ref.watch(panchayatAssetsProvider);

    return assetsAsync.when(
      data: (assets) {
        final markers = assets
            .where((asset) => asset.latitude != null && asset.longitude != null)
            .map(
              (asset) => Marker(
                point: LatLng(asset.latitude!, asset.longitude!),
                width: 32,
                height: 32,
                child: Tooltip(
                  message: '${asset.name} (${asset.category})',
                  child: const Icon(Icons.location_on, color: Colors.red, size: 32),
                ),
              ),
            )
            .toList();

        final center = markers.isNotEmpty
            ? markers.first.point
            : const LatLng(12.9716, 79.1500); // fallback: Tamil Nadu-ish default

        return FlutterMap(
          options: MapOptions(initialCenter: center, initialZoom: markers.isNotEmpty ? 13 : 6),
          children: [
            TileLayer(
              urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
              userAgentPackageName: 'org.gramconnect.citizen',
            ),
            MarkerLayer(markers: markers),
          ],
        );
      },
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (error, _) => Center(child: Text('Could not load assets: $error')),
    );
  }
}
