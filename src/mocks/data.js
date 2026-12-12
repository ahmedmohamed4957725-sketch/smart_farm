const days = ['May 12', 'May 13', 'May 14', 'May 15', 'May 16', 'May 17', 'May 18']

export const overviewMock = {
  stats: [
    { key: 'farms', label: 'Total Farms', value: '128', change: '+12 from last week', up: true, tone: 'green' },
    { key: 'devices', label: 'Total Devices', value: '436', change: '+28 from last week', up: true, tone: 'green' },
    { key: 'alerts', label: 'Active Alerts', value: '23', change: '-5 from last week', up: false, tone: 'red' },
    { key: 'water', label: 'Water Saved', value: '24,560 L', change: '+8% from last week', up: true, tone: 'blue' },
  ],
  sensors: days.map((d, i) => ({
    day: d,
    moisture: [62, 58, 66, 60, 64, 57, 61][i],
    temperature: [28, 30, 27, 31, 29, 32, 30][i],
    humidity: [78, 74, 80, 72, 76, 70, 75][i],
  })),
  alertsByType: [
    { name: 'Disease', value: 10 },
    { name: 'Irrigation', value: 7 },
    { name: 'Device', value: 6 },
  ],
  recentAlerts: [
    { id: 1, type: 'Disease', farm: 'Green Valley Farm', message: 'Late blight detected in Tomato', time: '2 mins ago' },
    { id: 2, type: 'Irrigation', farm: 'Sunrise Farm', message: 'Low soil moisture in Field 3', time: '15 mins ago' },
    { id: 3, type: 'Device', farm: 'River Side Farm', message: 'Device ESP32-045 offline', time: '1 hour ago' },
  ],
  topFarms: [
    { farm: 'Green Valley', liters: 7800 },
    { farm: 'Sunrise Farm', liters: 6200 },
    { farm: 'River Side', liters: 4900 },
    { farm: 'Hill Top', liters: 3600 },
    { farm: 'Palm Farm', liters: 2900 },
  ],
}
