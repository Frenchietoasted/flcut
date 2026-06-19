"use client";

import { useState, useRef } from "react";
// Import the Server Actions directly
import { checkAlias, createLink } from "@/actions/link"; 

export default function LinkForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [isChecking, setIsChecking] = useState(false);
    
    const [submitResult, setSubmitResult] = useState<{ shortUrl?: string; error?: string } | null>(null);
    const [aliasStatus, setAliasStatus] = useState<{ available?: string; error?: string; suggestions?: string[] } | null>(null);

    const aliasInputRef = useRef<HTMLInputElement>(null);

    async function handleCheck() {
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
            const result = await checkAlias(customAlias);

            if (result.error) {
                setAliasStatus({ 
                    error: result.error, 
                    suggestions: result.suggestions 
                });
            } else if (result.available) {
                setAliasStatus({ available: result.available });
            }
        } catch (error) {
            setAliasStatus({ error: "Failed to check availability." });
        } finally {
            setIsChecking(false);
        }
    }

    async function handleAction(formData: FormData) {
        setIsLoading(true);
        setSubmitResult(null);
        setAliasStatus(null);

        try {
            // Pass the formData directly to the Server Action
            const result = await createLink(formData);

            if (result.error) {
                setSubmitResult({ error: result.error });
            } else if (result.shortUrl) {
                setSubmitResult({ shortUrl: result.shortUrl });
                // Reset the form if we successfully created the link
                const formElement = document.getElementById("link-form") as HTMLFormElement;
                if (formElement) formElement.reset();
            }
        } catch (error) {
            setSubmitResult({ error: "An unexpected error occurred." });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="w-full max-w md:mx-auto md:p-6 p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
            {/* Note the use of the `action` prop instead of `onSubmit` */}
            <form id="link-form" action={handleAction} className="space-y-4">
                <div>
                    <label htmlFor="originalUrl" className="block text-sm font-medium text-gray-700 mb-1">
                        Destination URL *
                    </label>
                    <input
                        type="url"
                        id="originalUrl"
                        name="originalUrl"
                        required
                        placeholder="https://example.com/very-long-link"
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
                                {/* RESPONSIVE PREFIX */}
                                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm whitespace-nowrap">
                                    <span className="hidden sm:inline">flcut.finiteloop.club/</span>
                                    <span className="inline sm:hidden">flcut/</span>
                                </span>
                                <input
                                    type="text"
                                    id="customAlias"
                                    name="customAlias"
                                    ref={aliasInputRef}
                                    onChange={() => setAliasStatus(null)}
                                    placeholder="surprise"
                                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                />
                            </div>
                        </div>
                        
                        <button
                            type="button"
                            disabled={isChecking}
                            onClick={handleCheck}
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50"
                        >
                            {isChecking ? "Checking..." : "Check availability"}
                        </button>
                        
                        {/* Alias specific feedback */}
                        {aliasStatus?.error && (
                            <div className="mt-2">
                                <p className="text-sm text-red-600 font-medium">{aliasStatus.error}</p>
                                
                                {aliasStatus.suggestions && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {aliasStatus.suggestions.map((suggestion) => (
                                            <button
                                                key={suggestion}
                                                type="button"
                                                onClick={() => {
                                                    if (aliasInputRef.current) {
                                                        aliasInputRef.current.value = suggestion;
                                                        handleCheck(); 
                                                    }
                                                }}
                                                className="inline-flex items-center px-2.5 py-1.5 border border-blue-200 bg-blue-50 text-blue-700 text-xs font-medium rounded hover:bg-blue-100"
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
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
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md sm:text-sm text-gray-900"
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
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md sm:text-sm text-gray-900"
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
                                className="w-full px-3 py-2 border border-gray-300 rounded-md sm:text-sm text-gray-900"
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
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