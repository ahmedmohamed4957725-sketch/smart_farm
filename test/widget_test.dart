import 'package:flutter_test/flutter_test.dart';
import 'package:smart_farm_app/main.dart';

void main() {
  testWidgets('Smart Farm login screen test', (WidgetTester tester) async {
    await tester.pumpWidget(const SmartFarmApp());

    expect(find.text('مزرعتي الذكية'), findsOneWidget);
    expect(find.text('تسجيل الدخول'), findsOneWidget);
    expect(find.text('إنشاء حساب'), findsOneWidget);
    expect(find.text('نسيت كلمة المرور؟'), findsOneWidget);
  });
}
