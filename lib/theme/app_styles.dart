import 'package:flutter/material.dart';

/// الألوان المستخدمة في كل شاشات التطبيق
class AppColors {
  static const primary = Color(0xFF3F7D4C);
  static const darkButton = Color(0xFF1A1A1A);
  static const inputBackground = Color(0xFFF5F1E9);
  static const cardBackground = Color(0xFFF5F1E9);
  static const alertBackground = Color(0xFFFBE4E4);
  static const alertText = Color(0xFFB23B3B);

  static const warningIconBackground = Color(0xFFFCEBD5);
  static const warningIconColor = Color(0xFFD98C2B);

  static const infoBackground = Color(0xFFE3EEF8);
  static const infoColor = Color(0xFF2E7BC4);

  static const successBackground = Color(0xFFE3F0E5);
}

/// شكل موحّد لحقول الإدخال في كل الفورمات
InputDecoration appInputDecoration(String hint) {
  return InputDecoration(
    hintText: hint,
    filled: true,
    fillColor: AppColors.inputBackground,
    border: OutlineInputBorder(
      borderRadius: BorderRadius.circular(12),
      borderSide: BorderSide.none,
    ),
    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
  );
}

/// شكل موحّد لعنوان أي حقل (Label)
Widget appFieldLabel(String text) {
  return Align(
    alignment: Alignment.centerRight,
    child: Text(
      text,
      style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
    ),
  );
}

/// شكل موحّد لزرار "استمرار / تسجيل / حفظ" الأساسي
ButtonStyle appPrimaryButtonStyle() {
  return ElevatedButton.styleFrom(
    backgroundColor: AppColors.darkButton,
    foregroundColor: Colors.white,
    padding: const EdgeInsets.symmetric(vertical: 16),
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(30)),
  );
}
