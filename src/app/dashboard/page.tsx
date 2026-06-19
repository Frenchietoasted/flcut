import { cookies } from "next/headers";
import { db } from "@/db";
import { links } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const deviceId = cookieStore.get("flcut_device_id")?.value;

  //Fetch the user's links
  const userLinks = deviceId
    ? await db.query.links.findMany({
        where: eq(links.userId, deviceId),
        orderBy: [desc(links.createdAt)], // Show newest links first
      })
    : [];

  // Base URL for constructing the clickable short links
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Your Links</h1>
        <p className="text-gray-500 mt-2">
          Manage and track the links you have created on this device.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-4 py-2 mt-5 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          Go Home
        </Link>
      </div>

      {/* Empty State */}
      {userLinks.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-12 text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
            />
          </svg>
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No links</h3>
          <p className="mt-1 text-sm text-gray-500">
            You haven't created any shortened links yet.
          </p>
        </div>
      ) : (
  
        <div className="space-y-4">
          
          {/* --- MOBILE VIEW: CARDS --- */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {userLinks.map((link) => {
              const shortUrl = `${baseUrl}/${link.id}`;
              const isExpired = link.expiresAt && new Date() > link.expiresAt;
              const isPending = link.activatesAt && new Date() < link.activatesAt;

              return (
                <div key={link.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm flex flex-col space-y-3">
                  <div className="flex items-center justify-between">
                    <a
                      href={shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-900 font-mono text-sm font-medium truncate"
                    >
                      /{link.customAlias || link.id}
                    </a>
                    {isExpired ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Expired</span>
                    ) : isPending ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pending</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>
                    )}
                  </div>
                  
                  <div className="text-sm text-gray-500 truncate" title={link.originalUrl}>
                    {link.originalUrl}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                    <span className="font-medium text-gray-900">
                      {link.currentClicks} {link.maxClicks && `/ ${link.maxClicks}`} clicks
                    </span>
                    <span>{new Date(link.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* --- DESKTOP VIEW: TABLE --- */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Short Link</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destination</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clicks</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {userLinks.map((link) => {
                    const shortUrl = `${baseUrl}/${link.id}`;
                    const isExpired = link.expiresAt && new Date() > link.expiresAt;
                    const isPending = link.activatesAt && new Date() < link.activatesAt;
                    
                    return (
                      <tr key={link.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <a
                            href={shortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-900 font-mono text-sm font-medium"
                          >
                            /{link.customAlias || link.id}
                          </a>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 truncate max-w-xs" title={link.originalUrl}>
                            {link.originalUrl}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Created {new Date(link.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {link.currentClicks}
                            {link.maxClicks && <span className="text-gray-400 font-normal"> / {link.maxClicks}</span>}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isExpired ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Expired</span>
                          ) : isPending ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pending</span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      
      )}
    </div>
  );
}