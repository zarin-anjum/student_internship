import { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import toast from "react-hot-toast";
import { MapPin, Clock, Trash2, TrendingUp } from "lucide-react";

const STATUS_COLORS = {
  pending:
    "bg-yellow-50 text-yellow-600 border-yellow-100 dark:bg-yellow-950/30 dark:text-yellow-400 dark:border-yellow-900/30",

  shortlisted:
    "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/30",

  accepted:
    "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/30",

  rejected:
    "bg-red-50 text-red-600 border-red-100 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/30",
};

const formatDeadline = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadApplications = async () => {
    try {
      const auth = getAuth();
      const token = await auth.currentUser.getIdToken();

      const res = await fetch("http://localhost:5000/api/applications/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setApplications(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const withdrawApplication = async (id) => {
    if (!window.confirm("Withdraw this application?")) return;

    try {
      const auth = getAuth();
      const token = await auth.currentUser.getIdToken();

      const res = await fetch(`http://localhost:5000/api/applications/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      toast.success("Application withdrawn");

      setApplications((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const badgeColor = (status) => {
    switch (status) {
      case "accepted":
        return "bg-green-100 text-green-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      case "shortlisted":
        return "bg-blue-100 text-blue-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto p-8">
        <h1 className="text-3xl font-bold dark:text-white mb-8">
          My Applications
        </h1>

        {applications.length === 0 ? (
          <div className="text-center text-gray-500">
            You haven't applied to any internships yet.
          </div>
        ) : (
          <div className="grid gap-4">
            {applications.map((app) => (
              <div
                key={app._id}
                className="group rounded-xl border border-gray-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-100/50 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-purple-800"
              >
                {/* Top */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 font-bold text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                      {app.jobId.companyName?.[0]}
                    </div>

                    <div>
                      <h2 className="font-semibold text-gray-900 dark:text-white">
                        {app.jobId.title}
                      </h2>

                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {app.jobId.companyName}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      STATUS_COLORS[app.status]
                    }`}
                  >
                    {app.status}
                  </span>
                </div>

                {/* Info */}
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-purple-500" />
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Match Score
                        </p>
                      </div>

                      <span className="font-semibold text-purple-600 dark:text-purple-400">
                        {app.matchScore}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          app.matchScore >= 80
                            ? "bg-green-500"
                            : app.matchScore >= 60
                              ? "bg-blue-500"
                              : app.matchScore >= 40
                                ? "bg-yellow-500"
                                : "bg-red-500"
                        }`}
                        style={{ width: `${app.matchScore}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-400">
                      Missing Skills
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {app.missingSkills.length ? (
                        app.missingSkills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-green-600 dark:text-green-400">
                          None 🎉
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Feedback */}
                {app.feedback && (
                  <div className="mt-5 rounded-lg bg-purple-50 p-3 dark:bg-purple-950/20">
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-semibold">Feedback:</span>{" "}
                      {app.feedback}
                    </p>
                  </div>
                )}

                {/* Footer */}
                <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-700">
                  <div className="flex gap-6 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {app.jobId.location}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDeadline(app.jobId.deadline)}
                    </span>
                  </div>

                  <button
                    onClick={() => withdrawApplication(app._id)}
                    className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50 dark:border-red-900/40 dark:hover:bg-red-950/20"
                  >
                    <Trash2 className="h-4 w-4" />
                    Withdraw
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Applications;
