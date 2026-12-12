const spotColor = { 'Late Blight': '#5b3a1e', 'Early Blight': '#8a5a2b', 'Powdery Mildew': '#e8efe8', 'Leaf Spot': '#7a2f2f' }
const spots = [[17, 20, 4], [28, 15, 3], [26, 28, 3.5], [14, 31, 2.5]]

// لو الباك إند بعت imageUrl بنعرض الصورة الحقيقية، غير كده بنرسم ورقة بسيطة
export default function LeafThumb({ disease, imageUrl }) {
  if (imageUrl) return <img src={imageUrl} alt={`${disease} leaf`} className="leaf-thumb" />
  return (
    <svg className="leaf-thumb" viewBox="0 0 44 44" role="img" aria-label={`${disease} leaf`}>
      <rect width="44" height="44" rx="8" fill="#e3f4ea" />
      <path d="M8 36 C6 18 18 7 36 8 C37 26 27 38 8 36 Z" fill="#3fa968" />
      <path d="M8 36 L30 14" stroke="#2c7d4d" strokeWidth="1.5" fill="none" />
      {spotColor[disease] && spots.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={spotColor[disease]} />)}
    </svg>
  )
}
