import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Clock } from "lucide-react";

const DOMAIN_COLORS = {
  "Web Dev":
    "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/30",
  Data: "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/30",
  Backend:
    "bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-900/30",
  Design:
    "bg-pink-50 text-pink-600 border-pink-100 dark:bg-pink-950/30 dark:text-pink-400 dark:border-pink-900/30",
  Mobile:
    "bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-900/30",
  Security:
    "bg-red-50 text-red-600 border-red-100 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/30",
};

const formatDeadline = (d) =>
  new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const isExpiringSoon = (d) => {
  const diff = new Date(d) - new Date();
  return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000;
};

const FeaturedListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/jobs");
        const data = await res.json();
        setListings(data.slice(0, 3));
      } catch (err) {
        console.error("Failed to fetch listings", err);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  return (
    <section className="bg-white px-4 py-16 dark:bg-gray-950">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-purple-500 dark:text-purple-400">
              Opportunities
            </p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
              Featured listings
            </h2>
          </div>
          <Link
            to="/listings"
            className="hidden items-center gap-1 text-sm font-semibold text-purple-600 hover:underline dark:text-purple-400 sm:flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 flex items-center justify-center py-12">
            <p className="text-sm text-gray-400">Loading listings...</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 py-12 text-center dark:border-gray-700">
            <p className="text-sm text-gray-400 dark:text-gray-500">
              No listings available yet
            </p>
            <Link
              to="/listings"
              className="mt-2 text-sm font-semibold text-purple-600 hover:underline dark:text-purple-400"
            >
              Browse all listings
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <Link
                key={listing._id}
                to={`/listings/${listing._id}`}
                className="group flex flex-col rounded-xl border border-gray-200 bg-gray-50 p-5 transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-100/50 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-purple-800"
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-sm font-bold text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                      {listing.companyName?.[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 transition-colors group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400">
                        {listing.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {listing.companyName}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${DOMAIN_COLORS[listing.domain] || "bg-gray-100 text-gray-600"}`}
                  >
                    {listing.domain}
                  </span>
                </div>

                {/* Skills */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {listing.requiredSkills?.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-gray-600 ring-1 ring-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-700">
                  <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
                    <MapPin className="h-3 w-3" /> {listing.location}
                  </span>
                  <span
                    className={`flex items-center gap-1 text-xs ${isExpiringSoon(listing.deadline) ? "font-semibold text-red-500" : "text-gray-400 dark:text-gray-500"}`}
                  >
                    <Clock className="h-3 w-3" />
                    {isExpiringSoon(listing.deadline) ? "Closing soon · " : ""}
                    {formatDeadline(listing.deadline)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Mobile view all */}
        <div className="mt-6 text-center sm:hidden">
          <Link
            to="/listings"
            className="inline-flex items-center gap-2 text-sm font-semibold text-purple-600 hover:underline dark:text-purple-400"
          >
            View all listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedListings;
