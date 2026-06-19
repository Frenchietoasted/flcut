import Link from 'next/link';
import LinkForm from './components/LinkForm';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center md:p-24 p-10">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold mb-8 text-center">FLCut</h1>
        <p className="text-center mb-8">
          The official URL shortener for Finite Loop Club.
        </p>
        
        <div className="flex justify-center w-full">
          <LinkForm />
        </div>
      </div>
      <Link
          href="/dashboard"
          className="inline-flex items-center justify-center px-4 py-2 mt-5 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          Go to Dashboard
        </Link>
    </main>
  );
}