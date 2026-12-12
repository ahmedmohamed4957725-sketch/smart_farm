import 'api_services.dart';

class DeviceServices {
  /// GET /field/{fieldId}/getdevice
  /// الرد: { field, farm, deviceFields: [{deviceId, fieldId, assignedAt, device?}] }
  static Future<dynamic> getFieldDevices(int fieldId) {
    return ApiService.get('/field/$fieldId/getdevice');
  }

  /// يرجّع قائمة الأجهزة المربوطة بالحقل (كل عنصر فيه device لو الباك إند بعته).
  static Future<List<Map<String, dynamic>>> getFieldDeviceLinks(
    int fieldId,
  ) async {
    final res = await getFieldDevices(fieldId);

    final Map root = res is Map
        ? (res['data'] is Map ? res['data'] as Map : res)
        : {};

    final list = root['deviceFields'];
    if (list is! List) return [];

    return list
        .whereType<Map>()
        .map((e) => Map<String, dynamic>.from(e))
        .toList();
  }

  /// POST /device/registerdevice   body: { device_uid, name }
  static Future<dynamic> registerDevice({
    required String deviceUid,
    required String name,
  }) {
    return ApiService.post(
      '/device/registerdevice',
      body: {'device_uid': deviceUid, 'name': name},
    );
  }

  /// POST /field/{fieldId}/connectdevice   body: { device_uid }
  static Future<dynamic> connectDevice(int fieldId, String deviceUid) {
    return ApiService.post(
      '/field/$fieldId/connectdevice',
      body: {'device_uid': deviceUid},
    );
  }

  /// DELETE /field/{fieldId}/device/{deviceId}/disconnectdevice
  static Future<dynamic> disconnectDevice(int fieldId, int deviceId) {
    return ApiService.delete(
      '/field/$fieldId/device/$deviceId/disconnectdevice',
    );
  }

  /// تسجيل الجهاز ثم ربطه بالحقل.
  /// device_uid فريد في الداتابيز، فلو الجهاز متسجل قبل كده التسجيل هيفشل،
  /// ساعتها نحاول نربطه مباشرة. ولو الربط رجّع "مش موجود" نعرض خطأ التسجيل الأصلي.
  static Future<Map<String, dynamic>?> registerAndConnect({
    required int fieldId,
    required String deviceUid,
    required String name,
  }) async {
    Object? registerError;

    try {
      await registerDevice(deviceUid: deviceUid, name: name);
    } catch (e) {
      registerError = e;
    }

    try {
      final res = await connectDevice(fieldId, deviceUid);
      final data = res is Map ? res['data'] : null;
      if (data is Map && data['device'] is Map) {
        return Map<String, dynamic>.from(data['device'] as Map);
      }
      return null;
    } catch (e) {
      final msg = e.toString();
      if (registerError != null && msg.contains('404')) {
        throw registerError;
      }
      rethrow;
    }
  }

  /// GET /readings/field/{fieldId}?page=&limit=   (limit أقصى 100)
  /// الرد: { success, data: { readings: [...], pagination: {...} } }
  static Future<List<Map<String, dynamic>>> getFieldReadings(
    int fieldId, {
    int page = 1,
    int limit = 100,
  }) async {
    final res = await ApiService.get(
      '/readings/field/$fieldId?page=$page&limit=$limit',
    );

    final data = res is Map ? res['data'] : null;
    final list = data is Map ? data['readings'] : null;
    if (list is! List) return [];

    return list
        .whereType<Map>()
        .map((e) => Map<String, dynamic>.from(e))
        .toList();
  }
}

/// تصنيف الحساس. الباك إند بيخزّن sensorType أحياناً بإسم الموديل
/// (DHT11 / LDR / SOIL_MOISTURE / SOIL_PH) مش النوع، فنعتمد كمان على الوحدة.
enum SensorKind { temperature, humidity, soil, light, ph, unknown }

SensorKind sensorKindOf(String? sensorType, String? unit) {
  final t = (sensorType ?? '').toLowerCase();
  final u = (unit ?? '').toLowerCase();

  if (t.contains('ph')) return SensorKind.ph;
  if (t.contains('soil')) return SensorKind.soil;
  if (t.contains('ldr') || t.contains('light')) return SensorKind.light;
  if (t.contains('temp')) return SensorKind.temperature;
  if (t.contains('humid')) return SensorKind.humidity;

  if (t.contains('dht')) {
    final isCelsius = u.contains('c') || u.contains('°') || u.contains('℃');
    return isCelsius ? SensorKind.temperature : SensorKind.humidity;
  }

  return SensorKind.unknown;
}

/// value عندهم Decimal فممكن يوصل كنص "28.5" مش رقم.
double? parseReadingValue(dynamic v) {
  if (v is num) return v.toDouble();
  return double.tryParse('$v');
}
