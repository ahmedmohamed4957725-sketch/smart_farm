const farms = ['Green Valley Farm', 'Sunrise Farm', 'River Side Farm', 'Hill Top Farm', 'Palm Farm']
const messages = {
  Disease: ['Late blight detected in Tomato', 'Early blight detected in Potato', 'Powdery mildew detected in Cucumber', 'Leaf spot detected in Tomato', 'Late blight risk: high humidity'],
  Irrigation: ['Low soil moisture in Field 3', 'Pump did not start in Field 1', 'Irrigation skipped due to rain', 'Soil moisture critically low in Field 2'],
  Device: ['Device ESP32-045 offline', 'Low battery on ESP32-011', 'Sensor reading out of range on ESP32-023', 'ESP32-007 lost Wi-Fi connection'],
}

export const timeAgo = (m) => (m < 60 ? `${m} mins ago` : m < 1440 ? `${Math.floor(m / 60)} hours ago` : `${Math.floor(m / 1440)} days ago`)

// 23 تنبيه نشط (10 مرض / 7 ري / 6 جهاز) + 12 تم حلهم، بنفس أرقام صفحة Overview
const spec = [['Disease', 10, 5], ['Irrigation', 7, 4], ['Device', 6, 3]]

export const alertsMock = spec
  .flatMap(([type, active, resolved], t) =>
    Array.from({ length: active + resolved }, (_, i) => {
      const isActive = i < active
      const minsAgo = 2 + i * 83 + t * 17 + (isActive ? 0 : 1500)
      return { type, status: isActive ? 'Active' : 'Resolved', farm: farms[(i + t) % 5], message: messages[type][i % messages[type].length], minsAgo }
    }))
  .sort((a, b) => a.minsAgo - b.minsAgo)
  .map((a, i) => ({ ...a, id: i + 1, time: timeAgo(a.minsAgo) }))
