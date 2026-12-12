import 'package:flutter/material.dart';

class IrrigationRecommendationScreen extends StatelessWidget {
  const IrrigationRecommendationScreen({super.key});

  static const Color primaryColor = Color(0xFF3F7D4C);
  static const Color backgroundColor = Color(0xFFF8F8F2);
  static const Color cardColor = Color(0xFFF1F3ED);
  static const Color textColor = Color(0xFF263528);

  void _showMessage(BuildContext context, String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: primaryColor,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  Widget _buildInfoCard({
    required String title,
    required String value,
    required IconData icon,
  }) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 20),
        decoration: BoxDecoration(
          color: cardColor,
          borderRadius: BorderRadius.circular(16),
        ),
        child: Column(
          children: [
            Icon(icon, color: primaryColor, size: 25),
            const SizedBox(height: 10),
            Text(
              title,
              style: const TextStyle(color: Colors.grey, fontSize: 13),
            ),
            const SizedBox(height: 8),
            Text(
              value,
              style: const TextStyle(
                color: textColor,
                fontSize: 21,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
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
          title: const Text(
            'توصية الري',
            style: TextStyle(color: textColor, fontWeight: FontWeight.bold),
          ),
          iconTheme: const IconThemeData(color: textColor),
        ),
        body: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Main Recommendation
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 20,
                  vertical: 30,
                ),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: Colors.grey.shade300),
                ),
                child: const Column(
                  children: [
                    Icon(
                      Icons.water_drop_outlined,
                      color: primaryColor,
                      size: 48,
                    ),
                    SizedBox(height: 18),
                    Text(
                      'ينصح بالري الآن',
                      style: TextStyle(
                        color: textColor,
                        fontSize: 25,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    SizedBox(height: 8),
                    Text(
                      'حقل الخيار — استناداً لقراءات الحساسات',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Colors.grey, fontSize: 14),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 20),

              // Information Cards
              Row(
                children: [
                  _buildInfoCard(
                    title: 'رطوبة التربة الحالية',
                    value: '31%',
                    icon: Icons.water_drop_outlined,
                  ),
                  const SizedBox(width: 12),
                  _buildInfoCard(
                    title: 'مدة الري الموصى بها',
                    value: '25 دقيقة',
                    icon: Icons.timer_outlined,
                  ),
                ],
              ),

              const SizedBox(height: 25),

              // Explanation
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: cardColor,
                  borderRadius: BorderRadius.circular(16),
                ),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'لماذا هذه التوصية؟',
                      style: TextStyle(
                        color: textColor,
                        fontSize: 17,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    SizedBox(height: 12),
                    Text(
                      'رطوبة التربة أقل من الحد الأدنى الموصى به '
                      'للمرحلة الحالية، مع ارتفاع درجة الحرارة '
                      'المتوقعة خلال الساعات القادمة.',
                      style: TextStyle(
                        color: Colors.grey,
                        fontSize: 14,
                        height: 1.8,
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 18),

              // Demo Data Notice
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFEAF2FA),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Text(
                  'ملاحظة: هذه توصية تجريبية ببيانات ثابتة، '
                  'وليست ناتجة عن قراءة حساسات حقيقية أو نموذج AI.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: Color(0xFF35658F), fontSize: 12),
                ),
              ),

              const SizedBox(height: 25),

              // Accept and Reject
              Row(
                children: [
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () =>
                          _showMessage(context, 'تم قبول التوصية تجريبياً'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF292929),
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 17),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: const Text(
                        'قبول التوصية',
                        style: TextStyle(fontSize: 15),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () =>
                          _showMessage(context, 'تم رفض التوصية تجريبياً'),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: textColor,
                        padding: const EdgeInsets.symmetric(vertical: 17),
                        side: BorderSide(color: Colors.grey.shade400),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: const Text('رفض', style: TextStyle(fontSize: 15)),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
