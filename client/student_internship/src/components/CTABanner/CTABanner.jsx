import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const CTABanner = () => {
  return (
    <section className="bg-purple-50 px-4 py-16 dark:bg-gray-950">
      <div className="relative mx-auto max-w-4xl overflow-hidden rounded-2xl bg-linear-to-br from-purple-600 via-purple-600 to-indigo-600 px-8 py-16 text-center dark:from-purple-700 dark:to-indigo-700">
        {/* Background grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-size-[40px_40px]" />
        {/* Blobs */}
        <div className="pointer-events-none absolute -left-10 top-0 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 bottom-0 h-48 w-48 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold text-white">
            Ready to close your skill gaps?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-purple-200">
            Join hundreds of students who found internships through SkillBridge.
            Know where you stand before you apply.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-purple-600 shadow-lg transition hover:bg-purple-50"
            >
              Create your profile <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/listings"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Browse Listings
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTABanner;
