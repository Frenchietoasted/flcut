import Link from "next/link";

export default function ExpiredPage() {
    return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
            <div className="bg-red-100 text-red-800 p-4 rounded-full mb-6">
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
                Too Late
            </h2>
            <p className="mt-3 text-gray-600 max-w-md">
                This link has expired :(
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