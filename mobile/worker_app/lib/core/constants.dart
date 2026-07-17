/// Backend base URL. Override at build time with:
/// flutter run --dart-define=API_BASE_URL=https://staging.gramconnect.example/api/v1
const String apiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://10.0.2.2:3000/api/v1',
);
