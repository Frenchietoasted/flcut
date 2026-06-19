import Link from "next/link";

export default function PendingPage() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="bg-yellow-100 text-yellow-800 p-4 rounded-full mb-6">
        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
        Too Soon...
      </h2>
      <p className="mt-3 text-gray-600 max-w-md">
        The link is not active yet.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="bg-black text-white px-6 py-2 rounded-md font-medium hover:bg-gray-800 transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}