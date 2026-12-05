import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  MapPin,
  Clock,
  Briefcase,
  BrainCircuit,
  ArrowLeft,
  CheckCircle2,
  Building2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { auth } from "../../firebase";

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

const ListingDetail = () => {
  const { id } = useParams();
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [gapResult, setGapResult] = useState(null);
  const [gapLoading, setGapLoading] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/jobs/${id}`);

        if (!res.ok) throw new Error("Listing not found");

        const data = await res.json();

        setJob(data);

        if (currentUser) {
          await checkApplicationStatus();
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, currentUser]);

  const handleApply = async () => {
    if (!currentUser) return navigate("/login");
    setApplying(true);
    setApplyError("");
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch("http://localhost:5000/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ jobId: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setApplied(true);
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setApplying(false);
    }
  };

  const handleSkillGap = async () => {
    if (!currentUser) return navigate("/login");
    setGapLoading(true);
    setGapResult(null);
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch(
        `http://localhost:5000/api/applications/gap/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setGapResult(data);
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setGapLoading(false);
    }
  };

  const checkApplicationStatus = async () => {
    if (!currentUser) return;

    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch("http://localhost:5000/api/applications/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) return;

      const applications = await res.json();

      const alreadyApplied = applications.some((app) => app.jobId?._id === id);

      setApplied(alreadyApplied);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <p className="text-gray-400">Loading listing...</p>
      </div>
    );

  if (error)
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <p className="text-red-500">{error}</p>
      </div>
    );

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-4xl">
        {/* Back */}
        <Link
          to="/listings"
          className="mb-6 flex items-center gap-2 text-sm text-gray-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
        >
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </Link>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* ── Main Content ── */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* Job Header Card */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-purple-100 text-xl font-bold text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                    {job.companyName?.[0]}
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                      {job.title}
                    </h1>
                    <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                      {job.companyName}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${DOMAIN_COLORS[job.domain] || "bg-gray-100 text-gray-600"}`}
                >
                  {job.domain}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {job.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  Deadline: {formatDate(job.deadline)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4" />
                  Internship
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Job Description
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400 whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {/* Required Skills */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Required Skills
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {job.requiredSkills?.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-purple-50 px-3 py-1.5 text-sm font-medium text-purple-600 dark:bg-purple-950/30 dark:text-purple-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Skill Gap Result */}
            {gapResult && (
              <div className="rounded-xl border border-purple-100 bg-purple-50 p-6 dark:border-purple-900/30 dark:bg-purple-950/20">
                <div className="flex items-center gap-2">
                  <BrainCircuit className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  <h2 className="font-semibold text-purple-700 dark:text-purple-300">
                    Skill Gap Analysis
                  </h2>
                </div>

                {/* Match Score */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Match Score
                    </span>
                    <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {gapResult.matchScore}%
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-purple-100 dark:bg-purple-900/50">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-purple-500 to-indigo-500"
                      style={{ width: `${gapResult.matchScore}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {/* Matched */}
                  <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950/30">
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      You have
                    </p>
                    <div className="mt-2 flex flex-col gap-1.5">
                      {gapResult.matchedSkills?.map((s) => (
                        <div
                          key={s}
                          className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          {s}
                        </div>
                      ))}
                      {gapResult.matchedSkills?.length === 0 && (
                        <p className="text-xs text-gray-400">None matched</p>
                      )}
                    </div>
                  </div>

                  {/* Missing */}
                  <div className="rounded-lg bg-red-50 p-3 dark:bg-red-950/30">
                    <p className="text-xs font-semibold text-red-500 dark:text-red-400">
                      Missing
                    </p>
                    <div className="mt-2 flex flex-col gap-1.5">
                      {gapResult.missingSkills?.map((s) => (
                        <div
                          key={s}
                          className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
                        >
                          <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-red-400 text-[8px] text-red-400">
                            ✕
                          </span>
                          {s}
                        </div>
                      ))}
                      {gapResult.missingSkills?.length === 0 && (
                        <p className="text-xs text-gray-400">No gaps!</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Sidebar ── */}
          <div className="flex flex-col gap-4">
            {/* Apply Card */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Apply for this role
              </h2>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Deadline: {formatDate(job.deadline)}
              </p>

              {applyError && (
                <p className="mt-3 text-xs text-red-500 dark:text-red-400">
                  {applyError}
                </p>
              )}

              {applied ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Application submitted!
                </div>
              ) : (
                <button
                  onClick={handleApply}
                  disabled={applying || !job.isOpen}
                  className="mt-4 w-full rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60 dark:bg-purple-500 dark:hover:bg-purple-600"
                >
                  {!job.isOpen
                    ? "Listing Closed"
                    : applying
                      ? "Applying..."
                      : "Apply Now"}
                </button>
              )}

              {/* Skill Gap Button — students only */}
              {userProfile?.role === "student" && (
                <button
                  onClick={handleSkillGap}
                  disabled={gapLoading}
                  className="mt-2 w-full rounded-lg border border-purple-200 py-2.5 text-sm font-semibold text-purple-600 hover:bg-purple-50 disabled:opacity-60 dark:border-purple-700 dark:text-purple-400 dark:hover:bg-purple-950/20"
                >
                  {gapLoading ? "Analyzing..." : "🧠 Analyze My Gap"}
                </button>
              )}

              {!currentUser && (
                <p className="mt-3 text-center text-xs text-gray-400">
                  <Link
                    to="/login"
                    className="text-purple-600 hover:underline dark:text-purple-400"
                  >
                    Login
                  </Link>{" "}
                  to apply
                </p>
              )}
            </div>

            {/* Company Info */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                About the Company
              </h2>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-sm font-bold text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                  {job.companyName?.[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {job.companyName}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" /> Verified Company
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetail;
