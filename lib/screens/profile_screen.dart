import 'package:flutter/material.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  static const Color primaryColor = Color(0xFF3F7D4C);
  static const Color backgroundColor = Color(0xFFF8F8F2);
  static const Color cardColor = Colors.white;
  static const Color textColor = Color(0xFF263528);
  static const Color secondaryColor = Color(0xFF7A887C);

  // User information
  String userName = 'اسم المستخدم';
  String userEmail = 'user@example.com';

  // Farm information
  String farmName = 'مزرعتي الذكية';
  String farmLocation = 'القاهرة';
  String farmArea = '5';

  // Language
  String selectedLanguage = 'العربية';

  // Notification settings
  bool diseaseNotifications = true;
  bool irrigationNotifications = true;
  bool deviceNotifications = true;

  // Show message
  void _showMessage(String message) {
    if (!mounted) return;

    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(message),
          behavior: SnackBarBehavior.floating,
          backgroundColor: primaryColor,
          duration: const Duration(seconds: 2),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
      );
  }

  // Common text style
  TextStyle get _titleStyle =>
      const TextStyle(color: textColor, fontWeight: FontWeight.bold);

  // Section title
  Widget _buildSectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.only(top: 25, bottom: 12),
      child: Text(
        title,
        style: const TextStyle(
          color: secondaryColor,
          fontSize: 14,
          fontWeight: FontWeight.bold,
        ),
      ),
    );
  }

  // Common text field
  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    required IconData icon,
    TextInputType keyboardType = TextInputType.text,
  }) {
    return TextField(
      controller: controller,
      keyboardType: keyboardType,
      textDirection: TextDirection.rtl,
      decoration: InputDecoration(
        labelText: label,
        prefixIcon: Icon(icon, color: primaryColor),
        filled: true,
        fillColor: const Color(0xFFF5F3EE),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 15,
          vertical: 16,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide.none,
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: primaryColor, width: 1.5),
        ),
      ),
    );
  }

  // Farm information dialog
  Future<void> _showFarmDataDialog() async {
    final nameController = TextEditingController(text: farmName);
    final locationController = TextEditingController(text: farmLocation);
    final areaController = TextEditingController(text: farmArea);

    final formKey = GlobalKey<FormState>();

    try {
      await showDialog(
        context: context,
        builder: (dialogContext) {
          return Directionality(
            textDirection: TextDirection.rtl,
            child: AlertDialog(
              title: const Text('بيانات المزرعة'),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
              content: Form(
                key: formKey,
                child: SingleChildScrollView(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      _buildTextField(
                        controller: nameController,
                        label: 'اسم المزرعة',
                        icon: Icons.agriculture,
                      ),
                      const SizedBox(height: 15),
                      _buildTextField(
                        controller: locationController,
                        label: 'موقع المزرعة',
                        icon: Icons.location_on_outlined,
                      ),
                      const SizedBox(height: 15),
                      _buildTextField(
                        controller: areaController,
                        label: 'المساحة بالفدان',
                        icon: Icons.square_foot,
                        keyboardType: const TextInputType.numberWithOptions(
                          decimal: true,
                        ),
                      ),
                    ],
                  ),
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
                  style: ElevatedButton.styleFrom(
                    backgroundColor: primaryColor,
                    foregroundColor: Colors.white,
                  ),
                  onPressed: () {
                    final name = nameController.text.trim();
                    final location = locationController.text.trim();
                    final area = areaController.text.trim();
                    final areaValue = double.tryParse(area);

                    if (name.isEmpty || location.isEmpty || area.isEmpty) {
                      _showMessage('من فضلك أكمل جميع البيانات');
                      return;
                    }

                    if (areaValue == null ||
                        !areaValue.isFinite ||
                        areaValue <= 0) {
                      _showMessage('من فضلك أدخل مساحة صحيحة');
                      return;
                    }

                    setState(() {
                      farmName = name;
                      farmLocation = location;
                      farmArea = area;
                    });

                    Navigator.pop(dialogContext);
                    _showMessage('تم تحديث بيانات المزرعة بنجاح');
                  },
                  child: const Text('حفظ التغييرات'),
                ),
              ],
            ),
          );
        },
      );
    } finally {
      nameController.dispose();
      locationController.dispose();
      areaController.dispose();
    }
  }

  // Notification settings
  void _showNotificationSettings() {
    showDialog(
      context: context,
      builder: (dialogContext) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return Directionality(
              textDirection: TextDirection.rtl,
              child: AlertDialog(
                title: const Text('إعدادات الإشعارات'),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20),
                ),
                content: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _notificationTile(
                      title: 'تنبيهات الأمراض',
                      subtitle: 'إشعارات اكتشاف الأمراض',
                      icon: Icons.coronavirus_outlined,
                      value: diseaseNotifications,
                      onChanged: (value) {
                        setDialogState(() {
                          diseaseNotifications = value;
                        });
                        setState(() {});
                      },
                    ),
                    const Divider(),
                    _notificationTile(
                      title: 'تنبيهات الري',
                      subtitle: 'تذكيرات احتياج الحقول للري',
                      icon: Icons.water_drop_outlined,
                      value: irrigationNotifications,
                      onChanged: (value) {
                        setDialogState(() {
                          irrigationNotifications = value;
                        });
                        setState(() {});
                      },
                    ),
                    const Divider(),
                    _notificationTile(
                      title: 'تنبيهات الأجهزة',
                      subtitle: 'إشعارات حالة اتصال الأجهزة',
                      icon: Icons.sensors,
                      value: deviceNotifications,
                      onChanged: (value) {
                        setDialogState(() {
                          deviceNotifications = value;
                        });
                        setState(() {});
                      },
                    ),
                  ],
                ),
                actions: [
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: primaryColor,
                      foregroundColor: Colors.white,
                    ),
                    onPressed: () {
                      Navigator.pop(dialogContext);
                      _showMessage('تم تحديث إعدادات الإشعارات');
                    },
                    child: const Text('حفظ'),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  // Notification tile
  Widget _notificationTile({
    required String title,
    required String subtitle,
    required IconData icon,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) {
    return SwitchListTile(
      contentPadding: EdgeInsets.zero,
      activeTrackColor: primaryColor,
      secondary: Icon(icon, color: primaryColor),
      title: Text(
        title,
        style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
      ),
      subtitle: Text(subtitle, style: const TextStyle(fontSize: 12)),
      value: value,
      onChanged: onChanged,
    );
  }

  // Language settings
  void _showLanguageSettings() {
    String temporaryLanguage = selectedLanguage;

    showDialog(
      context: context,
      builder: (dialogContext) {
        return Directionality(
          textDirection: TextDirection.rtl,
          child: StatefulBuilder(
            builder: (context, setDialogState) {
              return AlertDialog(
                title: const Text('اختيار اللغة'),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20),
                ),
                content: DropdownButtonFormField<String>(
                  initialValue: temporaryLanguage,
                  decoration: InputDecoration(
                    labelText: 'لغة التطبيق',
                    prefixIcon: const Icon(Icons.language, color: primaryColor),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  items: const [
                    DropdownMenuItem(value: 'العربية', child: Text('العربية')),
                    DropdownMenuItem(value: 'English', child: Text('English')),
                  ],
                  onChanged: (value) {
                    if (value == null) return;

                    setDialogState(() {
                      temporaryLanguage = value;
                    });
                  },
                ),
                actions: [
                  TextButton(
                    onPressed: () {
                      Navigator.pop(dialogContext);
                    },
                    child: const Text('إلغاء'),
                  ),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: primaryColor,
                      foregroundColor: Colors.white,
                    ),
                    onPressed: () {
                      setState(() {
                        selectedLanguage = temporaryLanguage;
                      });

                      Navigator.pop(dialogContext);

                      _showMessage('تم اختيار اللغة: $selectedLanguage');
                    },
                    child: const Text('حفظ'),
                  ),
                ],
              );
            },
          ),
        );
      },
    );
  }

  // Offline data screen
  void _openOfflineData() {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) {
          return Directionality(
            textDirection: TextDirection.rtl,
            child: Scaffold(
              backgroundColor: backgroundColor,
              appBar: AppBar(
                backgroundColor: backgroundColor,
                elevation: 0,
                title: Text('البيانات المحفوظة', style: _titleStyle),
                iconTheme: const IconThemeData(color: textColor),
              ),
              body: ListView(
                padding: const EdgeInsets.all(20),
                children: [
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: const Color(0xFFE3F0E5),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: const Row(
                      children: [
                        Icon(Icons.offline_pin, color: primaryColor, size: 28),
                        SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            'يمكنك الاطلاع على بيانات العرض '
                            'التجريبية حتى بدون اتصال بالإنترنت.',
                            style: TextStyle(color: textColor, height: 1.6),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),
                  _offlineCard(Icons.agriculture, 'اسم المزرعة', farmName),
                  _offlineCard(
                    Icons.location_on_outlined,
                    'موقع المزرعة',
                    farmLocation,
                  ),
                  _offlineCard(Icons.square_foot, 'المساحة', '$farmArea فدان'),
                  _offlineCard(Icons.grass, 'عدد الحقول', '3 حقول تجريبية'),
                  _offlineCard(Icons.sensors, 'حالة الأجهزة', 'بيانات تجريبية'),
                  const SizedBox(height: 10),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFFF4E5),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Text(
                      'ملاحظة: هذه البيانات للعرض فقط، '
                      'والتخزين المحلي الدائم سيتم تفعيله '
                      'في مرحلة لاحقة.',
                      style: TextStyle(
                        color: Color(0xFF8A6428),
                        fontSize: 12,
                        height: 1.6,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  // Offline data card
  Widget _offlineCard(IconData icon, String title, String value) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: const Color(0xFFE3F0E5),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: primaryColor, size: 24),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(color: secondaryColor, fontSize: 12),
                ),
                const SizedBox(height: 5),
                Text(
                  value,
                  style: const TextStyle(
                    color: textColor,
                    fontWeight: FontWeight.bold,
                    fontSize: 15,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // Help and support
  void _showHelpAndSupport() {
    showDialog(
      context: context,
      builder: (dialogContext) {
        return Directionality(
          textDirection: TextDirection.rtl,
          child: AlertDialog(
            title: const Text('المساعدة والدعم'),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(20),
            ),
            content: const SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'مرحباً بك في Smart Farm App',
                    style: TextStyle(
                      color: primaryColor,
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  SizedBox(height: 15),
                  Text(
                    'كيف تستخدم التطبيق؟',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  SizedBox(height: 8),
                  Text(
                    '• من الرئيسية يمكنك متابعة حقولك.\n'
                    '• من كشف الأمراض يمكنك اختيار صورة للنبات.\n'
                    '• من الحساسات يمكنك مراجعة سجل القراءات.\n'
                    '• من إدارة الأجهزة يمكنك متابعة الأجهزة.\n'
                    '• من التنبيهات يمكنك مراجعة التنبيهات.',
                    style: TextStyle(height: 1.7),
                  ),
                  SizedBox(height: 15),
                  Text(
                    'بعض الوظائف تحتاج إلى ربط Backend '
                    'والأجهزة الحقيقية حتى تعمل بصورة كاملة.',
                    style: TextStyle(color: secondaryColor, height: 1.5),
                  ),
                ],
              ),
            ),
            actions: [
              TextButton(
                onPressed: () {
                  Navigator.pop(dialogContext);
                },
                child: const Text(
                  'إغلاق',
                  style: TextStyle(color: primaryColor),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  // Logout confirmation
  void _confirmLogout() {
    showDialog(
      context: context,
      builder: (dialogContext) {
        return Directionality(
          textDirection: TextDirection.rtl,
          child: AlertDialog(
            title: const Text('تسجيل الخروج'),
            content: const Text('هل أنت متأكد أنك تريد تسجيل الخروج؟'),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(20),
            ),
            actions: [
              TextButton(
                onPressed: () {
                  Navigator.pop(dialogContext);
                },
                child: const Text('إلغاء'),
              ),
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFB23B3B),
                  foregroundColor: Colors.white,
                ),
                onPressed: () {
                  Navigator.pop(dialogContext);

                  Navigator.of(context).popUntil((route) => route.isFirst);
                },
                child: const Text('تسجيل الخروج'),
              ),
            ],
          ),
        );
      },
    );
  }

  // Profile header
  Widget _buildProfileHeader() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 34,
            backgroundColor: const Color(0xFFE3F0E5),
            child: Text(
              userName.isNotEmpty ? userName[0] : 'م',
              style: const TextStyle(
                fontSize: 28,
                color: primaryColor,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
          const SizedBox(width: 15),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  userName,
                  style: const TextStyle(
                    color: textColor,
                    fontSize: 17,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  userEmail,
                  style: const TextStyle(color: secondaryColor, fontSize: 12),
                ),
                const SizedBox(height: 8),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 5,
                  ),
                  decoration: BoxDecoration(
                    color: const Color(0xFFE3F0E5),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: const Text(
                    'مزارع',
                    style: TextStyle(
                      color: primaryColor,
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // Statistics card
  Widget _buildStatCard({
    required String value,
    required String label,
    required IconData icon,
  }) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 18, horizontal: 8),
        decoration: BoxDecoration(
          color: cardColor,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: Colors.grey.shade200),
        ),
        child: Column(
          children: [
            Icon(icon, color: primaryColor, size: 24),
            const SizedBox(height: 10),
            Text(
              value,
              style: const TextStyle(
                color: textColor,
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 5),
            Text(
              label,
              textAlign: TextAlign.center,
              style: const TextStyle(color: secondaryColor, fontSize: 12),
            ),
          ],
        ),
      ),
    );
  }

  // Settings option
  Widget _buildOption({
    required IconData icon,
    required String title,
    String? subtitle,
    required VoidCallback onTap,
    Color? iconColor,
  }) {
    return ListTile(
      onTap: onTap,
      leading: Container(
        padding: const EdgeInsets.all(9),
        decoration: BoxDecoration(
          color: const Color(0xFFE3F0E5),
          borderRadius: BorderRadius.circular(11),
        ),
        child: Icon(icon, color: iconColor ?? primaryColor, size: 22),
      ),
      title: Text(
        title,
        style: const TextStyle(
          color: textColor,
          fontWeight: FontWeight.w600,
          fontSize: 14,
        ),
      ),
      subtitle: subtitle == null
          ? null
          : Text(
              subtitle,
              style: const TextStyle(fontSize: 12, color: secondaryColor),
            ),
      trailing: const Icon(Icons.chevron_left, color: Colors.grey),
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
    );
  }

  // Settings container
  Widget _buildSettingsContainer(List<Widget> children) {
    return Container(
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Column(children: children),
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
          title: Text(
            'الملف الشخصي',
            style: _titleStyle.copyWith(fontSize: 19),
          ),
        ),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Profile header
                _buildProfileHeader(),

                const SizedBox(height: 20),

                // Statistics
                Row(
                  children: [
                    _buildStatCard(
                      value: '3',
                      label: 'حقول مسجلة',
                      icon: Icons.grass,
                    ),
                    const SizedBox(width: 12),
                    _buildStatCard(
                      value: '6 شهور',
                      label: 'عضو منذ',
                      icon: Icons.calendar_month,
                    ),
                  ],
                ),

                // Account section
                _buildSectionTitle('الحساب'),

                _buildSettingsContainer([
                  _buildOption(
                    icon: Icons.agriculture,
                    title: 'بيانات المزرعة',
                    subtitle: farmName,
                    onTap: _showFarmDataDialog,
                  ),
                  const Divider(height: 1, indent: 15),
                  _buildOption(
                    icon: Icons.notifications_outlined,
                    title: 'إعدادات الإشعارات',
                    subtitle: 'إدارة تنبيهات التطبيق',
                    onTap: _showNotificationSettings,
                  ),
                  const Divider(height: 1, indent: 15),
                  _buildOption(
                    icon: Icons.language,
                    title: 'اللغة',
                    subtitle: selectedLanguage,
                    onTap: _showLanguageSettings,
                  ),
                ]),

                // General section
                _buildSectionTitle('عام'),

                _buildSettingsContainer([
                  _buildOption(
                    icon: Icons.offline_pin,
                    title: 'البيانات المحفوظة',
                    subtitle: 'عرض البيانات التجريبية',
                    onTap: _openOfflineData,
                  ),
                  const Divider(height: 1, indent: 15),
                  _buildOption(
                    icon: Icons.help_outline,
                    title: 'المساعدة والدعم',
                    subtitle: 'تعرف على كيفية استخدام التطبيق',
                    onTap: _showHelpAndSupport,
                  ),
                ]),

                const SizedBox(height: 25),

                // Logout button
                SizedBox(
                  width: double.infinity,
                  height: 55,
                  child: ElevatedButton.icon(
                    onPressed: _confirmLogout,
                    icon: const Icon(Icons.logout),
                    label: const Text(
                      'تسجيل الخروج',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFFFCEAEA),
                      foregroundColor: const Color(0xFF9B4141),
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                  ),
                ),

                const SizedBox(height: 20),

                const Center(
                  child: Text(
                    'Smart Farm App',
                    style: TextStyle(color: secondaryColor, fontSize: 12),
                  ),
                ),

                const SizedBox(height: 10),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
