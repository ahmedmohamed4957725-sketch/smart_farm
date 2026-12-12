import 'package:flutter/material.dart';

import '../services/api_services.dart';
import 'connect_device_screen.dart';

class AddFieldScreen extends StatefulWidget {
  final String farmName;
  final String farmerName;
  final int farmId;

  const AddFieldScreen({
    super.key,
    required this.farmName,
    required this.farmerName,
    required this.farmId,
  });

  @override
  State<AddFieldScreen> createState() => _AddFieldScreenState();
}

class _AddFieldScreenState extends State<AddFieldScreen> {
  final _formKey = GlobalKey<FormState>();

  final _fieldNameController = TextEditingController();
  final _fieldAreaController = TextEditingController();

  String _selectedUnit = 'فدان';
  int? _selectedCropId;

  bool _isLoading = false;
  bool _isLoadingCrops = true;

  String? _cropsError;

  // يحتفظ برقم الحقل لو فشل ربط المحصول بعد إنشائه.
  int? _createdFieldId;

  List<Map<String, dynamic>> _crops = [];

  static const Color primary = Color(0xFF3F7D4C);
  static const Color background = Color(0xFFF8F8F2);
  static const Color inputBackground = Color(0xFFF1F3ED);

  @override
  void initState() {
    super.initState();
    _loadCrops();
  }

  @override
  void dispose() {
    _fieldNameController.dispose();
    _fieldAreaController.dispose();
    super.dispose();
  }

  Future<void> _loadCrops() async {
    setState(() {
      _isLoadingCrops = true;
      _cropsError = null;
    });

    try {
      final response = await ApiService.get('/crops/all');

      if (response is! Map || response['crops'] is! List) {
        throw Exception('استجابة المحاصيل من السيرفر غير صحيحة.');
      }

      final List<Map<String, dynamic>> loadedCrops = [];

      for (final item in response['crops']) {
        if (item is Map) {
          final crop = Map<String, dynamic>.from(item);
          final id = int.tryParse(crop['id'].toString());
          final name = crop['name']?.toString();

          if (id != null && name != null && name.isNotEmpty) {
            loadedCrops.add({'id': id, 'name': name});
          }
        }
      }

      if (loadedCrops.isEmpty) {
        throw Exception('لا توجد محاصيل متاحة حاليًا.');
      }

      if (!mounted) return;

      setState(() {
        _crops = loadedCrops;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        _cropsError = e.toString().replaceFirst('Exception: ', '');
      });
    } finally {
      if (mounted) {
        setState(() {
          _isLoadingCrops = false;
        });
      }
    }
  }

  void _showMessage(String message, {bool isError = true}) {
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message, textDirection: TextDirection.rtl),
        backgroundColor: isError ? Colors.red : primary,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  Future<void> _handleAddField() async {
    if (_isLoading) return;

    if (!_formKey.currentState!.validate()) return;

    if (_isLoadingCrops) {
      _showMessage('انتظر حتى يتم تحميل المحاصيل');
      return;
    }

    if (_cropsError != null) {
      _showMessage('تعذر تحميل المحاصيل. أعد المحاولة أولاً.');
      return;
    }

    final fieldName = _fieldNameController.text.trim();
    final area = double.tryParse(_fieldAreaController.text.trim());

    if (area == null || area <= 0) {
      _showMessage('من فضلك أدخل مساحة صحيحة');
      return;
    }

    if (_selectedCropId == null) {
      _showMessage('من فضلك اختر نوع المحصول');
      return;
    }

    setState(() {
      _isLoading = true;
    });

    try {
      // الخطوة الأولى: إنشاء الحقل.
      // لو كان الحقل قد أُنشئ سابقًا، لا نعيد إنشاءه.
      if (_createdFieldId == null) {
        final response = await ApiService.post(
          '/farms/${widget.farmId}/fields/create',
          body: {'name': fieldName, 'area': area},
        );

        if (response is! Map || response['field'] is! Map) {
          throw Exception('لم تصل بيانات الحقل من السيرفر.');
        }

        final fieldData = Map<String, dynamic>.from(response['field']);

        final fieldId = int.tryParse(fieldData['id'].toString());

        if (fieldId == null) {
          throw Exception('لم يصل رقم الحقل الصحيح من السيرفر.');
        }

        _createdFieldId = fieldId;
      }

      // الخطوة الثانية: ربط المحصول بالحقل.
      await ApiService.patch('/fields/$_createdFieldId/crops/$_selectedCropId');

      if (!mounted) return;

      _showMessage('تم إنشاء الحقل وربط المحصول بنجاح', isError: false);

      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (context) => ConnectDeviceScreen(
            fieldId: _createdFieldId!,
            farmName: widget.farmName,
            fieldName: fieldName,
            farmerName: widget.farmerName,
          ),
        ),
      );
    } catch (e) {
      if (!mounted) return;

      final message = e.toString().replaceFirst('Exception: ', '');

      if (_createdFieldId != null) {
        _showMessage(
          'تم إنشاء الحقل، لكن تعذر ربط المحصول: $message. '
          'يمكنك إعادة المحاولة دون إنشاء حقل جديد.',
        );
      } else {
        _showMessage(message);
      }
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
        Expanded(child: Container(height: 3, color: primary)),
        _progressItem('2', 'الحقل', true),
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

  Widget _buildCropDropdown() {
    if (_isLoadingCrops) {
      return InputDecorator(
        decoration: _inputDecoration(
          hint: 'جاري تحميل المحاصيل...',
          icon: Icons.eco_outlined,
        ),
        child: const Row(
          children: [
            SizedBox(
              width: 18,
              height: 18,
              child: CircularProgressIndicator(strokeWidth: 2, color: primary),
            ),
            SizedBox(width: 12),
            Text('جاري تحميل المحاصيل...'),
          ],
        ),
      );
    }

    if (_cropsError != null) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('تعذر تحميل المحاصيل', style: TextStyle(color: Colors.red[700])),
          TextButton.icon(
            onPressed: _loadCrops,
            icon: const Icon(Icons.refresh),
            label: const Text('إعادة تحميل المحاصيل'),
          ),
        ],
      );
    }

    return DropdownButtonFormField<int>(
      initialValue: _selectedCropId,
      isExpanded: true,
      decoration: _inputDecoration(
        hint: 'اختر نوع المحصول',
        icon: Icons.eco_outlined,
      ),
      items: _crops.map((crop) {
        return DropdownMenuItem<int>(
          value: crop['id'] as int,
          child: Text(crop['name'].toString()),
        );
      }).toList(),
      onChanged: _isLoading
          ? null
          : (value) {
              setState(() {
                _selectedCropId = value;
              });
            },
      validator: (value) {
        if (value == null) {
          return 'من فضلك اختر نوع المحصول';
        }
        return null;
      },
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
            'إضافة حقل',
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
                    padding: const EdgeInsets.all(18),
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
                                'مزرعتك جاهزة لإضافة الحقول!',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 17,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                'المزرعة: ${widget.farmName}',
                                style: const TextStyle(
                                  color: Colors.white70,
                                  fontSize: 13,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const Icon(
                          Icons.grass_rounded,
                          color: Colors.white,
                          size: 45,
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 28),

                  const Text(
                    'بيانات الحقل',
                    style: TextStyle(
                      fontSize: 23,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF263B2A),
                    ),
                  ),

                  const SizedBox(height: 8),

                  Text(
                    'أدخل تفاصيل الحقل والمحصول الذي تقوم بزراعته',
                    style: TextStyle(color: Colors.grey[600], fontSize: 13),
                  ),

                  const SizedBox(height: 25),

                  _buildLabel('اسم الحقل'),

                  TextFormField(
                    controller: _fieldNameController,
                    textInputAction: TextInputAction.next,
                    enabled: _createdFieldId == null,
                    decoration: _inputDecoration(
                      hint: 'مثال: الحقل الشمالي',
                      icon: Icons.landscape_outlined,
                    ),
                    validator: (value) {
                      if (value == null || value.trim().isEmpty) {
                        return 'من فضلك أدخل اسم الحقل';
                      }

                      if (value.trim().length < 2) {
                        return 'اسم الحقل قصير جداً';
                      }

                      return null;
                    },
                  ),

                  const SizedBox(height: 22),

                  _buildLabel('نوع المحصول'),

                  _buildCropDropdown(),

                  const SizedBox(height: 22),

                  _buildLabel('مساحة الحقل'),

                  TextFormField(
                    controller: _fieldAreaController,
                    enabled: _createdFieldId == null,
                    keyboardType: const TextInputType.numberWithOptions(
                      decimal: true,
                    ),
                    textInputAction: TextInputAction.done,
                    decoration: _inputDecoration(
                      hint: 'مثال: 2.5',
                      icon: Icons.square_foot_outlined,
                      suffix: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        child: DropdownButtonHideUnderline(
                          child: DropdownButton<String>(
                            value: _selectedUnit,
                            items: const [
                              DropdownMenuItem(
                                value: 'فدان',
                                child: Text('فدان'),
                              ),
                              DropdownMenuItem(
                                value: 'هكتار',
                                child: Text('هكتار'),
                              ),
                              DropdownMenuItem(
                                value: 'متر مربع',
                                child: Text('م²'),
                              ),
                            ],
                            onChanged: _createdFieldId != null
                                ? null
                                : (value) {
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
                        return 'من فضلك أدخل مساحة الحقل';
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
                      onPressed: _isLoading || _isLoadingCrops
                          ? null
                          : _handleAddField,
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
                                  'إضافة الحقل والاستمرار',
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
