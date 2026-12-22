import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <p className="text-7xl font-extrabold text-red-600 tracking-tight">
          404
        </p>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">Page Not Found</h1>
          <p className="text-gray-600 text-sm leading-relaxed">
            The page you are looking for doesn&apos;t exist or may have been
            moved.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition"
          >
            Back to Home
          </Link>
          <Link
            href="/donation-requests"
            className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition"
          >
            Donation Requests
          </Link>
        </div>
      </div>
    </main>
  );
}
