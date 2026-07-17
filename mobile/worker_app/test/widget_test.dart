import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:gramconnect_worker/app.dart';

void main() {
  testWidgets('App boots to the login screen', (WidgetTester tester) async {
    await tester.pumpWidget(const ProviderScope(child: GramConnectWorkerApp()));
    await tester.pump();

    expect(find.text('GramConnect Worker'), findsOneWidget);
  });
}
