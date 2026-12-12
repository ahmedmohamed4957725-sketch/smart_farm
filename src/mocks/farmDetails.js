const crops = ['Tomato', 'Potato', 'Wheat', 'Cucumber', 'Corn']

// بنبني تفاصيل المزرعة من بيانات القايمة. لما الباك إند يجهز، endpoint واحد هيرجّع ده كله.
export function buildFarmDetails(farm) {
  const error = Math.max(1, Math.round(farm.devices * 0.02))
  const online = Math.round(farm.devices * 0.91)
  return {
    ...farm,
    hectares: farm.fields * 10,
    coords: [29.3 + farm.id * 0.05, 30.8 + farm.id * 0.04],
    health: { online, offline: farm.devices - online - error, error },
    fieldsList: Array.from({ length: farm.fields }, (_, i) => ({
      id: i + 1,
      name: `Field ${i + 1}`,
      crop: crops[(i + farm.id) % crops.length],
      area: `${8 + ((i * 3 + farm.id) % 9)} ha`,
      moisture: 50 + ((i * 7 + farm.id * 3) % 30),
    })),
    activity: [
      { id: 1, text: 'Soil moisture low in Field 5', time: '10 mins ago', tone: 'yellow' },
      { id: 2, text: 'Irrigation started in Field 3', time: '25 mins ago', tone: 'blue' },
      { id: 3, text: 'Device ESP32-023 went offline', time: '1 hour ago', tone: 'red' },
      { id: 4, text: 'Fertilizer level updated in Field 2', time: '2 hours ago', tone: 'green' },
    ],
    irrigation: { mode: 'Automatic', lastRun: 'Field 3, 25 mins ago', nextRun: 'Tomorrow, 5:30 AM', waterToday: '1,240 L' },
  }
}
