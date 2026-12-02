import type { Metadata } from "next";
import Link from "next/link";
import CampaignCreateForm from "./campaign-create-form";

export const metadata: Metadata = {
  title: "Create Campaign",
  description: "Set up a new SEO or marketing campaign.",
};

export default function NewCampaignPage() {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-12 font-sans dark:bg-black">
      <main className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-6">
          <Link
            href="/"
            className="text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            &larr; Back to Home
          </Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Create Campaign
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Enter your campaign details below. Fields marked with{" "}
            <span className="text-red-500">*</span> are required.
          </p>
        </div>

        <CampaignCreateForm />
      </main>
    </div>
  );
}
