import 'package:flutter/material.dart';

class DeviceManagementScreen extends StatefulWidget {
  const DeviceManagementScreen({super.key});

  @override
  State<DeviceManagementScreen> createState() => _DeviceManagementScreenState();
}

class _DeviceManagementScreenState extends State<DeviceManagementScreen> {
  static const Color primaryColor = Color(0xFF3F7D4C);
  static const Color backgroundColor = Color(0xFFF8F8F2);
  static const Color textColor = Color(0xFF263528);

  final List<Map<String, dynamic>> devices = [
    {
      'name': 'حقل الطماطم',
      'id': 'FRM-TM-001',
      'connected': true,
      'signal': 78,
      'battery': 85,
      'lastSeen': 'متصل الآن',
    },
    {
      'name': 'حقل الخيار',
      'id': 'FRM-KH-002',
      'connected': true,
      'signal': 92,
      'battery': 96,
      'lastSeen': 'متصل الآن',
    },
    {
      'name': 'حقل الفلفل',
      'id': 'FRM-FL-003',
      'connected': false,
      'signal': 0,
      'battery': 0,
      'lastSeen': 'آخر ظهور منذ 18 ساعة',
    },
  ];

  int get connectedDevices =>
      devices.where((device) => device['connected'] == true).length;

  void _showMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: primaryColor,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  void _showAddDeviceDialog() {
    final nameController = TextEditingController();
    final idController = TextEditingController();

    showDialog(
      context: context,
      builder: (dialogContext) {
        return AlertDialog(
          backgroundColor: Colors.white,
          title: const Text('إضافة جهاز جديد', textAlign: TextAlign.right),
          content: Directionality(
            textDirection: TextDirection.rtl,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: nameController,
                  decoration: const InputDecoration(
                    labelText: 'اسم الحقل',
                    hintText: 'مثال: حقل الطماطم',
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: idController,
                  decoration: const InputDecoration(
                    labelText: 'معرف الجهاز',
                    hintText: 'مثال: FRM-TM-004',
                  ),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(dialogContext);
              },
              child: const Text('إلغاء'),
            ),
            ElevatedButton(
              onPressed: () {
                final name = nameController.text.trim();
                final id = idController.text.trim();

                if (name.isEmpty || id.isEmpty) {
                  _showMessage('من فضلك أدخل اسم الحقل ومعرف الجهاز');
                  return;
                }

                final exists = devices.any(
                  (device) =>
                      device['id'].toString().toLowerCase() == id.toLowerCase(),
                );

                if (exists) {
                  _showMessage('معرف الجهاز موجود بالفعل');
                  return;
                }

                setState(() {
                  devices.add({
                    'name': name,
                    'id': id,
                    'connected': false,
                    'signal': 0,
                    'battery': 0,
                    'lastSeen': 'لم يتم الاتصال بعد',
                  });
                });

                Navigator.pop(dialogContext);
                _showMessage('تمت إضافة الجهاز تجريبياً');
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: primaryColor,
                foregroundColor: Colors.white,
              ),
              child: const Text('إضافة'),
            ),
          ],
        );
      },
    ).then((_) {
      nameController.dispose();
      idController.dispose();
    });
  }

  Widget _buildSummaryCard({
    required String title,
    required String value,
    required IconData icon,
  }) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 18),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(15),
          border: Border.all(color: const Color(0xFFE5E5D9)),
        ),
        child: Column(
          children: [
            Icon(icon, color: primaryColor, size: 25),
            const SizedBox(height: 10),
            Text(
              value,
              style: const TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: textColor,
              ),
            ),
            const SizedBox(height: 5),
            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 12, color: Colors.grey),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDeviceCard(Map<String, dynamic> device) {
    final bool connected = device['connected'] as bool;
    final int signal = device['signal'] as int;
    final int battery = device['battery'] as int;

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: connected ? const Color(0xFFE0E5DA) : const Color(0xFFE5B85C),
          width: 1.3,
        ),
      ),
      child: Column(
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(11),
                decoration: BoxDecoration(
                  color: connected
                      ? const Color(0xFFEDF4E6)
                      : const Color(0xFFFFF0DB),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(Icons.settings, color: textColor, size: 25),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'ESP32 — ${device['name']}',
                      style: const TextStyle(
                        color: textColor,
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                      ),
                    ),
                    const SizedBox(height: 5),
                    Text(
                      'ID: ${device['id']}',
                      style: const TextStyle(color: Colors.grey, fontSize: 12),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: connected
                      ? const Color(0xFFE8F3DF)
                      : const Color(0xFFFFEED8),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  connected ? 'متصل' : 'غير متصل',
                  style: TextStyle(
                    color: connected ? primaryColor : const Color(0xFFB77925),
                    fontWeight: FontWeight.bold,
                    fontSize: 12,
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height: 18),

          if (connected)
            Row(
              children: [
                const Icon(
                  Icons.signal_cellular_alt,
                  color: Color(0xFFE99A20),
                  size: 20,
                ),
                const SizedBox(width: 5),
                Text(
                  'قوة الإشارة $signal%',
                  style: const TextStyle(color: Colors.grey, fontSize: 12),
                ),
                const Spacer(),
                const Icon(Icons.battery_full, color: primaryColor, size: 20),
                const SizedBox(width: 5),
                Text(
                  '$battery%',
                  style: const TextStyle(color: Colors.grey, fontSize: 12),
                ),
              ],
            )
          else
            Row(
              children: [
                const Icon(Icons.access_time, color: Colors.orange, size: 19),
                const SizedBox(width: 6),
                Text(
                  device['lastSeen'].toString(),
                  style: const TextStyle(color: Colors.grey, fontSize: 12),
                ),
              ],
            ),

          const SizedBox(height: 10),

          Align(
            alignment: Alignment.centerLeft,
            child: TextButton.icon(
              onPressed: () {
                _showMessage(
                  'إعدادات ${device['name']} ستتوفر بعد ربط الجهاز الحقيقي',
                );
              },
              icon: const Icon(Icons.settings_outlined, size: 17),
              label: const Text('إعدادات الجهاز'),
              style: TextButton.styleFrom(foregroundColor: primaryColor),
            ),
          ),
        ],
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
          centerTitle: true,
          foregroundColor: textColor,
          title: const Text(
            'الأجهزة',
            style: TextStyle(fontWeight: FontWeight.bold, fontSize: 19),
          ),
          actions: [
            IconButton(
              onPressed: _showAddDeviceDialog,
              icon: const Icon(Icons.add, color: Color(0xFF35658F), size: 28),
              tooltip: 'إضافة جهاز',
            ),
          ],
        ),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    _buildSummaryCard(
                      title: 'أجهزة متصلة',
                      value: '$connectedDevices / ${devices.length}',
                      icon: Icons.devices,
                    ),
                    const SizedBox(width: 12),
                    _buildSummaryCard(
                      title: 'آخر مزامنة',
                      value: '2 د',
                      icon: Icons.sync,
                    ),
                  ],
                ),

                const SizedBox(height: 25),

                const Text(
                  'أجهزتي',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: textColor,
                  ),
                ),

                const SizedBox(height: 15),

                ...devices.map(_buildDeviceCard),

                const SizedBox(height: 12),

                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFFEAF2FA),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Text(
                    'ملاحظة: بيانات الاتصال والإشارة والبطارية تجريبية '
                    'حالياً، وسيتم تحديثها عند ربط أجهزة ESP32 الحقيقية.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: Color(0xFF35658F),
                      fontSize: 12,
                      height: 1.6,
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
