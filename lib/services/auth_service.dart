import 'package:smart_farm_app/services/api_services.dart';
import 'package:smart_farm_app/services/token_storage.dart';

class AuthService {
  // يدوّر على التوكن في الرد بأكتر من اسم محتمل
  static String? _extractToken(Map<String, dynamic> data) {
    final candidates = [
      data['token'],
      data['accessToken'],
      data['access_token'],
      data['data'] is Map ? data['data']['token'] : null,
    ];

    for (final t in candidates) {
      if (t is String && t.isNotEmpty) return t;
    }
    return null;
  }

  static Future<void> _saveTokenIfAny(Map<String, dynamic> data) async {
    final token = _extractToken(data);
    if (token != null) {
      await TokenStorage.saveToken(token);
    }
  }

  // Register
  static Future<Map<String, dynamic>> register({
    required String name,
    required String email,
    required String password,
  }) async {
    final response = await ApiService.post(
      '/register',
      body: {'name': name, 'email': email, 'password': password},
    );

    final data = Map<String, dynamic>.from(response);
    await _saveTokenIfAny(data);
    return data;
  }

  // Login
  static Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final response = await ApiService.post(
      '/login',
      body: {'email': email, 'password': password},
    );

    final data = Map<String, dynamic>.from(response);
    await _saveTokenIfAny(data);
    return data;
  }

  // Logout
  static Future<void> logout() async {
    await TokenStorage.clearToken();
  }
}
