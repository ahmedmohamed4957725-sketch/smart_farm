class DiseaseResult {
  final String diseaseName;
  final double confidence;
  final String plantStatus;
  final String recommendation;

  const DiseaseResult({
    required this.diseaseName,
    required this.confidence,
    required this.plantStatus,
    required this.recommendation,
  });

  factory DiseaseResult.fromJson(Map<String, dynamic> json) {
    return DiseaseResult(
      diseaseName: json['disease_name'] ?? 'غير معروف',
      confidence: (json['confidence'] as num).toDouble(),
      plantStatus: json['plant_status'] ?? 'غير محدد',
      recommendation: json['recommendation'] ?? '',
    );
  }
}
