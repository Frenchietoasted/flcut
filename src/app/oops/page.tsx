import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-9xl font-bold text-gray-200">404</h1>
      <h2 className="mt-4 text-2xl font-semibold text-gray-900 tracking-tight">
        Link Not Found
      </h2>
      <p className="mt-2 text-gray-500 max-w-md">
        We couldn't find the Finite Loop Club link you're looking for. It may have been removed, or the alias might be misspelled.
      </p>
      <div className="mt-8 flex gap-4">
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