import 'api_services.dart';
import 'token_storage.dart';

/// المزارع والحقول الحقيقية للمستخدم.
class FarmOverview {
  final List<Map<String, dynamic>> farms;
  final List<Map<String, dynamic>> fields;

  const FarmOverview({required this.farms, required this.fields});
}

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

  /// GET /farms/all  ->  { message, farms: [...] }
  static Future<List<Map<String, dynamic>>> getFarms() async {
    final res = await ApiService.get('/farms/all');
    return _extractList(res, 'farms');
  }

  /// GET /farms/{farmId}/fields/all  ->  { message, fields: [...], farmName, crop }
  static Future<List<Map<String, dynamic>>> getFields(int farmId) async {
    try {
      final res = await ApiService.get('/farms/$farmId/fields/all');
      return _extractList(res, 'fields');
    } catch (e) {
      // الباك إند حالياً بيرجع 500 لو المزرعة مفيهاش أي حقل
      // (بيقرأ allFields[0].cropId). نعتبرها قائمة فاضية لحد ما يتصلح.
      if (e.toString().contains('API Error 500')) return [];
      rethrow;
    }
  }

  /// كل المزارع + كل الحقول (كل حقل فيه farmId و farmName).
  static Future<FarmOverview> getOverview() async {
    final farms = await getFarms();
    final allFields = <Map<String, dynamic>>[];

    for (final farm in farms) {
      final farmId = int.tryParse('${farm['id']}');
      if (farmId == null) continue;

      final fields = await getFields(farmId);
      for (final field in fields) {
        field['farmId'] ??= farmId;
        field['farmName'] = farm['name'];
        allFields.add(field);
      }
    }

    return FarmOverview(farms: farms, fields: allFields);
  }

  static List<Map<String, dynamic>> _extractList(dynamic res, String key) {
    dynamic list = res;

    if (res is Map) {
      list = res[key] ?? (res['data'] is Map ? res['data'][key] : res['data']);
    }

    if (list is! List) return [];

    return list
        .whereType<Map>()
        .map((e) => Map<String, dynamic>.from(e))
        .toList();
  }
}
