import 'package:flutter/material.dart';

import '../services/device_services.dart';
import 'device_management_screen.dart';
import 'irrigation_recommendation_screen.dart';

class FieldDetailScreen extends StatefulWidget {
  final int fieldId;
  final String fieldName;

  const FieldDetailScreen({
    super.key,
    required this.fieldId,
    required this.fieldName,
  });

  @override
  State<FieldDetailScreen> createState() => _FieldDetailScreenState();
}

class _FieldDetailScreenState extends State<FieldDetailScreen> {
  static const Color primaryColor = Color(0xFF3F7D4C);
  static const Color backgroundColor = Color(0xFFF8F8F2);
  static const Color textColor = Color(0xFF263528);

  bool _loading = true;
  String? _error;

  /// آخر قراءة لكل نوع حساس
  final Map<SensorKind, double> _latest = {};

  /// قراءات رطوبة التربة بترتيب زمني (الأقدم أولاً) للرسم البياني
  List<double> _soilSeries = [];

  DateTime? _lastReadingAt;
  int _deviceCount = 0;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final readings = await DeviceServices.getFieldReadings(
        widget.fieldId,
        limit: 100,
      );
      final devices = await DeviceServices.getFieldDeviceLinks(widget.fieldId);

      // القراءات جاية الأحدث أولاً
      final latest = <SensorKind, double>{};
      final soil = <double>[];
      DateTime? lastAt;

      for (final r in readings) {
        final kind = sensorKindOf(
          r['sensorType']?.toString(),
          r['unit']?.toString(),
        );
        final value = parseReadingValue(r['value']);
        if (value == null) continue;

        final at = DateTime.tryParse('${r['recordedAt']}');
        if (at != null && (lastAt == null || at.isAfter(lastAt))) {
          lastAt = at;
        }

        latest.putIfAbsent(kind, () => value);
        if (kind == SensorKind.soil) soil.add(value);
      }

      if (!mounted) return;
      setState(() {
        _latest
          ..clear()
          ..addAll(latest);
        _soilSeries = soil.reversed.toList();
        _lastReadingAt = lastAt;
        _deviceCount = devices.length;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  String _fmt(SensorKind kind, String suffix) {
    final v = _latest[kind];
    if (v == null) return '--';
    final text = v == v.roundToDouble()
        ? v.toStringAsFixed(0)
        : v.toStringAsFixed(1);
    return '$text$suffix';
  }

  String _lastUpdateText() {
    final at = _lastReadingAt;
    if (at == null) return 'لا توجد قراءات بعد';

    final diff = DateTime.now().difference(at.toLocal());
    if (diff.inMinutes < 1) return 'آخر تحديث: الآن';
    if (diff.inMinutes < 60) return 'آخر تحديث: منذ ${diff.inMinutes} دقيقة';
    if (diff.inHours < 24) return 'آخر تحديث: منذ ${diff.inHours} ساعة';
    return 'آخر تحديث: منذ ${diff.inDays} يوم';
  }

  Widget _buildBody() {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.error_outline, color: Colors.red, size: 40),
              const SizedBox(height: 12),
              Text(
                _error!,
                textAlign: TextAlign.center,
                style: const TextStyle(color: textColor),
              ),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: _load,
                style: ElevatedButton.styleFrom(
                  backgroundColor: primaryColor,
                  foregroundColor: Colors.white,
                ),
                child: const Text('إعادة المحاولة'),
              ),
            ],
          ),
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _load,
      color: primaryColor,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              widget.fieldName,
              style: const TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: textColor,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              _lastUpdateText(),
              style: TextStyle(color: Colors.grey[600], fontSize: 13),
            ),

            const SizedBox(height: 22),

            // Sensor readings
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 1.35,
              children: [
                _SensorCard(
                  icon: Icons.thermostat,
                  value: _fmt(SensorKind.temperature, '°'),
                  label: 'درجة الحرارة',
                  iconColor: const Color(0xFFD98C2B),
                ),
                _SensorCard(
                  icon: Icons.water_drop,
                  value: _fmt(SensorKind.soil, '%'),
                  label: 'رطوبة التربة',
                  iconColor: const Color(0xFF2E9BCB),
                ),
                _SensorCard(
                  icon: Icons.cloud,
                  value: _fmt(SensorKind.humidity, '%'),
                  label: 'رطوبة الجو',
                  iconColor: const Color(0xFF7895A8),
                ),
                _SensorCard(
                  icon: Icons.wb_sunny_outlined,
                  value: _fmt(SensorKind.light, ' lux'),
                  label: 'الإضاءة',
                  iconColor: const Color(0xFFE0A526),
                ),
                _SensorCard(
                  icon: Icons.science_outlined,
                  value: _fmt(SensorKind.ph, ''),
                  label: 'حموضة التربة pH',
                  iconColor: const Color(0xFF8A62B8),
                ),
                InkWell(
                  borderRadius: BorderRadius.circular(17),
                  onTap: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => DeviceManagementScreen(
                          fieldId: widget.fieldId,
                          fieldName: widget.fieldName,
                        ),
                      ),
                    ).then((_) => _load());
                  },
                  child: _SensorCard(
                    icon: Icons.sensors,
                    value: _deviceCount == 0 ? 'لا يوجد' : '$_deviceCount',
                    label: 'الأجهزة المربوطة',
                    iconColor: primaryColor,
                  ),
                ),
              ],
            ),

            const SizedBox(height: 25),

            const Text(
              'رطوبة التربة (آخر القراءات)',
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.bold,
                color: textColor,
              ),
            ),

            const SizedBox(height: 12),

            // Chart
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: const Color(0xFFE5E5D9)),
              ),
              child: _soilSeries.length < 2
                  ? SizedBox(
                      height: 150,
                      child: Center(
                        child: Text(
                          'لا توجد قراءات كافية لعرض الرسم البياني',
                          style: TextStyle(
                            color: Colors.grey[600],
                            fontSize: 13,
                          ),
                        ),
                      ),
                    )
                  : Column(
                      children: [
                        SizedBox(
                          height: 150,
                          width: double.infinity,
                          child: CustomPaint(
                            painter: _MoistureChartPainter(_soilSeries),
                          ),
                        ),
                        const SizedBox(height: 10),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              'الأقدم',
                              style: TextStyle(
                                color: Colors.grey[600],
                                fontSize: 12,
                              ),
                            ),
                            Text(
                              'الآن',
                              style: TextStyle(
                                color: Colors.grey[600],
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
            ),

            const SizedBox(height: 20),

            // Irrigation recommendation - Clickable (لسه تجريبي)
            InkWell(
              borderRadius: BorderRadius.circular(16),
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (context) =>
                        const IrrigationRecommendationScreen(),
                  ),
                );
              },
              child: Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xFFE7F0F5),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: const Row(
                  children: [
                    Icon(Icons.water_drop, color: Color(0xFF2E9BCB), size: 27),
                    SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'توصية الري',
                            style: TextStyle(
                              color: Color(0xFF285D78),
                              fontWeight: FontWeight.bold,
                              fontSize: 14,
                            ),
                          ),
                          SizedBox(height: 5),
                          Text(
                            'عرض التوصية (تجريبي)',
                            style: TextStyle(
                              color: Color(0xFF456B7D),
                              fontSize: 12,
                            ),
                          ),
                        ],
                      ),
                    ),
                    Icon(
                      Icons.arrow_forward_ios,
                      size: 15,
                      color: Color(0xFF456B7D),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: backgroundColor,
        appBar: AppBar(
          backgroundColor: backgroundColor,
          elevation: 0,
          foregroundColor: textColor,
          title: const Text(
            'تفاصيل الحقل',
            style: TextStyle(fontWeight: FontWeight.bold, fontSize: 19),
          ),
          centerTitle: true,
        ),
        body: SafeArea(child: _buildBody()),
      ),
    );
  }
}

class _SensorCard extends StatelessWidget {
  final IconData icon;
  final String value;
  final String label;
  final Color iconColor;

  const _SensorCard({
    required this.icon,
    required this.value,
    required this.label,
    required this.iconColor,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(17),
        border: Border.all(color: const Color(0xFFE5E5D9)),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, color: iconColor, size: 27),
          const SizedBox(height: 8),
          Text(
            value,
            style: TextStyle(
              color: iconColor,
              fontSize: 22,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(color: Colors.grey[600], fontSize: 12),
          ),
        ],
      ),
    );
  }
}

class _MoistureChartPainter extends CustomPainter {
  final List<double> values;

  _MoistureChartPainter(this.values);

  @override
  void paint(Canvas canvas, Size size) {
    if (values.length < 2) return;

    var minV = values.reduce((a, b) => a < b ? a : b);
    var maxV = values.reduce((a, b) => a > b ? a : b);
    if (maxV - minV < 1) {
      minV -= 1;
      maxV += 1;
    }

    const pad = 8.0;
    final h = size.height - pad * 2;

    final points = <Offset>[];
    for (var i = 0; i < values.length; i++) {
      final x = size.width * i / (values.length - 1);
      final y = pad + h * (1 - (values[i] - minV) / (maxV - minV));
      points.add(Offset(x, y));
    }

    final linePaint = Paint()
      ..color = const Color(0xFF47758B)
      ..strokeWidth = 2.5
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;

    final fillPaint = Paint()
      ..color = const Color(0xFFE7F0F5)
      ..style = PaintingStyle.fill;

    final linePath = Path()..moveTo(points.first.dx, points.first.dy);
    for (var i = 1; i < points.length; i++) {
      linePath.lineTo(points[i].dx, points[i].dy);
    }

    final fillPath = Path.from(linePath)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();

    canvas.drawPath(fillPath, fillPaint);
    canvas.drawPath(linePath, linePaint);
  }

  @override
  bool shouldRepaint(covariant _MoistureChartPainter oldDelegate) {
    return oldDelegate.values != values;
  }
}
