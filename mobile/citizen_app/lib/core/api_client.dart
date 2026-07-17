import 'package:dio/dio.dart';
import 'constants.dart';
import 'session.dart';

/// Thin Dio wrapper: attaches the JWT to every request and centralizes
/// error mapping so screens can catch a single ApiException type.
class ApiClient {
  ApiClient(this._session) : _dio = Dio(BaseOptions(baseUrl: apiBaseUrl)) {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await _session.readToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
        onError: (error, handler) {
          handler.next(_mapError(error));
        },
      ),
    );
  }

  final Dio _dio;
  final SessionStore _session;

  DioException _mapError(DioException error) {
    final message = error.response?.data is Map
        ? (error.response!.data['message']?.toString() ?? error.message)
        : error.message;
    return error.copyWith(message: message);
  }

  Future<Map<String, dynamic>> post(String path, Map<String, dynamic> body) async {
    final response = await _dio.post<Map<String, dynamic>>(path, data: body);
    return response.data ?? {};
  }

  Future<Map<String, dynamic>> patch(String path, [Map<String, dynamic>? body]) async {
    final response = await _dio.patch<Map<String, dynamic>>(path, data: body);
    return response.data ?? {};
  }

  Future<dynamic> get(String path, {Map<String, dynamic>? query}) async {
    final response = await _dio.get<dynamic>(path, queryParameters: query);
    return response.data;
  }
}
