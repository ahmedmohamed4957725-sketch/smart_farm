export const DISEASES = ['Late Blight', 'Early Blight', 'Powdery Mildew', 'Leaf Spot', 'Healthy']
const farms = ['Green Valley Farm', 'Sunrise Farm', 'River Side Farm', 'Hill Top Farm', 'Palm Farm']

// 80 عملية كشف وهمية على آخر 90 يوم. الباك إند هيرجّع نفس الشكل (imageUrl اختياري).
export const detectionsMock = Array.from({ length: 80 }, (_, i) => {
  const daysAgo = Math.floor(i * 1.1)
  const when = new Date(Date.now() - daysAgo * 864e5 - (i % 9) * 36e5)
  return {
    id: i + 1,
    farm: farms[i % 5],
    field: `Field ${1 + (i % 4)}`,
    disease: DISEASES[(i * 7 + (i % 3)) % 5],
    confidence: 80 + ((i * 13) % 19),
    daysAgo,
    detectedAt: when.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }),
    imageUrl: null,
  }
})
