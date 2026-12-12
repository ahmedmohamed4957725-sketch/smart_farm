import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:smart_farm_app/services/token_storage.dart';

class ApiService {
  static const String baseUrl =
      'https://smartfarm-production-a73a6a81.up.railway.app';

  static const Duration timeoutDuration = Duration(seconds: 30);

  static Future<dynamic> get(String endpoint, {String? token}) async {
    return _request('GET', endpoint, token: token);
  }

  static Future<dynamic> post(
    String endpoint, {
    Map<String, dynamic>? body,
    String? token,
  }) async {
    return _request('POST', endpoint, body: body, token: token);
  }

  static Future<dynamic> put(
    String endpoint, {
    Map<String, dynamic>? body,
    String? token,
  }) async {
    return _request('PUT', endpoint, body: body, token: token);
  }

  static Future<dynamic> patch(
    String endpoint, {
    Map<String, dynamic>? body,
    String? token,
  }) async {
    return _request('PATCH', endpoint, body: body, token: token);
  }

  static Future<dynamic> delete(String endpoint, {String? token}) async {
    return _request('DELETE', endpoint, token: token);
  }

  static Future<dynamic> _request(
    String method,
    String endpoint, {
    Map<String, dynamic>? body,
    String? token,
  }) async {
    final cleanEndpoint = endpoint.startsWith('/') ? endpoint : '/$endpoint';

    final uri = Uri.parse('$baseUrl$cleanEndpoint');

    final headers = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    final authToken = token ?? await TokenStorage.getToken();

    if (authToken != null && authToken.isNotEmpty) {
      headers['Authorization'] = 'Bearer $authToken';
    }

    late http.Response response;

    try {
      switch (method) {
        case 'GET':
          response = await http
              .get(uri, headers: headers)
              .timeout(timeoutDuration);
          break;

        case 'POST':
          response = await http
              .post(uri, headers: headers, body: jsonEncode(body ?? {}))
              .timeout(timeoutDuration);
          break;

        case 'PUT':
          response = await http
              .put(uri, headers: headers, body: jsonEncode(body ?? {}))
              .timeout(timeoutDuration);
          break;

        case 'PATCH':
          response = await http
              .patch(uri, headers: headers, body: jsonEncode(body ?? {}))
              .timeout(timeoutDuration);
          break;

        case 'DELETE':
          response = await http
              .delete(uri, headers: headers)
              .timeout(timeoutDuration);
          break;

        default:
          throw Exception('Unsupported HTTP method: $method');
      }
    } on http.ClientException catch (e) {
      throw Exception('Connection error: $e');
    } catch (e) {
      if (e is Exception) rethrow;
      throw Exception('Network error: $e');
    }

    dynamic responseBody;

    if (response.body.isNotEmpty) {
      try {
        responseBody = jsonDecode(response.body);
      } catch (_) {
        responseBody = response.body;
      }
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return responseBody;
    }

    String errorMessage = 'Unknown error';

    if (responseBody is Map) {
      errorMessage =
          responseBody['message']?.toString() ??
          responseBody['error']?.toString() ??
          responseBody.toString();
    } else if (responseBody != null) {
      errorMessage = responseBody.toString();
    }

    throw Exception('API Error ${response.statusCode}: $errorMessage');
  }
}
