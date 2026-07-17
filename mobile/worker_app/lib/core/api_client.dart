import 'package:dio/dio.dart';
import 'constants.dart';
import 'secure_store.dart';

class ApiClient {
  ApiClient(this._store) : _dio = Dio(BaseOptions(baseUrl: apiBaseUrl)) {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await _store.readToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
        onError: (error, handler) {
          final message = error.response?.data is Map
              ? (error.response!.data['message']?.toString() ?? error.message)
              : error.message;
          handler.next(error.copyWith(message: message));
        },
      ),
    );
  }

  final Dio _dio;
  final SecureStore _store;

  Future<Map<String, dynamic>> post(String path, Map<String, dynamic> body) async {
    final response = await _dio.post<Map<String, dynamic>>(path, data: body);
    return response.data ?? {};
  }

  Future<Map<String, dynamic>> patch(String path, Map<String, dynamic> body) async {
    final response = await _dio.patch<Map<String, dynamic>>(path, data: body);
    return response.data ?? {};
  }

  Future<dynamic> get(String path, {Map<String, dynamic>? query}) async {
    final response = await _dio.get<dynamic>(path, queryParameters: query);
    return response.data;
  }
}
