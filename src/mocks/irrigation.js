const farms = ['Green Valley Farm', 'Sunrise Farm', 'River Side Farm', 'Hill Top Farm', 'Palm Farm']

// 120 توصية ري وهمية على آخر 90 يوم. التوصية المرفوضة applied = 0
export const recommendationsMock = Array.from({ length: 120 }, (_, i) => {
  const daysAgo = Math.floor(i * 0.75)
  const recommended = 800 + ((i * 137) % 700)
  const rejected = (i * 5) % 11 < 2
  return {
    id: i + 1,
    farm: farms[i % 5],
    field: `Field ${1 + (i % 4)}`,
    recommended,
    applied: rejected ? 0 : recommended,
    status: rejected ? 'Rejected' : 'Accepted',
    daysAgo,
    date: new Date(Date.now() - daysAgo * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  }
})

export const pumpsMock = [
  { id: 'P1', farm: 'Green Valley Farm', field: 'Field 3', on: false },
  { id: 'P2', farm: 'Green Valley Farm', field: 'Field 1', on: true },
  { id: 'P3', farm: 'Sunrise Farm', field: 'Field 2', on: false },
  { id: 'P4', farm: 'River Side Farm', field: 'Field 1', on: false },
  { id: 'P5', farm: 'Hill Top Farm', field: 'Field 4', on: false },
]
