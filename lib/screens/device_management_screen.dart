import 'package:flutter/material.dart';

import '../services/device_services.dart';

class DeviceManagementScreen extends StatefulWidget {
  final int fieldId;
  final String? fieldName;

  const DeviceManagementScreen({
    super.key,
    required this.fieldId,
    this.fieldName,
  });

  @override
  State<DeviceManagementScreen> createState() => _DeviceManagementScreenState();
}

class _DeviceManagementScreenState extends State<DeviceManagementScreen> {
  static const Color primaryColor = Color(0xFF3F7D4C);
  static const Color backgroundColor = Color(0xFFF8F8F2);
  static const Color textColor = Color(0xFF263528);

  bool _loading = true;
  bool _busy = false;
  String? _error;

  /// روابط الأجهزة من GET /getdevice: {deviceId, fieldId, assignedAt}
  List<Map<String, dynamic>> _links = [];

  /// تفاصيل الأجهزة اللي اتربطت في الجلسة دي (الاسم والحالة)،
  /// لأن getdevice مش بيرجعها.
  final Map<int, Map<String, dynamic>> _known = {};

  @override
  void initState() {
    super.initState();
    _load();
  }

  String _clean(Object e) => e.toString().replaceFirst('Exception: ', '');

  void _showMessage(String message, {bool error = false}) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: error ? Colors.red.shade700 : primaryColor,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final links = await DeviceServices.getFieldDeviceLinks(widget.fieldId);

      if (!mounted) return;
      setState(() {
        _links = links;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = _clean(e);
        _loading = false;
      });
    }
  }

  Future<void> _addDevice(String name, String uid) async {
    setState(() => _busy = true);

    try {
      final device = await DeviceServices.registerAndConnect(
        fieldId: widget.fieldId,
        deviceUid: uid,
        name: name,
      );

      final id = device?['id'];
      if (device != null && id is int) _known[id] = device;

      _showMessage('تم ربط الجهاز بالحقل');
      await _load();
    } catch (e) {
      _showMessage(_clean(e), error: true);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _disconnectDevice(int deviceId, String name) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => Directionality(
        textDirection: TextDirection.rtl,
        child: AlertDialog(
          backgroundColor: Colors.white,
          title: const Text('فصل الجهاز'),
          content: Text('هل تريد فصل "$name" عن هذا الحقل؟'),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogContext, false),
              child: const Text('إلغاء'),
            ),
            ElevatedButton(
              onPressed: () => Navigator.pop(dialogContext, true),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.red.shade700,
                foregroundColor: Colors.white,
              ),
              child: const Text('فصل'),
            ),
          ],
        ),
      ),
    );

    if (confirmed != true) return;

    setState(() => _busy = true);
    try {
      await DeviceServices.disconnectDevice(widget.fieldId, deviceId);
      _known.remove(deviceId);
      _showMessage('تم فصل الجهاز');
      await _load();
    } catch (e) {
      _showMessage(_clean(e), error: true);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _showAddDeviceDialog() {
    final nameController = TextEditingController();
    final uidController = TextEditingController();

    showDialog(
      context: context,
      builder: (dialogContext) {
        return Directionality(
          textDirection: TextDirection.rtl,
          child: AlertDialog(
            backgroundColor: Colors.white,
            title: const Text('إضافة جهاز جديد'),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: nameController,
                  decoration: const InputDecoration(
                    labelText: 'اسم الجهاز',
                    hintText: 'مثال: Field Station 1',
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: uidController,
                  textDirection: TextDirection.ltr,
                  decoration: const InputDecoration(
                    labelText: 'معرف الجهاز (device_uid)',
                    hintText: 'مثال: ESP32-001',
                  ),
                ),
              ],
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(dialogContext),
                child: const Text('إلغاء'),
              ),
              ElevatedButton(
                onPressed: () {
                  final name = nameController.text.trim();
                  final uid = uidController.text.trim();

                  if (name.isEmpty || uid.isEmpty) {
                    _showMessage('من فضلك أدخل اسم الجهاز ومعرفه', error: true);
                    return;
                  }

                  Navigator.pop(dialogContext);
                  _addDevice(name, uid);
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: primaryColor,
                  foregroundColor: Colors.white,
                ),
                child: const Text('إضافة'),
              ),
            ],
          ),
        );
      },
    ).then((_) {
      nameController.dispose();
      uidController.dispose();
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
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 20,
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

  Widget _buildDeviceCard(Map<String, dynamic> link) {
    final dynamic rawId = link['deviceId'];
    final int deviceId = rawId is int ? rawId : int.tryParse('$rawId') ?? 0;

    final Map<String, dynamic>? nested = link['device'] is Map
        ? Map<String, dynamic>.from(link['device'] as Map)
        : null;
    final info = nested ?? _known[deviceId];

    final String name = (info?['name'] ?? 'جهاز #$deviceId').toString();
    final String? uid = (info?['deviceUid'] ?? info?['device_uid'])?.toString();
    final String? status = info?['status']?.toString().toLowerCase();

    final String assignedAt = (link['assignedAt'] ?? '').toString();
    final String assignedDate = assignedAt.length >= 10
        ? assignedAt.substring(0, 10)
        : assignedAt;

    final bool online = status == 'online';
    final String badge = online
        ? 'متصل'
        : status == 'offline'
        ? 'غير متصل'
        : 'مربوط';

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: online ? const Color(0xFFE0E5DA) : const Color(0xFFE5B85C),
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
                  color: online
                      ? const Color(0xFFEDF4E6)
                      : const Color(0xFFFFF0DB),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(Icons.memory, color: textColor, size: 25),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      name,
                      style: const TextStyle(
                        color: textColor,
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                      ),
                    ),
                    const SizedBox(height: 5),
                    Text(
                      uid != null ? 'UID: $uid' : 'ID: $deviceId',
                      textDirection: TextDirection.ltr,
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
                  color: online
                      ? const Color(0xFFE8F3DF)
                      : const Color(0xFFFFEED8),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  badge,
                  style: TextStyle(
                    color: online ? primaryColor : const Color(0xFFB77925),
                    fontWeight: FontWeight.bold,
                    fontSize: 12,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              const Icon(Icons.link, color: primaryColor, size: 19),
              const SizedBox(width: 6),
              Text(
                assignedDate.isEmpty
                    ? 'مربوط بالحقل'
                    : 'تم الربط بتاريخ $assignedDate',
                style: const TextStyle(color: Colors.grey, fontSize: 12),
              ),
              const Spacer(),
              TextButton.icon(
                onPressed: _busy
                    ? null
                    : () => _disconnectDevice(deviceId, name),
                icon: const Icon(Icons.link_off, size: 17),
                label: const Text('فصل'),
                style: TextButton.styleFrom(
                  foregroundColor: Colors.red.shade700,
                ),
              ),
            ],
          ),
        ],
      ),
    );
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
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(20),
        children: [
          Row(
            children: [
              _buildSummaryCard(
                title: 'أجهزة مربوطة',
                value: '${_links.length}',
                icon: Icons.devices,
              ),
              const SizedBox(width: 12),
              _buildSummaryCard(
                title: 'الحقل',
                value: widget.fieldName ?? '#${widget.fieldId}',
                icon: Icons.grass,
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
          if (_links.isEmpty)
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFFE5E5D9)),
              ),
              child: const Text(
                'لا توجد أجهزة مربوطة بهذا الحقل.\nاضغط + لإضافة جهاز.',
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.grey, height: 1.6),
              ),
            )
          else
            ..._links.map(_buildDeviceCard),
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
              onPressed: _busy ? null : _showAddDeviceDialog,
              icon: const Icon(Icons.add, color: Color(0xFF35658F), size: 28),
              tooltip: 'إضافة جهاز',
            ),
          ],
          bottom: _busy
              ? const PreferredSize(
                  preferredSize: Size.fromHeight(3),
                  child: LinearProgressIndicator(
                    minHeight: 3,
                    color: primaryColor,
                  ),
                )
              : null,
        ),
        body: SafeArea(child: _buildBody()),
      ),
    );
  }
}
