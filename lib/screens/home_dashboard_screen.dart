import 'package:flutter/material.dart';

import 'field_detail_screen.dart';
import 'disease_detection_screen.dart';
import 'sensor_history_screen.dart';
import 'alerts_screen.dart';
import 'profile_screen.dart';
import 'device_management_screen.dart';

class FarmField {
  final String name;
  final String status;
  final IconData icon;
  final Color iconColor;
  final Color iconBgColor;

  FarmField({
    required this.name,
    required this.status,
    required this.icon,
    required this.iconColor,
    required this.iconBgColor,
  });
}

class HomeDashboardScreen extends StatelessWidget {
  final String farmerName;

  const HomeDashboardScreen({super.key, required this.farmerName});

  static const Color primaryColor = Color(0xFF3F7D4C);
  static const Color backgroundColor = Color(0xFFF8F8F2);
  static const Color cardColor = Color(0xFFF1F3ED);
  static const Color textColor = Color(0xFF263528);

  @override
  Widget build(BuildContext context) {
    final List<FarmField> fields = [
      FarmField(
        name: 'حقل الطماطم',
        status: 'رطوبة التربة 42%',
        icon: Icons.eco,
        iconColor: primaryColor,
        iconBgColor: const Color(0xFFE3F0E5),
      ),
      FarmField(
        name: 'حقل الخيار',
        status: 'جاهز للري الآن',
        icon: Icons.water_drop,
        iconColor: const Color(0xFF2E7BC4),
        iconBgColor: const Color(0xFFE3EEF8),
      ),
      FarmField(
        name: 'حقل الفلفل',
        status: 'جهاز غير متصل',
        icon: Icons.sensors_off,
        iconColor: const Color(0xFFD98C2B),
        iconBgColor: const Color(0xFFFBEBD5),
      ),
    ];

    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: backgroundColor,
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 30),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Header
                Row(
                  children: [
                    // Notification Bell - Now Clickable
                    InkWell(
                      borderRadius: BorderRadius.circular(16),
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => const AlertsScreen(),
                          ),
                        );
                      },
                      child: Container(
                        width: 48,
                        height: 48,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: const Icon(
                          Icons.notifications_none_rounded,
                          color: primaryColor,
                          size: 26,
                        ),
                      ),
                    ),

                    const Spacer(),

                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text(
                          'مرحباً بك 👋',
                          style: TextStyle(
                            color: Colors.grey[600],
                            fontSize: 13,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          farmerName,
                          style: const TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                            color: textColor,
                          ),
                        ),
                      ],
                    ),

                    const SizedBox(width: 12),

                    Container(
                      width: 48,
                      height: 48,
                      decoration: BoxDecoration(
                        color: const Color(0xFFE3F0E5),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: const Icon(
                        Icons.agriculture_rounded,
                        color: primaryColor,
                        size: 27,
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 26),

                // Welcome Card
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: primaryColor,
                    borderRadius: BorderRadius.circular(22),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'مزرعتك الذكية',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 19,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              'تابع حالة حقولك وراقب احتياجاتها بسهولة',
                              style: TextStyle(
                                color: Colors.white.withValues(alpha: 0.9),
                                fontSize: 12,
                                height: 1.6,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 10),
                      const Icon(
                        Icons.energy_savings_leaf_rounded,
                        color: Colors.white,
                        size: 55,
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 25),

                const Text(
                  'نظرة عامة',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: textColor,
                  ),
                ),

                const SizedBox(height: 13),

                // Statistics
                Row(
                  children: [
                    Expanded(
                      child: _buildStatCard(
                        icon: Icons.water_drop_rounded,
                        label: 'وفورات المياه',
                        value: '34%',
                        color: primaryColor,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _buildStatCard(
                        icon: Icons.grass_rounded,
                        label: 'حقول نشطة',
                        value: '4 / 5',
                        color: const Color(0xFF2E7BC4),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 22),

                // Alert
                Container(
                  padding: const EdgeInsets.all(15),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFBEAEA),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFFF2D0D0)),
                  ),
                  child: Row(
                    children: [
                      const Icon(
                        Icons.warning_amber_rounded,
                        color: Color(0xFFB23B3B),
                        size: 27,
                      ),
                      const SizedBox(width: 12),
                      const Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'تنبيه مرض محتمل',
                              style: TextStyle(
                                color: Color(0xFFB23B3B),
                                fontWeight: FontWeight.bold,
                                fontSize: 14,
                              ),
                            ),
                            SizedBox(height: 5),
                            Text(
                              'حقل الطماطم — ثقة 82%',
                              style: TextStyle(
                                color: Color(0xFF8F4141),
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const Icon(Icons.chevron_left, color: Color(0xFFB23B3B)),
                    ],
                  ),
                ),

                const SizedBox(height: 25),

                // Fields Title
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'حقولي',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        color: textColor,
                      ),
                    ),
                    Text(
                      '${fields.length} حقول',
                      style: const TextStyle(
                        color: primaryColor,
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 13),

                // Clickable Fields List
                ...fields.map((field) => _buildFieldCard(context, field)),

                const SizedBox(height: 15),

                // Clickable Device Status
                InkWell(
                  borderRadius: BorderRadius.circular(16),
                  onTap: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => const DeviceManagementScreen(),
                      ),
                    );
                  },
                  child: Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Row(
                      children: [
                        const Icon(
                          Icons.sensors_rounded,
                          color: primaryColor,
                          size: 27,
                        ),
                        const SizedBox(width: 12),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'حالة الأجهزة',
                                style: TextStyle(
                                  fontWeight: FontWeight.bold,
                                  color: textColor,
                                ),
                              ),
                              SizedBox(height: 4),
                              Text(
                                'تابع اتصال أجهزة المزرعة',
                                style: TextStyle(
                                  color: Colors.grey,
                                  fontSize: 12,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 6,
                          ),
                          decoration: BoxDecoration(
                            color: const Color(0xFFE3F0E5),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: const Text(
                            'تجريبي',
                            style: TextStyle(
                              color: primaryColor,
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                        const SizedBox(width: 5),
                        const Icon(
                          Icons.chevron_left_rounded,
                          color: Colors.grey,
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),

        // Bottom Navigation Bar
        bottomNavigationBar: BottomNavigationBar(
          type: BottomNavigationBarType.fixed,
          backgroundColor: Colors.white,
          selectedItemColor: primaryColor,
          unselectedItemColor: Colors.grey,
          showSelectedLabels: false,
          showUnselectedLabels: false,
          elevation: 8,
          currentIndex: 0,
          onTap: (index) {
            if (index == 0) return;

            // Disease Detection
            if (index == 1) {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const DiseaseDetectionScreen(),
                ),
              );
              return;
            }

            // Sensor History
            if (index == 2) {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const SensorHistoryScreen(),
                ),
              );
              return;
            }

            // Alerts
            if (index == 3) {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (context) => const AlertsScreen()),
              );
              return;
            }

            // Profile
            if (index == 4) {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (context) => const ProfileScreen()),
              );
              return;
            }
          },
          items: const [
            BottomNavigationBarItem(
              icon: Icon(Icons.home_rounded, size: 27),
              label: 'الرئيسية',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.camera_alt_rounded, size: 25),
              label: 'كشف الأمراض',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.bar_chart_rounded, size: 27),
              label: 'الحساسات',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.notifications_rounded, size: 25),
              label: 'التنبيهات',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.person_rounded, size: 27),
              label: 'حسابي',
            ),
          ],
        ),
      ),
    );
  }

  // Statistics Card
  Widget _buildStatCard({
    required IconData icon,
    required String label,
    required String value,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 18, horizontal: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 27),
          const SizedBox(height: 12),
          Text(
            value,
            style: TextStyle(
              fontSize: 23,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
          const SizedBox(height: 5),
          Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(color: Colors.grey[600], fontSize: 12),
          ),
        ],
      ),
    );
  }

  // Clickable Field Card
  Widget _buildFieldCard(BuildContext context, FarmField field) {
    return InkWell(
      borderRadius: BorderRadius.circular(17),
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => FieldDetailScreen(fieldName: field.name),
          ),
        );
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 11),
        padding: const EdgeInsets.all(15),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(17),
        ),
        child: Row(
          children: [
            Icon(Icons.chevron_left_rounded, color: Colors.grey[500], size: 25),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    field.name,
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 14,
                      color: textColor,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    field.status,
                    style: TextStyle(color: Colors.grey[600], fontSize: 12),
                  ),
                ],
              ),
            ),
            Container(
              width: 46,
              height: 46,
              decoration: BoxDecoration(
                color: field.iconBgColor,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Icon(field.icon, color: field.iconColor, size: 24),
            ),
          ],
        ),
      ),
    );
  }
}
