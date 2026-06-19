"use client";

import { useState, useRef } from "react";

export default function LinkForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [isChecking, setIsChecking] = useState(false);

    const [submitResult, setSubmitResult] = useState<{ shortUrl?: string; error?: string } | null>(null);
    const [aliasStatus, setAliasStatus] = useState<{ available?: string; error?: string } | null>(null);

    // Use a ref to access the input value without DOM manipulation
    const aliasInputRef = useRef<HTMLInputElement>(null);

    async function check() {
        setIsChecking(true);
        setAliasStatus(null);
        setSubmitResult(null);

        const customAlias = aliasInputRef.current?.value;

        if (!customAlias) {
            setAliasStatus({ error: "Enter an alias first" });
            setIsChecking(false);
            return;
        }

        try {
            const response = await fetch("/api/check", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ customAlias }),
            });

            const json = await response.json();

            if (!response.ok) {
                throw new Error(json.error || "Alias is taken");
            }

            setAliasStatus({ available: customAlias });
        } catch (error: any) {
            setAliasStatus({ error: error.message });
        } finally {
            setIsChecking(false);
        }
    }

    async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsLoading(true);
        setSubmitResult(null);
        setAliasStatus(null);
        const form = event.currentTarget;
        const formData = new FormData(form);

        const data = {
            originalUrl: formData.get("originalUrl"),
            alias: formData.get("customAlias"),
            activatesAt: formData.get("activatesAt"),
            expiresAt: formData.get("expiresAt"),
            maxClicks: formData.get("maxClicks"),
        };

        try {
            if (data.alias) {
                check();
                if (aliasStatus!.error) {
                    throw new Error("Failed to create link, Alias already exists");
                }
            }
            const response = await fetch("/api/links", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            const json = await response.json();

            if (!response.ok) {
                throw new Error(json.error || "Failed to create link");
            }

            setSubmitResult({ shortUrl: json.shortUrl });
            form.reset();
        } catch (error: any) {
            setSubmitResult({ error: error.message });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="w-full max-w-md mx-auto p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
            <form onSubmit={onSubmit} className="space-y-4">
                <div>
                    <label htmlFor="originalUrl" className="block text-sm font-medium text-gray-700 mb-1">
                        Destination URL *
                    </label>
                    <input
                        type="url"
                        id="originalUrl"
                        name="originalUrl"
                        required
                        placeholder="https://example.com/very-long-link-with-random-ugly-things"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    />
                </div>

                <div className="pt-4 border-t border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                        Advanced Options
                    </p>

                    <div className="space-y-4">
                        <div>
                            <label htmlFor="customAlias" className="block text-sm font-medium text-gray-700 mb-1">
                                Custom Alias
                            </label>
                            <div className="flex rounded-md shadow-sm">
                                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                                    flcut.finiteloop.club/
                                </span>
                                <input
                                    type="text"
                                    id="customAlias"
                                    name="customAlias"
                                    ref={aliasInputRef}
                                    onChange={() => { setAliasStatus(null), setIsChecking(false) }} // Clear status if user types again
                                    placeholder="surprise"
                                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            </div>
                        </div>

                        <button
                            type="button"
                            disabled={isChecking}
                            onClick={check}
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50"
                        >
                            {isChecking ? "Checking..." : "Check availability"}
                        </button>

                        {/* Alias specific feedback */}
                        {aliasStatus?.error && (
                            <p className="text-sm text-red-600 mt-1">{aliasStatus.error}</p>
                        )}
                        {aliasStatus?.available && (
                            <p className="text-sm text-green-600 mt-1">The Alias '{aliasStatus.available}' is available</p>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="activatesAt" className="block text-sm font-medium text-gray-700 mb-1">
                                    Activation Date
                                </label>
                                <input
                                    type="datetime-local"
                                    id="activatesAt"
                                    name="activatesAt"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label htmlFor="expiresAt" className="block text-sm font-medium text-gray-700 mb-1">
                                    Expiration Date
                                </label>
                                <input
                                    type="datetime-local"
                                    id="expiresAt"
                                    name="expiresAt"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 sm:text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="maxClicks" className="block text-sm font-medium text-gray-700 mb-1">
                                Click Limit
                            </label>
                            <input
                                type="number"
                                id="maxClicks"
                                name="maxClicks"
                                placeholder="e.g. 100"
                                min="1"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 sm:text-sm"
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    {isLoading ? "Generating..." : "Shorten Link"}
                </button>
            </form>

            {/* Submission Feedback */}
            {submitResult?.error && (
                <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
                    {submitResult.error}
                </div>
            )}

            {submitResult?.shortUrl && (
                <div className="mt-4 p-4 bg-green-50 rounded-md border border-green-200">
                    <p className="text-sm text-green-800 font-medium mb-1">Link created successfully!</p>
                    <a
                        href={submitResult.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline font-mono text-sm break-all"
                    >
                        {submitResult.shortUrl}
                    </a>
                </div>
            )}
        </div>
    );
}