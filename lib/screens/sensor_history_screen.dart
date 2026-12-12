import 'package:flutter/material.dart';

class SensorHistoryScreen extends StatefulWidget {
  const SensorHistoryScreen({super.key});

  @override
  State<SensorHistoryScreen> createState() => _SensorHistoryScreenState();
}

class _SensorHistoryScreenState extends State<SensorHistoryScreen> {
  static const Color primaryColor = Color(0xFF3F7D4C);
  static const Color backgroundColor = Color(0xFFF8F8F2);
  static const Color cardColor = Color(0xFFF1F3ED);
  static const Color textColor = Color(0xFF263528);

  int selectedSensor = 0;

  final List<String> sensorNames = ['رطوبة التربة', 'الحرارة', 'رطوبة الجو'];

  final List<String> units = ['%', '°C', '%'];

  final List<List<double>> chartData = [
    [39, 44, 42, 49, 45, 52, 48],
    [25, 27, 26, 29, 28, 30, 28],
    [55, 58, 57, 62, 60, 64, 61],
  ];

  final List<List<String>> readings = [
    ['42%', '44%', '39%', '41%', '37%'],
    ['28°C', '27°C', '29°C', '26°C', '25°C'],
    ['61%', '60%', '64%', '58%', '55%'],
  ];

  final List<String> readingTimes = [
    'الآن',
    'منذ ساعة',
    'منذ ساعتين',
    'منذ 3 ساعات',
    'منذ 4 ساعات',
  ];

  @override
  Widget build(BuildContext context) {
    final values = chartData[selectedSensor];
    final latestReadings = readings[selectedSensor];

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: backgroundColor,
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(20, 18, 20, 25),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    IconButton(
                      onPressed: () => Navigator.pop(context),
                      icon: const Icon(Icons.arrow_forward_ios_rounded),
                      color: textColor,
                    ),
                    const Spacer(),
                    const Text(
                      'سجل الحساسات',
                      style: TextStyle(
                        fontSize: 21,
                        fontWeight: FontWeight.bold,
                        color: textColor,
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 25),

                // Sensor selection
                Row(
                  children: List.generate(sensorNames.length, (index) {
                    final isSelected = selectedSensor == index;

                    return Expanded(
                      child: GestureDetector(
                        onTap: () {
                          setState(() {
                            selectedSensor = index;
                          });
                        },
                        child: Container(
                          margin: const EdgeInsets.symmetric(horizontal: 3),
                          padding: const EdgeInsets.symmetric(vertical: 13),
                          decoration: BoxDecoration(
                            color: isSelected ? primaryColor : cardColor,
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: isSelected
                                  ? primaryColor
                                  : const Color(0xFFE4E1D3),
                            ),
                          ),
                          child: Text(
                            sensorNames[index],
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              color: isSelected ? Colors.white : textColor,
                            ),
                          ),
                        ),
                      ),
                    );
                  }),
                ),

                const SizedBox(height: 22),

                // Chart
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: cardColor,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: const Color(0xFFE4E1D3)),
                  ),
                  child: Column(
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text(
                            'آخر 7 أيام',
                            style: TextStyle(color: Colors.grey, fontSize: 12),
                          ),
                          Text(
                            sensorNames[selectedSensor],
                            style: const TextStyle(
                              color: textColor,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),
                      SizedBox(
                        height: 150,
                        width: double.infinity,
                        child: CustomPaint(
                          painter: SensorChartPainter(
                            values: values,
                            lineColor: primaryColor,
                          ),
                        ),
                      ),
                      const SizedBox(height: 10),
                      const Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('الآن', style: TextStyle(color: Colors.grey)),
                          Text(
                            'قبل 7 أيام',
                            style: TextStyle(color: Colors.grey),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 25),

                Text(
                  'آخر القراءات — حقل الطماطم',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: textColor,
                  ),
                ),

                const SizedBox(height: 12),

                ...List.generate(latestReadings.length, (index) {
                  return Container(
                    padding: const EdgeInsets.symmetric(
                      vertical: 16,
                      horizontal: 8,
                    ),
                    decoration: const BoxDecoration(
                      border: Border(
                        bottom: BorderSide(color: Color(0xFFE5E5DD)),
                      ),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          readingTimes[index],
                          style: TextStyle(
                            color: Colors.grey[600],
                            fontSize: 13,
                          ),
                        ),
                        Text(
                          latestReadings[index],
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 15,
                            color: textColor,
                          ),
                        ),
                      ],
                    ),
                  );
                }),

                const SizedBox(height: 18),

                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFFEAF1E8),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Text(
                    'ملاحظة: القراءات والرسم البياني بيانات تجريبية وليست قراءات فعلية من الحساسات.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: primaryColor,
                      fontSize: 11,
                      height: 1.5,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class SensorChartPainter extends CustomPainter {
  final List<double> values;
  final Color lineColor;

  SensorChartPainter({required this.values, required this.lineColor});

  @override
  void paint(Canvas canvas, Size size) {
    if (values.length < 2) return;

    final minValue = values.reduce((a, b) => a < b ? a : b) - 5;
    final maxValue = values.reduce((a, b) => a > b ? a : b) + 5;
    final range = maxValue - minValue;

    final points = List.generate(values.length, (index) {
      final x = size.width * index / (values.length - 1);
      final y =
          size.height - ((values[index] - minValue) / range) * size.height;
      return Offset(x, y);
    });

    final linePath = Path()..moveTo(points.first.dx, points.first.dy);

    for (int i = 1; i < points.length; i++) {
      linePath.lineTo(points[i].dx, points[i].dy);
    }

    final areaPath = Path.from(linePath)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();

    final areaPaint = Paint()
      ..color = const Color(0xFFDDEBDD)
      ..style = PaintingStyle.fill;

    canvas.drawPath(areaPath, areaPaint);

    final linePaint = Paint()
      ..color = lineColor
      ..strokeWidth = 2.5
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    canvas.drawPath(linePath, linePaint);
  }

  @override
  bool shouldRepaint(covariant SensorChartPainter oldDelegate) {
    return oldDelegate.values != values || oldDelegate.lineColor != lineColor;
  }
}
