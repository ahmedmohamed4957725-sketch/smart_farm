import 'package:smart_farm_app/services/api_services.dart';
import 'package:smart_farm_app/services/token_storage.dart';

class FarmService {
  static Future<int> createFarm({
    required String name,
    required String location,
    required double area,
  }) async {
    final token = await TokenStorage.getToken();

    if (token == null || token.isEmpty) {
      throw Exception('انتهت جلسة تسجيل الدخول. سجل الدخول مرة أخرى.');
    }

    final response = await ApiService.post(
      '/farms/create',
      token: token,
      body: {'name': name, 'location': location, 'area': area},
    );

    final data = Map<String, dynamic>.from(response);
    final farmData = data['farm'];

    if (farmData is! Map) {
      throw Exception('استجابة السيرفر لا تحتوي على بيانات المزرعة.');
    }

    final farmId = farmData['id'];

    if (farmId == null) {
      throw Exception('لم يصل رقم المزرعة من السيرفر.');
    }

    final parsedId = int.tryParse(farmId.toString());

    if (parsedId == null) {
      throw Exception('رقم المزرعة الذي وصل من السيرفر غير صحيح.');
    }

    return parsedId;
  }
}
