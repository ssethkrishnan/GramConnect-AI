import 'package:flutter/material.dart';
import '../assets/asset_map_screen.dart';
import '../complaints/my_complaints_screen.dart';
import '../notices/notice_feed_screen.dart';
import '../profile/profile_screen.dart';

/// Bottom-nav shell hosting the four tabbed screens (plan section 7:
/// notice feed, my complaints, asset map, profile). Complaint creation is
/// pushed as its own route from the complaints tab.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _index = 0;

  static const _titles = ['Notices', 'My complaints', 'Asset map', 'Profile'];
  static const _tabs = [
    NoticeFeedScreen(),
    MyComplaintsScreen(),
    AssetMapScreen(),
    ProfileScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(_titles[_index])),
      body: IndexedStack(index: _index, children: _tabs),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (index) => setState(() => _index = index),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.campaign_outlined), label: 'Notices'),
          NavigationDestination(icon: Icon(Icons.report_outlined), label: 'Complaints'),
          NavigationDestination(icon: Icon(Icons.map_outlined), label: 'Map'),
          NavigationDestination(icon: Icon(Icons.person_outline), label: 'Profile'),
        ],
      ),
    );
  }
}
