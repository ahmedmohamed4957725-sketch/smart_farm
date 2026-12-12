import 'package:flutter/material.dart';

import '../theme/app_styles.dart';

class FarmData {
  final String name;
  final String location;
  final int fields;
  final int devices;
  final int alerts;
  final String status;

  FarmData({
    required this.name,
    required this.location,
    required this.fields,
    required this.devices,
    required this.alerts,
    required this.status,
  });
}

class InstitutionDashboardScreen extends StatefulWidget {
  final String institutionName;

  const InstitutionDashboardScreen({super.key, required this.institutionName});

  @override
  State<InstitutionDashboardScreen> createState() =>
      _InstitutionDashboardScreenState();
}

class _InstitutionDashboardScreenState
    extends State<InstitutionDashboardScreen> {
  final List<FarmData> _farms = [
    FarmData(
      name: 'مزرعة النخيل',
      location: 'السويس',
      fields: 4,
      devices: 6,
      alerts: 0,
      status: 'تعمل بشكل طبيعي',
    ),
    FarmData(
      name: 'مزرعة الأمل',
      location: 'الإسماعيلية',
      fields: 3,
      devices: 5,
      alerts: 2,
      status: 'تحتاج متابعة',
    ),
    FarmData(
      name: 'مزرعة الخير',
      location: 'الشرقية',
      fields: 5,
      devices: 7,
      alerts: 0,
      status: 'تعمل بشكل طبيعي',
    ),
  ];

  int get _totalFields => _farms.fold(0, (total, farm) => total + farm.fields);

  int get _totalDevices =>
      _farms.fold(0, (total, farm) => total + farm.devices);

  int get _totalAlerts => _farms.fold(0, (total, farm) => total + farm.alerts);

  // Add new farm
  Future<void> _showAddFarmDialog() async {
    final newFarm = await showDialog<FarmData>(
      context: context,
      builder: (dialogContext) {
        return const _AddFarmDialog();
      },
    );

    if (!mounted || newFarm == null) {
      return;
    }

    setState(() {
      _farms.add(newFarm);
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('تمت إضافة ${newFarm.name} بنجاح'),
        backgroundColor: AppColors.primary,
      ),
    );
  }

  // Delete farm after confirmation
  Future<void> _confirmDeleteFarm(FarmData farm) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (dialogContext) {
        return Directionality(
          textDirection: TextDirection.rtl,
          child: AlertDialog(
            title: const Text(
              'حذف المزرعة',
              style: TextStyle(fontWeight: FontWeight.bold),
            ),
            content: Text('هل أنت متأكد من حذف "${farm.name}"؟'),
            actions: [
              TextButton(
                onPressed: () {
                  Navigator.pop(dialogContext, false);
                },
                child: const Text('إلغاء'),
              ),
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.red,
                  foregroundColor: Colors.white,
                ),
                onPressed: () {
                  Navigator.pop(dialogContext, true);
                },
                child: const Text('حذف'),
              ),
            ],
          ),
        );
      },
    );

    if (!mounted || confirmed != true) {
      return;
    }

    setState(() {
      _farms.remove(farm);
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('تم حذف ${farm.name}'),
        backgroundColor: AppColors.primary,
      ),
    );
  }

  void _openFarmDetails(FarmData farm) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) {
          return InstitutionFarmDetailsScreen(farm: farm);
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: const Color(0xFFF8F8F2),
        appBar: AppBar(
          backgroundColor: AppColors.primary,
          foregroundColor: Colors.white,
          elevation: 0,
          title: const Text(
            'لوحة المؤسسة الزراعية',
            style: TextStyle(fontWeight: FontWeight.bold),
          ),
        ),
        body: SafeArea(
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 1200),
              child: ListView(
                padding: const EdgeInsets.all(20),
                children: [
                  _buildWelcomeSection(),
                  const SizedBox(height: 24),
                  _buildStatistics(),
                  const SizedBox(height: 30),
                  _buildFarmHeader(),
                  const SizedBox(height: 16),
                  if (_farms.isEmpty)
                    _buildEmptyState()
                  else
                    ..._farms.map(_buildFarmCard),
                  const SizedBox(height: 20),
                  _buildAddFarmButton(),
                  const SizedBox(height: 24),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildWelcomeSection() {
    return Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'أهلًا، ${widget.institutionName}',
                  style: const TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF263528),
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  'تابع جميع المزارع التابعة لمؤسستك من مكان واحد',
                  style: TextStyle(fontSize: 14, color: Colors.grey[600]),
                ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Container(
            width: 58,
            height: 58,
            decoration: BoxDecoration(
              color: AppColors.primary.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Icon(Icons.agriculture, color: AppColors.primary, size: 32),
          ),
        ],
      ),
    );
  }

  Widget _buildStatistics() {
    return LayoutBuilder(
      builder: (context, constraints) {
        final isWide = constraints.maxWidth >= 700;

        final cardWidth = isWide
            ? (constraints.maxWidth - 36) / 4
            : (constraints.maxWidth - 12) / 2;

        return Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [
            SizedBox(
              width: cardWidth,
              child: _buildStatCard(
                icon: Icons.agriculture,
                title: 'المزارع',
                value: '${_farms.length}',
              ),
            ),
            SizedBox(
              width: cardWidth,
              child: _buildStatCard(
                icon: Icons.grass,
                title: 'الحقول',
                value: '$_totalFields',
              ),
            ),
            SizedBox(
              width: cardWidth,
              child: _buildStatCard(
                icon: Icons.sensors,
                title: 'الأجهزة',
                value: '$_totalDevices',
              ),
            ),
            SizedBox(
              width: cardWidth,
              child: _buildStatCard(
                icon: Icons.notifications_active_outlined,
                title: 'التنبيهات',
                value: '$_totalAlerts',
              ),
            ),
          ],
        );
      },
    );
  }

  Widget _buildStatCard({
    required IconData icon,
    required String title,
    required String value,
  }) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: AppColors.primary, size: 30),
          const SizedBox(height: 14),
          Text(title, style: TextStyle(color: Colors.grey[600], fontSize: 14)),
          const SizedBox(height: 6),
          Text(
            value,
            style: const TextStyle(
              fontSize: 26,
              fontWeight: FontWeight.bold,
              color: Color(0xFF263528),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFarmHeader() {
    return Row(
      children: [
        const Expanded(
          child: Text(
            'المزارع التابعة',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: Color(0xFF263528),
            ),
          ),
        ),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
          decoration: BoxDecoration(
            color: AppColors.primary.withValues(alpha: 0.10),
            borderRadius: BorderRadius.circular(20),
          ),
          child: Text(
            '${_farms.length} مزارع',
            style: TextStyle(
              color: AppColors.primary,
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildFarmCard(FarmData farm) {
    final needsAttention = farm.alerts > 0;

    return Card(
      color: Colors.white,
      elevation: 0,
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: BorderSide(color: Colors.grey.withValues(alpha: 0.12)),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            // Farm details area
            Expanded(
              child: InkWell(
                borderRadius: BorderRadius.circular(12),
                onTap: () => _openFarmDetails(farm),
                child: Row(
                  children: [
                    Container(
                      width: 54,
                      height: 54,
                      decoration: BoxDecoration(
                        color: AppColors.primary.withValues(alpha: 0.12),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Icon(
                        Icons.agriculture,
                        color: AppColors.primary,
                        size: 30,
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            farm.name,
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                              color: Color(0xFF263528),
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            farm.location,
                            style: TextStyle(
                              color: Colors.grey[600],
                              fontSize: 13,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            '${farm.fields} حقول • ${farm.devices} أجهزة',
                            style: TextStyle(
                              color: Colors.grey[600],
                              fontSize: 13,
                            ),
                          ),
                          const SizedBox(height: 10),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 5,
                            ),
                            decoration: BoxDecoration(
                              color: needsAttention
                                  ? Colors.orange.withValues(alpha: 0.12)
                                  : AppColors.primary.withValues(alpha: 0.10),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Text(
                              farm.status,
                              style: TextStyle(
                                color: needsAttention
                                    ? Colors.orange[800]
                                    : AppColors.primary,
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    Icon(
                      Icons.arrow_forward_ios,
                      size: 18,
                      color: Colors.grey[500],
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(width: 8),

            // Delete farm button
            IconButton(
              tooltip: 'حذف المزرعة',
              onPressed: () => _confirmDeleteFarm(farm),
              icon: const Icon(
                Icons.delete_outline,
                color: Colors.red,
                size: 26,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyState() {
    return Container(
      padding: const EdgeInsets.all(30),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
      ),
      child: Column(
        children: [
          Icon(Icons.agriculture_outlined, size: 55, color: AppColors.primary),
          const SizedBox(height: 16),
          const Text(
            'لا توجد مزارع حتى الآن',
            style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            'ابدأ بإضافة أول مزرعة تابعة لمؤسستك',
            style: TextStyle(color: Colors.grey[600]),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }

  Widget _buildAddFarmButton() {
    return SizedBox(
      width: double.infinity,
      child: ElevatedButton.icon(
        onPressed: _showAddFarmDialog,
        icon: const Icon(Icons.add),
        label: const Text(
          'إضافة مزرعة جديدة',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primary,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(vertical: 16),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(15),
          ),
        ),
      ),
    );
  }
}

// --------------------------------------------------
// Institution farm details screen
// --------------------------------------------------

class InstitutionFarmDetailsScreen extends StatelessWidget {
  final FarmData farm;

  const InstitutionFarmDetailsScreen({super.key, required this.farm});

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: const Color(0xFFF8F8F2),
        appBar: AppBar(
          backgroundColor: AppColors.primary,
          foregroundColor: Colors.white,
          title: Text(
            farm.name,
            style: const TextStyle(fontWeight: FontWeight.bold),
          ),
        ),
        body: SafeArea(
          child: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              Container(
                padding: const EdgeInsets.all(22),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(Icons.agriculture, color: AppColors.primary, size: 42),
                    const SizedBox(height: 16),
                    Text(
                      farm.name,
                      style: const TextStyle(
                        fontSize: 23,
                        fontWeight: FontWeight.bold,
                        color: Color(0xFF263528),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Icon(
                          Icons.location_on_outlined,
                          color: Colors.grey[600],
                          size: 20,
                        ),
                        const SizedBox(width: 6),
                        Text(
                          farm.location,
                          style: TextStyle(color: Colors.grey[600]),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Text(
                      farm.status,
                      style: TextStyle(
                        color: farm.alerts > 0
                            ? Colors.orange[800]
                            : AppColors.primary,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),
              const Text(
                'ملخص المزرعة',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF263528),
                ),
              ),
              const SizedBox(height: 14),
              _buildDetailCard(
                icon: Icons.grass,
                title: 'عدد الحقول',
                value: '${farm.fields} حقول',
              ),
              _buildDetailCard(
                icon: Icons.sensors,
                title: 'الأجهزة المسجلة',
                value: '${farm.devices} أجهزة',
              ),
              _buildDetailCard(
                icon: Icons.notifications_active_outlined,
                title: 'التنبيهات',
                value: '${farm.alerts} تنبيهات',
              ),
              const SizedBox(height: 20),
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Text(
                  'تفاصيل الحقول وبيانات الحساسات الفعلية '
                  'هنربطها بالـ Backend في مرحلة الربط.',
                  style: TextStyle(color: Colors.grey[700], height: 1.6),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDetailCard({
    required IconData icon,
    required String title,
    required String value,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        children: [
          Icon(icon, color: AppColors.primary, size: 28),
          const SizedBox(width: 14),
          Expanded(
            child: Text(
              title,
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
          ),
          Text(
            value,
            style: TextStyle(
              color: AppColors.primary,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }
}

// --------------------------------------------------
// Add farm dialog
// --------------------------------------------------

class _AddFarmDialog extends StatefulWidget {
  const _AddFarmDialog();

  @override
  State<_AddFarmDialog> createState() => _AddFarmDialogState();
}

class _AddFarmDialogState extends State<_AddFarmDialog> {
  final _formKey = GlobalKey<FormState>();

  final _nameController = TextEditingController();
  final _locationController = TextEditingController();
  final _fieldsController = TextEditingController(text: '1');

  @override
  void dispose() {
    _nameController.dispose();
    _locationController.dispose();
    _fieldsController.dispose();
    super.dispose();
  }

  void _addFarm() {
    if (!_formKey.currentState!.validate()) {
      return;
    }

    final farm = FarmData(
      name: _nameController.text.trim(),
      location: _locationController.text.trim(),
      fields: int.parse(_fieldsController.text),
      devices: 0,
      alerts: 0,
      status: 'لم يتم ربط الأجهزة',
    );

    Navigator.pop(context, farm);
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: AlertDialog(
        title: const Text(
          'إضافة مزرعة جديدة',
          style: TextStyle(fontWeight: FontWeight.bold),
        ),
        content: SingleChildScrollView(
          child: Form(
            key: _formKey,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextFormField(
                  controller: _nameController,
                  decoration: const InputDecoration(
                    labelText: 'اسم المزرعة',
                    hintText: 'مثال: مزرعة السلام',
                    prefixIcon: Icon(Icons.agriculture),
                    border: OutlineInputBorder(),
                  ),
                  validator: (value) {
                    if (value == null || value.trim().isEmpty) {
                      return 'أدخل اسم المزرعة';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _locationController,
                  decoration: const InputDecoration(
                    labelText: 'موقع المزرعة',
                    hintText: 'مثال: السويس',
                    prefixIcon: Icon(Icons.location_on_outlined),
                    border: OutlineInputBorder(),
                  ),
                  validator: (value) {
                    if (value == null || value.trim().isEmpty) {
                      return 'أدخل موقع المزرعة';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _fieldsController,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    labelText: 'عدد الحقول',
                    prefixIcon: Icon(Icons.grass),
                    border: OutlineInputBorder(),
                  ),
                  validator: (value) {
                    final count = int.tryParse(value ?? '');

                    if (count == null || count < 1) {
                      return 'أدخل عددًا صحيحًا أكبر من صفر';
                    }

                    return null;
                  },
                ),
              ],
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
            },
            child: const Text('إلغاء'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.primary,
              foregroundColor: Colors.white,
            ),
            onPressed: _addFarm,
            child: const Text('إضافة المزرعة'),
          ),
        ],
      ),
    );
  }
}
