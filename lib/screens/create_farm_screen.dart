import 'package:flutter/material.dart';

import 'add_field_screen.dart';
import '../services/farm_services.dart';

class CreateFarmScreen extends StatefulWidget {
  final String farmerName;

  const CreateFarmScreen({super.key, required this.farmerName});

  @override
  State<CreateFarmScreen> createState() => _CreateFarmScreenState();
}

class _CreateFarmScreenState extends State<CreateFarmScreen> {
  final _formKey = GlobalKey<FormState>();

  final _nameController = TextEditingController();
  final _locationController = TextEditingController();
  final _areaController = TextEditingController();

  String _selectedUnit = 'هكتار';
  bool _isLoading = false;

  static const Color primary = Color(0xFF3F7D4C);
  static const Color background = Color(0xFFF8F8F2);
  static const Color inputBackground = Color(0xFFF1F3ED);

  @override
  void dispose() {
    _nameController.dispose();
    _locationController.dispose();
    _areaController.dispose();
    super.dispose();
  }

  Future<void> _handleContinue() async {
    if (_isLoading) return;
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _isLoading = true;
    });

    try {
      final farmId = await FarmService.createFarm(
        name: _nameController.text.trim(),
        location: _locationController.text.trim(),
        area: double.parse(_areaController.text.trim()),
      );

      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'تم إنشاء المزرعة بنجاح',
            textDirection: TextDirection.rtl,
          ),
          backgroundColor: primary,
        ),
      );

      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (context) => AddFieldScreen(
            farmId: farmId,
            farmName: _nameController.text.trim(),
            farmerName: widget.farmerName,
          ),
        ),
      );
    } catch (e) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'تعذر إنشاء المزرعة: ${e.toString().replaceFirst('Exception: ', '')}',
            textDirection: TextDirection.rtl,
          ),
          backgroundColor: Colors.red,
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

  Widget _buildLabel(String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 9),
      child: Text(
        text,
        style: const TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          color: Color(0xFF303B32),
        ),
      ),
    );
  }

  InputDecoration _inputDecoration({
    required String hint,
    required IconData icon,
    Widget? suffix,
  }) {
    return InputDecoration(
      hintText: hint,
      hintStyle: const TextStyle(color: Colors.grey, fontSize: 13),
      prefixIcon: Icon(icon, color: primary, size: 21),
      suffixIcon: suffix,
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
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(15),
        borderSide: const BorderSide(color: Colors.red),
      ),
    );
  }

  Widget _buildProgress() {
    return Row(
      children: [
        _progressItem('1', 'المزرعة', true),
        Expanded(child: Container(height: 3, color: Colors.grey[300])),
        _progressItem('2', 'الحقل', false),
        Expanded(child: Container(height: 3, color: Colors.grey[300])),
        _progressItem('3', 'الجهاز', false),
      ],
    );
  }

  Widget _progressItem(String number, String label, bool active) {
    return Column(
      children: [
        Container(
          width: 34,
          height: 34,
          decoration: BoxDecoration(
            color: active ? primary : Colors.grey[200],
            shape: BoxShape.circle,
          ),
          alignment: Alignment.center,
          child: Text(
            number,
            style: TextStyle(
              color: active ? Colors.white : Colors.grey[600],
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
        const SizedBox(height: 6),
        Text(
          label,
          style: TextStyle(
            fontSize: 11,
            color: active ? primary : Colors.grey,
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
            'إعداد المزرعة',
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

                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: primary,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'مرحباً بك في مزرعتك!',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 19,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                'أهلاً ${widget.farmerName}، '
                                'لنبدأ بإضافة بيانات مزرعتك.',
                                style: const TextStyle(
                                  color: Colors.white70,
                                  fontSize: 12,
                                  height: 1.6,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 10),
                        const Icon(
                          Icons.agriculture_rounded,
                          color: Colors.white,
                          size: 48,
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 28),

                  const Text(
                    'إنشاء مزرعة جديدة',
                    style: TextStyle(
                      fontSize: 23,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF263B2A),
                    ),
                  ),

                  const SizedBox(height: 8),

                  Text(
                    'أدخل البيانات الأساسية لمزرعتك',
                    style: TextStyle(color: Colors.grey[600], fontSize: 13),
                  ),

                  const SizedBox(height: 25),

                  _buildLabel('اسم المزرعة'),

                  TextFormField(
                    controller: _nameController,
                    textInputAction: TextInputAction.next,
                    decoration: _inputDecoration(
                      hint: 'مثال: مزرعة الوادي الأخضر',
                      icon: Icons.grass_rounded,
                    ),
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'من فضلك أدخل اسم المزرعة';
                      }

                      if (value.trim().length < 3) {
                        return 'اسم المزرعة قصير جداً';
                      }

                      return null;
                    },
                  ),

                  const SizedBox(height: 22),

                  _buildLabel('موقع المزرعة'),

                  TextFormField(
                    controller: _locationController,
                    textInputAction: TextInputAction.next,
                    decoration: _inputDecoration(
                      hint: 'المدينة أو المنطقة',
                      icon: Icons.location_on_outlined,
                    ),
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'من فضلك أدخل موقع المزرعة';
                      }

                      return null;
                    },
                  ),

                  const SizedBox(height: 22),

                  _buildLabel('مساحة المزرعة'),

                  TextFormField(
                    controller: _areaController,
                    keyboardType: const TextInputType.numberWithOptions(
                      decimal: true,
                    ),
                    textInputAction: TextInputAction.done,
                    decoration: _inputDecoration(
                      hint: 'مثال: 12.5',
                      icon: Icons.square_foot_rounded,
                      suffix: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        child: DropdownButtonHideUnderline(
                          child: DropdownButton<String>(
                            value: _selectedUnit,
                            items: const [
                              DropdownMenuItem(
                                value: 'هكتار',
                                child: Text('هكتار'),
                              ),
                              DropdownMenuItem(
                                value: 'فدان',
                                child: Text('فدان'),
                              ),
                              DropdownMenuItem(
                                value: 'متر مربع',
                                child: Text('م²'),
                              ),
                            ],
                            onChanged: (value) {
                              if (value != null) {
                                setState(() {
                                  _selectedUnit = value;
                                });
                              }
                            },
                          ),
                        ),
                      ),
                    ),
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'من فضلك أدخل مساحة المزرعة';
                      }

                      final area = double.tryParse(value.trim());

                      if (area == null || !area.isFinite || area <= 0) {
                        return 'من فضلك أدخل مساحة صحيحة';
                      }

                      return null;
                    },
                  ),

                  const SizedBox(height: 30),

                  SizedBox(
                    width: double.infinity,
                    height: 55,
                    child: ElevatedButton(
                      onPressed: _isLoading ? null : _handleContinue,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: primary,
                        foregroundColor: Colors.white,
                        disabledBackgroundColor: primary.withValues(alpha: 0.6),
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
                          : const Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Text(
                                  'استمرار',
                                  style: TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                SizedBox(width: 10),
                                Icon(Icons.arrow_back_rounded),
                              ],
                            ),
                    ),
                  ),

                  const SizedBox(height: 22),

                  Center(
                    child: Text(
                      'مزرعتي الذكية 🌱',
                      style: TextStyle(color: Colors.grey[500], fontSize: 12),
                    ),
                  ),

                  const SizedBox(height: 15),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
