import 'package:flutter/material.dart';

import '../services/device_services.dart';
import 'home_dashboard_screen.dart';

class ConnectDeviceScreen extends StatefulWidget {
  final int fieldId;
  final String farmName;
  final String fieldName;
  final String farmerName;

  const ConnectDeviceScreen({
    super.key,
    required this.fieldId,
    required this.farmName,
    required this.fieldName,
    required this.farmerName,
  });

  @override
  State<ConnectDeviceScreen> createState() => _ConnectDeviceScreenState();
}

class _ConnectDeviceScreenState extends State<ConnectDeviceScreen> {
  final _formKey = GlobalKey<FormState>();
  final _deviceIdController = TextEditingController();

  String? _selectedNetwork;
  bool _isPaired = false;
  bool _isLoading = false;

  static const Color primary = Color(0xFF3F7D4C);
  static const Color background = Color(0xFFF8F8F2);
  static const Color inputBackground = Color(0xFFF1F3ED);

  final List<String> _networks = [
    'Farm_Network_2.4',
    'Home_WiFi_2.4',
    'Green_House_WiFi',
  ];

  @override
  void dispose() {
    _deviceIdController.dispose();
    super.dispose();
  }

  InputDecoration _inputDecoration({
    required String hint,
    required IconData icon,
  }) {
    return InputDecoration(
      hintText: hint,
      prefixIcon: Icon(icon, color: primary),
      filled: true,
      fillColor: inputBackground,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 17),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(15),
        borderSide: BorderSide.none,
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(15),
        borderSide: const BorderSide(color: Color(0xFFE5E9E0)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(15),
        borderSide: const BorderSide(color: primary, width: 1.5),
      ),
    );
  }

  Future<void> _pairDevice() async {
    if (_isLoading) return;
    if (!_formKey.currentState!.validate()) return;

    if (_selectedNetwork == null) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text('من فضلك اختر شبكة Wi-Fi')));
      return;
    }

    setState(() {
      _isLoading = true;
    });

    try {
      await DeviceServices.registerAndConnect(
        fieldId: widget.fieldId,
        deviceUid: _deviceIdController.text.trim(),
        name: 'جهاز ${widget.fieldName}',
      );

      if (!mounted) return;

      setState(() {
        _isPaired = true;
      });

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('تم تسجيل الجهاز وربطه بالحقل'),
          backgroundColor: primary,
        ),
      );
    } catch (e) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            e.toString().replaceFirst('Exception: ', ''),
            textDirection: TextDirection.rtl,
          ),
          backgroundColor: Colors.red.shade700,
          behavior: SnackBarBehavior.floating,
        ),
      );
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  void _finishSetup() {
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (context) =>
            HomeDashboardScreen(farmerName: widget.farmerName),
      ),
    );
  }

  Widget _buildProgress() {
    return Row(
      children: [
        _progressItem('1', 'المزرعة'),
        Expanded(child: Container(height: 3, color: primary)),
        _progressItem('2', 'الحقل'),
        Expanded(child: Container(height: 3, color: primary)),
        _progressItem('3', 'الجهاز'),
      ],
    );
  }

  Widget _progressItem(String number, String label) {
    return Column(
      children: [
        Container(
          width: 34,
          height: 34,
          decoration: const BoxDecoration(
            color: primary,
            shape: BoxShape.circle,
          ),
          alignment: Alignment.center,
          child: Text(
            number,
            style: const TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
        const SizedBox(height: 6),
        Text(
          label,
          style: const TextStyle(
            fontSize: 11,
            color: primary,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: background,
        appBar: AppBar(
          backgroundColor: background,
          elevation: 0,
          foregroundColor: const Color(0xFF263B2A),
          title: const Text(
            'ربط جهاز ESP32',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
        ),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 15),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildProgress(),

                  const SizedBox(height: 30),

                  Center(
                    child: Container(
                      width: 125,
                      height: 125,
                      decoration: BoxDecoration(
                        color: primary.withValues(alpha: 0.12),
                        borderRadius: BorderRadius.circular(35),
                      ),
                      child: const Icon(
                        Icons.memory_rounded,
                        size: 75,
                        color: primary,
                      ),
                    ),
                  ),

                  const SizedBox(height: 20),

                  const Center(
                    child: Text(
                      'اربط جهازك الذكي',
                      style: TextStyle(
                        fontSize: 23,
                        fontWeight: FontWeight.bold,
                        color: Color(0xFF263B2A),
                      ),
                    ),
                  ),

                  const SizedBox(height: 8),

                  Center(
                    child: Text(
                      'جهّز جهاز ESP32 لمتابعة بيانات مزرعتك',
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 13, color: Colors.grey[600]),
                    ),
                  ),

                  const SizedBox(height: 28),

                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(17),
                      border: Border.all(color: const Color(0xFFE5E9E0)),
                    ),
                    child: Column(
                      children: [
                        _infoRow(
                          Icons.agriculture_outlined,
                          'المزرعة',
                          widget.farmName,
                        ),
                        const Divider(height: 24),
                        _infoRow(
                          Icons.grass_outlined,
                          'الحقل',
                          widget.fieldName,
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 25),

                  const Text(
                    'معرف الجهاز (Device ID)',
                    style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                  ),

                  const SizedBox(height: 9),

                  TextFormField(
                    controller: _deviceIdController,
                    textCapitalization: TextCapitalization.none,
                    decoration: _inputDecoration(
                      hint: 'مثال: ESP32-001',
                      icon: Icons.developer_board_outlined,
                    ),
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'من فضلك أدخل معرف الجهاز';
                      }

                      if (value.trim().length < 4) {
                        return 'معرف الجهاز قصير جداً';
                      }

                      return null;
                    },
                  ),

                  const SizedBox(height: 22),

                  const Text(
                    'شبكة Wi-Fi',
                    style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                  ),

                  const SizedBox(height: 9),

                  DropdownButtonFormField<String>(
                    initialValue: _selectedNetwork,
                    isExpanded: true,
                    decoration: _inputDecoration(
                      hint: 'اختر شبكة Wi-Fi',
                      icon: Icons.wifi_rounded,
                    ),
                    items: _networks.map((network) {
                      return DropdownMenuItem(
                        value: network,
                        child: Text(network),
                      );
                    }).toList(),
                    onChanged: (value) {
                      setState(() {
                        _selectedNetwork = value;
                        _isPaired = false;
                      });
                    },
                    validator: (value) {
                      if (value == null) {
                        return 'من فضلك اختر شبكة Wi-Fi';
                      }
                      return null;
                    },
                  ),

                  const SizedBox(height: 25),

                  if (_isPaired)
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(15),
                      decoration: BoxDecoration(
                        color: primary.withValues(alpha: 0.08),
                        borderRadius: BorderRadius.circular(15),
                      ),
                      child: const Row(
                        children: [
                          Icon(Icons.check_circle, color: primary),
                          SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              'تم ربط الجهاز بالحقل. ستظهر القراءات '
                              'عندما يبدأ الجهاز بإرسال بياناته.',
                              style: TextStyle(color: primary, fontSize: 13),
                            ),
                          ),
                        ],
                      ),
                    ),

                  const SizedBox(height: 20),

                  SizedBox(
                    width: double.infinity,
                    height: 55,
                    child: ElevatedButton(
                      onPressed: _isLoading
                          ? null
                          : (_isPaired ? _finishSetup : _pairDevice),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: primary,
                        foregroundColor: Colors.white,
                        elevation: 2,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(15),
                        ),
                      ),
                      child: _isLoading
                          ? const SizedBox(
                              width: 24,
                              height: 24,
                              child: CircularProgressIndicator(
                                color: Colors.white,
                                strokeWidth: 2.5,
                              ),
                            )
                          : Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(
                                  _isPaired
                                      ? Icons.arrow_back_rounded
                                      : Icons.link_rounded,
                                ),
                                const SizedBox(width: 10),
                                Text(
                                  _isPaired
                                      ? 'الانتقال إلى لوحة التحكم'
                                      : 'إقران الجهاز',
                                  style: const TextStyle(
                                    fontSize: 15,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                    ),
                  ),

                  if (!_isPaired)
                    Center(
                      child: TextButton(
                        onPressed: _isLoading ? null : _finishSetup,
                        child: const Text('تخطي الآن'),
                      ),
                    ),

                  const SizedBox(height: 22),

                  Center(
                    child: Text(
                      'مزرعتي الذكية 🌱',
                      style: TextStyle(color: Colors.grey[500], fontSize: 12),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _infoRow(IconData icon, String title, String value) {
    return Row(
      children: [
        Icon(icon, color: primary, size: 23),
        const SizedBox(width: 12),
        Text(
          '$title:',
          style: const TextStyle(color: Colors.grey, fontSize: 13),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            value,
            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
          ),
        ),
      ],
    );
  }
}
