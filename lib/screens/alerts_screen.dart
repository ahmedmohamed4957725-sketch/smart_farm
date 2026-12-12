import 'package:flutter/material.dart';

class AlertsScreen extends StatefulWidget {
  const AlertsScreen({super.key});

  @override
  State<AlertsScreen> createState() => _AlertsScreenState();
}

class _AlertsScreenState extends State<AlertsScreen> {
  static const Color primaryColor = Color(0xFF3F7D4C);
  static const Color backgroundColor = Color(0xFFF8F8F2);
  static const Color cardColor = Color(0xFFF1F3ED);
  static const Color textColor = Color(0xFF263528);

  int selectedFilter = 0;

  final List<String> filters = ['الكل', 'أمراض', 'ري', 'أجهزة'];

  final List<Map<String, dynamic>> notifications = [
    {
      'title': 'اشتباه مرض في حقل الطماطم',
      'description': 'بقع أوراق محتملة — ثقة 82% — منذ 12 دقيقة',
      'category': 'أمراض',
      'icon': Icons.warning_amber_rounded,
      'color': const Color(0xFFB23B3B),
      'background': const Color(0xFFFBEAEA),
      'day': 'اليوم',
    },
    {
      'title': 'حان وقت ري حقل الخيار',
      'description': 'مدة الري الموصى بها: 25 دقيقة — منذ ساعة',
      'category': 'ري',
      'icon': Icons.water_drop_rounded,
      'color': const Color(0xFF2E7BC4),
      'background': const Color(0xFFE3EEF8),
      'day': 'اليوم',
    },
    {
      'title': 'جهاز حقل الفلفل غير متصل',
      'description': 'آخر اتصال منذ 18 ساعة — 6:40 م',
      'category': 'أجهزة',
      'icon': Icons.sensors_rounded,
      'color': const Color(0xFFD98C2B),
      'background': const Color(0xFFFBEBD5),
      'day': 'أمس',
    },
    {
      'title': 'تم تنفيذ الري بنجاح',
      'description': 'حقل الطماطم — 20 دقيقة — 7:15 ص',
      'category': 'ري',
      'icon': Icons.check_rounded,
      'color': primaryColor,
      'background': const Color(0xFFE3F0E5),
      'day': 'أمس',
    },
  ];

  @override
  Widget build(BuildContext context) {
    final filteredNotifications = selectedFilter == 0
        ? notifications
        : notifications
              .where((item) => item['category'] == filters[selectedFilter])
              .toList();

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
                      'التنبيهات',
                      style: TextStyle(
                        fontSize: 21,
                        fontWeight: FontWeight.bold,
                        color: textColor,
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 22),

                // Filters
                Row(
                  children: List.generate(filters.length, (index) {
                    final selected = selectedFilter == index;

                    return Expanded(
                      child: GestureDetector(
                        onTap: () {
                          setState(() {
                            selectedFilter = index;
                          });
                        },
                        child: Container(
                          margin: const EdgeInsets.symmetric(horizontal: 3),
                          padding: const EdgeInsets.symmetric(vertical: 11),
                          decoration: BoxDecoration(
                            color: selected
                                ? const Color(0xFF20221B)
                                : cardColor,
                            borderRadius: BorderRadius.circular(25),
                            border: Border.all(
                              color: selected
                                  ? const Color(0xFF20221B)
                                  : const Color(0xFFE4E1D3),
                            ),
                          ),
                          child: Text(
                            filters[index],
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.bold,
                              color: selected ? Colors.white : textColor,
                            ),
                          ),
                        ),
                      ),
                    );
                  }),
                ),

                const SizedBox(height: 25),

                if (filteredNotifications.isEmpty)
                  const Center(
                    child: Padding(
                      padding: EdgeInsets.all(30),
                      child: Text('لا توجد تنبيهات في هذا التصنيف'),
                    ),
                  )
                else
                  ...filteredNotifications.map((notification) {
                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (filteredNotifications.indexOf(notification) == 0 ||
                            filteredNotifications[filteredNotifications.indexOf(
                                      notification,
                                    ) -
                                    1]['day'] !=
                                notification['day'])
                          Padding(
                            padding: const EdgeInsets.only(bottom: 12, top: 8),
                            child: Text(
                              notification['day'],
                              style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                color: Colors.grey,
                                fontSize: 13,
                              ),
                            ),
                          ),

                        Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.all(15),
                          decoration: BoxDecoration(
                            color: cardColor,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(color: const Color(0xFFE4E1D3)),
                          ),
                          child: Row(
                            children: [
                              Container(
                                width: 43,
                                height: 43,
                                decoration: BoxDecoration(
                                  color: notification['background'],
                                  borderRadius: BorderRadius.circular(13),
                                ),
                                child: Icon(
                                  notification['icon'],
                                  color: notification['color'],
                                  size: 23,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      notification['title'],
                                      style: const TextStyle(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 13,
                                        color: textColor,
                                      ),
                                    ),
                                    const SizedBox(height: 7),
                                    Text(
                                      notification['description'],
                                      style: TextStyle(
                                        color: Colors.grey[600],
                                        fontSize: 11,
                                        height: 1.5,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    );
                  }),

                const SizedBox(height: 12),

                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFFEAF1E8),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Text(
                    'هذه تنبيهات تجريبية للعرض فقط، وليست تنبيهات حقيقية من الأجهزة.',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: primaryColor, fontSize: 11),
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
