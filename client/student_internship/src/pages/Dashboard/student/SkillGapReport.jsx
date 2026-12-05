import { useEffect, useState } from "react";
import { auth } from "../../../firebase";
import toast from "react-hot-toast";
import { TrendingUp, CheckCircle2, AlertCircle } from "lucide-react";

const SkillGapReport = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch("http://localhost:5000/api/applications/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      setApplications(data);
    } catch {
      toast.error("Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center dark:text-white">Loading report...</div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="p-10 text-center dark:text-white">
        No applications found.
      </div>
    );
  }

  const average =
    Math.round(
      applications.reduce((sum, app) => sum + app.matchScore, 0) /
        applications.length,
    ) || 0;

  const missingSkillCount = {};

  applications.forEach((app) => {
    app.missingSkills.forEach((skill) => {
      missingSkillCount[skill] = (missingSkillCount[skill] || 0) + 1;
    });
  });

  const sortedMissingSkills = Object.entries(missingSkillCount).sort(
    (a, b) => b[1] - a[1],
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-bold dark:text-white">Skill Gap Report</h1>

        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Compare your skills against the jobs you've applied for.
        </p>

        {/* Overall Match */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-purple-600" />

            <h2 className="text-xl font-semibold dark:text-white">
              Overall Match
            </h2>
          </div>

          <p className="mt-4 text-4xl font-bold text-purple-600">{average}%</p>

          <p className="text-gray-500">
            Average compatibility across all applications.
          </p>
        </div>

        {/* Recommended Skills */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow dark:bg-gray-900">
          <h2 className="text-xl font-semibold dark:text-white">
            Recommended Skills to Learn
          </h2>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            These are the skills most frequently missing from the jobs you've
            applied for.
          </p>

          {sortedMissingSkills.length === 0 ? (
            <p className="mt-4 font-medium text-green-600">
              🎉 Great! You already meet all required skills.
            </p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-3">
              {sortedMissingSkills.map(([skill, count]) => (
                <span
                  key={skill}
                  className="rounded-full bg-purple-100 px-3 py-1 text-sm font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                >
                  {skill} ({count})
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Applications */}
        <div className="mt-8 space-y-6">
          {applications.map((app) => (
            <div
              key={app._id}
              className="rounded-xl bg-white p-6 shadow dark:bg-gray-900"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold dark:text-white">
                    {app.jobId.title}
                  </h2>

                  <p className="mt-1 text-gray-500">{app.jobId.companyName}</p>

                  <span
                    className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      app.status === "accepted"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : app.status === "shortlisted"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                          : app.status === "rejected"
                            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                            : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}
                  >
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </span>
                </div>

                <div className="text-right">
                  <p
                    className={`text-2xl font-bold ${
                      app.matchScore >= 80
                        ? "text-green-600"
                        : app.matchScore >= 60
                          ? "text-yellow-500"
                          : "text-red-500"
                    }`}
                  >
                    {app.matchScore}%
                  </p>

                  <p className="text-sm text-gray-500">Match Score</p>
                </div>
              </div>

              {/* Missing Skills */}
              <div className="mt-6">
                <div className="flex items-center gap-2">
                  <AlertCircle className="text-red-500" />

                  <h3 className="font-semibold text-red-500">Missing Skills</h3>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {app.missingSkills.length === 0 ? (
                    <span className="flex items-center gap-2 text-green-600">
                      <CheckCircle2 size={18} />
                      No missing skills
                    </span>
                  ) : (
                    app.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-600 dark:bg-red-900 dark:text-red-300"
                      >
                        {skill}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SkillGapReport;
