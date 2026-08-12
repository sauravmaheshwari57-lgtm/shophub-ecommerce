export default function Spinner({ size = 'lg' }) {
  const s = size === 'sm' ? 'h-5 w-5' : 'h-12 w-12'
  return (
    <div className="flex justify-center items-center py-20">
      <div className={`animate-spin rounded-full ${s} border-b-2 border-indigo-600`}></div>
    </div>
  )
}
