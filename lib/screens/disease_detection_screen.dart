import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:camera/camera.dart';

import '../models/disease_result.dart';

class DiseaseDetectionScreen extends StatefulWidget {
  const DiseaseDetectionScreen({super.key});

  @override
  State<DiseaseDetectionScreen> createState() => _DiseaseDetectionScreenState();
}

class _DiseaseDetectionScreenState extends State<DiseaseDetectionScreen> {
  static const Color primaryColor = Color(0xFF3F7D4C);
  static const Color backgroundColor = Color(0xFFF8F8F2);
  static const Color textColor = Color(0xFF263528);

  final ImagePicker _picker = ImagePicker();

  Uint8List? _selectedImage;
  DiseaseResult? _result;

  Future<void> _pickImage() async {
    try {
      final XFile? image = await _picker.pickImage(
        source: ImageSource.gallery,
        imageQuality: 85,
      );

      if (image == null) return;

      final bytes = await image.readAsBytes();

      if (!mounted) return;

      setState(() {
        _selectedImage = bytes;
        _result = null;
      });
    } catch (e) {
      _showMessage('تعذر فتح الصور. حاول مرة أخرى.');
    }
  }

  Future<void> _openCamera() async {
    try {
      final cameras = await availableCameras();

      if (cameras.isEmpty) {
        _showMessage('لم يتم العثور على كاميرا في الجهاز.');
        return;
      }

      if (!mounted) return;

      final Uint8List? capturedImage = await Navigator.push<Uint8List>(
        context,
        MaterialPageRoute(
          builder: (context) => CameraCaptureScreen(camera: cameras.first),
        ),
      );

      if (capturedImage == null || !mounted) return;

      setState(() {
        _selectedImage = capturedImage;
        _result = null;
      });
    } catch (e) {
      _showMessage(
        'تعذر تشغيل الكاميرا. تأكد من السماح لمتصفح Chrome باستخدامها.',
      );
    }
  }

  void _showMessage(String message) {
    if (!mounted) return;

    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  // Temporary demo result.
  // This will be replaced with the real AI API response later.
  void _analyzePlant() {
    if (_selectedImage == null) {
      _showMessage('اختار صورة للنبات أولاً');
      return;
    }

    setState(() {
      _result = const DiseaseResult(
        diseaseName: 'بقع أوراق محتملة',
        confidence: 0.82,
        plantStatus: 'يحتاج إلى فحص',
        recommendation:
            'افحص الأوراق جيداً، وتابع انتشار البقع. '
            'هذه توصية تجريبية وليست إرشاداً علاجياً مؤكداً.',
      );
    });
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
          title: const Text(
            'كشف أمراض النباتات',
            style: TextStyle(
              color: textColor,
              fontWeight: FontWeight.bold,
              fontSize: 18,
            ),
          ),
          iconTheme: const IconThemeData(color: textColor),
        ),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'افحص صحة نباتاتك 🌱',
                  style: TextStyle(
                    color: textColor,
                    fontSize: 22,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  'اختار صورة واضحة لأوراق النبات لعرض نتيجة الفحص.',
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 14,
                    height: 1.6,
                  ),
                ),
                const SizedBox(height: 24),

                // Image Preview
                Container(
                  width: double.infinity,
                  height: 260,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(22),
                    border: Border.all(color: const Color(0xFFDCE6DC)),
                  ),
                  clipBehavior: Clip.antiAlias,
                  child: _selectedImage == null
                      ? Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Container(
                              width: 75,
                              height: 75,
                              decoration: const BoxDecoration(
                                color: Color(0xFFE3F0E5),
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.add_a_photo_outlined,
                                color: primaryColor,
                                size: 35,
                              ),
                            ),
                            const SizedBox(height: 15),
                            const Text(
                              'لم يتم اختيار صورة بعد',
                              style: TextStyle(
                                color: textColor,
                                fontWeight: FontWeight.bold,
                                fontSize: 15,
                              ),
                            ),
                            const SizedBox(height: 7),
                            Text(
                              'اختار صورة من جهازك للبدء',
                              style: TextStyle(
                                color: Colors.grey[500],
                                fontSize: 12,
                              ),
                            ),
                          ],
                        )
                      : Image.memory(
                          _selectedImage!,
                          width: double.infinity,
                          height: 260,
                          fit: BoxFit.cover,
                        ),
                ),

                const SizedBox(height: 18),

                // Image Selection Buttons
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: _pickImage,
                        icon: const Icon(Icons.photo_library_outlined),
                        label: const Text('اختيار صورة'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: primaryColor,
                          side: const BorderSide(color: primaryColor),
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(13),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: _openCamera,
                        icon: const Icon(Icons.camera_alt_outlined),
                        label: const Text('فتح الكاميرا'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: primaryColor,
                          foregroundColor: Colors.white,
                          elevation: 0,
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(13),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 22),

                // Analyze Button
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: _selectedImage == null ? null : _analyzePlant,
                    icon: const Icon(Icons.search_rounded),
                    label: const Text(
                      'فحص النبات',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: primaryColor,
                      disabledBackgroundColor: Colors.grey[300],
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(15),
                      ),
                    ),
                  ),
                ),

                // Dynamic Result
                if (_result != null) ...[
                  const SizedBox(height: 25),
                  _buildResultCard(_result!),
                ],

                const SizedBox(height: 20),

                // Guidance Card
                Container(
                  padding: const EdgeInsets.all(15),
                  decoration: BoxDecoration(
                    color: const Color(0xFFEAF2EA),
                    borderRadius: BorderRadius.circular(15),
                  ),
                  child: const Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Icon(
                        Icons.lightbulb_outline_rounded,
                        color: primaryColor,
                        size: 23,
                      ),
                      SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'لأفضل نتيجة، اختار صورة واضحة للورقة '
                          'في إضاءة جيدة، وتجنب الصور غير الواضحة.',
                          style: TextStyle(
                            color: textColor,
                            fontSize: 12,
                            height: 1.7,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildResultCard(DiseaseResult result) {
    final double confidence = result.confidence.clamp(0.0, 1.0).toDouble();

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFFDCE6DC)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.biotech_rounded, color: primaryColor, size: 25),
              SizedBox(width: 9),
              Text(
                'نتيجة الفحص التجريبية',
                style: TextStyle(
                  color: textColor,
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),

          const SizedBox(height: 18),

          _resultInformation(title: 'حالة النبات', value: result.plantStatus),

          const SizedBox(height: 12),

          _resultInformation(title: 'المرض المحتمل', value: result.diseaseName),

          const SizedBox(height: 18),

          const Text(
            'نسبة الثقة التجريبية',
            style: TextStyle(color: textColor, fontWeight: FontWeight.w600),
          ),

          const SizedBox(height: 9),

          Row(
            children: [
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(10),
                  child: LinearProgressIndicator(
                    value: confidence,
                    minHeight: 10,
                    backgroundColor: const Color(0xFFE8EDE8),
                    valueColor: const AlwaysStoppedAnimation<Color>(
                      primaryColor,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Text(
                '${(confidence * 100).toStringAsFixed(0)}%',
                style: const TextStyle(
                  color: primaryColor,
                  fontWeight: FontWeight.bold,
                  fontSize: 16,
                ),
              ),
            ],
          ),

          const SizedBox(height: 18),

          const Text(
            'التوصية',
            style: TextStyle(color: textColor, fontWeight: FontWeight.bold),
          ),

          const SizedBox(height: 7),

          Text(
            result.recommendation,
            style: TextStyle(
              color: Colors.grey[600],
              fontSize: 13,
              height: 1.7,
            ),
          ),

          const SizedBox(height: 15),

          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: const Color(0xFFFFF4E5),
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Text(
              'تنبيه: هذه بيانات تجريبية وليست نتيجة تحليل حقيقي '
              'للصورة. سيتم استبدالها بنتيجة نموذج الذكاء الاصطناعي '
              'بعد ربط الـ Backend.',
              style: TextStyle(
                color: Color(0xFF9A641B),
                fontSize: 12,
                height: 1.6,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _resultInformation({required String title, required String value}) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFFEAF2EA),
        borderRadius: BorderRadius.circular(13),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: TextStyle(color: Colors.grey[600], fontSize: 12)),
          const SizedBox(height: 6),
          Text(
            value,
            style: const TextStyle(
              color: textColor,
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }
}

// Camera Capture Screen
class CameraCaptureScreen extends StatefulWidget {
  final CameraDescription camera;

  const CameraCaptureScreen({super.key, required this.camera});

  @override
  State<CameraCaptureScreen> createState() => _CameraCaptureScreenState();
}

class _CameraCaptureScreenState extends State<CameraCaptureScreen> {
  static const Color primaryColor = Color(0xFF3F7D4C);

  CameraController? _controller;
  bool _isInitializing = true;
  bool _isTakingPicture = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _initializeCamera();
  }

  Future<void> _initializeCamera() async {
    try {
      final controller = CameraController(
        widget.camera,
        ResolutionPreset.medium,
        enableAudio: false,
      );

      _controller = controller;

      await controller.initialize();

      if (!mounted) return;

      setState(() {
        _isInitializing = false;
      });
    } catch (e) {
      if (!mounted) return;

      setState(() {
        _isInitializing = false;
        _errorMessage = 'لم نتمكن من تشغيل الكاميرا. تأكد من السماح لمتصفح Chrome باستخدامها.';
      });
    }
  }

  Future<void> _takePicture() async {
    if (_controller == null ||
        !_controller!.value.isInitialized ||
        _isTakingPicture) {
      return;
    }

    setState(() {
      _isTakingPicture = true;
    });

    try {
      final XFile photo = await _controller!.takePicture();
      final Uint8List bytes = await photo.readAsBytes();

      if (!mounted) return;

      Navigator.pop(context, bytes);
    } catch (e) {
      if (!mounted) return;

      setState(() {
        _isTakingPicture = false;
        _errorMessage = 'تعذر التقاط الصورة. حاول مرة أخرى.';
      });
    }
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
        title: const Text('كاميرا النبات'),
        centerTitle: true,
      ),
      body: SafeArea(
        child: Center(
          child: _isInitializing
              ? const CircularProgressIndicator(color: primaryColor)
              : _errorMessage != null
              ? Padding(
                  padding: const EdgeInsets.all(24),
                  child: Text(
                    _errorMessage!,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: Colors.white, fontSize: 16),
                  ),
                )
              : _controller != null && _controller!.value.isInitialized
              ? Column(
                  children: [
                    Expanded(
                      child: Center(
                        child: AspectRatio(
                          aspectRatio: _controller!.value.aspectRatio,
                          child: CameraPreview(_controller!),
                        ),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.all(24),
                      child: SizedBox(
                        width: double.infinity,
                        child: ElevatedButton.icon(
                          onPressed: _isTakingPicture ? null : _takePicture,
                          icon: const Icon(Icons.camera_alt),
                          label: Text(
                            _isTakingPicture
                                ? 'جاري التقاط الصورة...'
                                : 'التقاط الصورة',
                          ),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: primaryColor,
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 16),
                          ),
                        ),
                      ),
                    ),
                  ],
                )
              : const Text(
                  'الكاميرا غير متاحة',
                  style: TextStyle(color: Colors.white),
                ),
        ),
      ),
    );
  }
}
