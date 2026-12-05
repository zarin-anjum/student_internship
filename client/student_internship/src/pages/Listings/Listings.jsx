import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, Clock, SlidersHorizontal, X } from "lucide-react";

const DOMAINS = [
  "All",
  "Web Dev",
  "Data",
  "Backend",
  "Design",
  "Mobile",
  "Security",
  "DevOps",
  "Other",
];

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

const Listings = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("All");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/jobs");
        const data = await res.json();
        setJobs(data);
      } catch (err) {
        console.error("Failed to fetch jobs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const filtered = useMemo(() => {
    return jobs.filter((job) => {
      const matchSearch =
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.companyName.toLowerCase().includes(search.toLowerCase()) ||
        job.requiredSkills?.some((s) =>
          s.toLowerCase().includes(search.toLowerCase()),
        );
      const matchDomain =
        selectedDomain === "All" || job.domain === selectedDomain;
      return matchSearch && matchDomain;
    });
  }, [jobs, search, selectedDomain]);

  const hasActiveFilters = selectedDomain !== "All" || search !== "";

  const clearFilters = () => {
    setSearch("");
    setSelectedDomain("All");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="border-b border-purple-100 bg-linear-to-br from-purple-50 via-white to-indigo-50 px-4 py-10 dark:border-gray-800 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Browse Listings
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {loading
              ? "Loading..."
              : `${jobs.length} internship opportunities from verified companies`}
          </p>
          <div className="relative mt-5">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, company, or skill..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-purple-500 dark:focus:ring-purple-900/30"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar */}
          <aside className="w-full shrink-0 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 lg:w-52 lg:self-start lg:sticky lg:top-20">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">
              Domain
            </p>
            <div className="flex flex-col gap-1">
              {DOMAINS.map((domain) => (
                <button
                  key={domain}
                  onClick={() => setSelectedDomain(domain)}
                  className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                    selectedDomain === domain
                      ? "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400"
                      : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                  }`}
                >
                  {domain}
                </button>
              ))}
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-500 hover:border-red-200 hover:text-red-500 dark:border-gray-700 dark:text-gray-400"
              >
                <X className="h-3.5 w-3.5" /> Clear filters
              </button>
            )}
          </aside>

          {/* Listings */}
          <div className="flex-1">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold text-gray-900 dark:text-white">
                  {filtered.length}
                </span>{" "}
                results
                {selectedDomain !== "All" && (
                  <span>
                    {" "}
                    in{" "}
                    <span className="font-medium text-purple-600 dark:text-purple-400">
                      {selectedDomain}
                    </span>
                  </span>
                )}
              </p>
              {hasActiveFilters && (
                <div className="flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-purple-500" />
                  <span className="text-xs text-purple-600 dark:text-purple-400">
                    Filters active
                  </span>
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <p className="text-gray-400">Loading listings...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 py-20 text-center dark:border-gray-700">
                <Search className="h-8 w-8 text-gray-300 dark:text-gray-600" />
                <p className="mt-3 font-medium text-gray-500 dark:text-gray-400">
                  No listings found
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-4 text-sm font-semibold text-purple-600 hover:underline dark:text-purple-400"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filtered.map((job) => (
                  <Link
                    key={job._id}
                    to={`/listings/${job._id}`}
                    className="group flex flex-col rounded-xl border border-gray-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-100/50 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-purple-800"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-sm font-bold text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                          {job.companyName?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 transition-colors group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400">
                            {job.title}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {job.companyName}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${DOMAIN_COLORS[job.domain] || "bg-gray-100 text-gray-600"}`}
                      >
                        {job.domain}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.requiredSkills?.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-700">
                      <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
                        <MapPin className="h-3 w-3" /> {job.location}
                      </span>
                      <span
                        className={`flex items-center gap-1 text-xs ${isExpiringSoon(job.deadline) ? "font-semibold text-red-500" : "text-gray-400 dark:text-gray-500"}`}
                      >
                        <Clock className="h-3 w-3" />
                        {isExpiringSoon(job.deadline) ? "Closing soon · " : ""}
                        {formatDeadline(job.deadline)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Listings;