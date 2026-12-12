import 'package:flutter/material.dart';

import 'screens/login_screen.dart';

void main() {
  runApp(const SmartFarmApp());
}

class SmartFarmApp extends StatelessWidget {
  const SmartFarmApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'مزرعتي الذكية',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF3F7D4C),
        scaffoldBackgroundColor: Colors.white,
      ),
      locale: const Locale('ar'),
      home: const LoginScreen(),
    );
  }
}
