import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center text-center px-4">
      <div>
        <p className="text-9xl font-extrabold text-indigo-100">404</p>
        <h1 className="text-3xl font-bold text-gray-800 mt-2 mb-3">Page Not Found</h1>
        <p className="text-gray-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <Link
          to="/"
          className="bg-indigo-600 text-white px-8 py-3 rounded-full hover:bg-indigo-700 transition font-semibold"
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}