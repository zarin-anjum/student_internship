import { useEffect, useState } from "react";
import { auth } from "../../../firebase";
import { User } from "lucide-react";
import toast from "react-hot-toast";

const ApplicantManager = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState("");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    if (selectedJob) {
      fetchApplicants(selectedJob);
    }
  }, [selectedJob]);

  const fetchJobs = async () => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch("http://localhost:5000/api/jobs/company", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to load listings");

      setJobs(data);
      if (data.length > 0) {
        setSelectedJob(data[0]._id);
      }
    } catch (err) {
      setError(err.message);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicants = async (jobId) => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch(
        `http://localhost:5000/api/applications/job/${jobId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to load applicants");

      setError("");
      setApplications(data);
    } catch (err) {
      setError(err.message);
      setApplications([]);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch(
        `http://localhost:5000/api/applications/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to update");

      toast.success("Status updated");
      fetchApplicants(selectedJob);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return <div className="p-10 text-center dark:text-white">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Applicant Manager
        </h1>

        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Review applicants and update their status.
        </p>

        {error && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-900/30 dark:bg-amber-950/30 dark:text-amber-400">
            {error}
          </div>
        )}

        <div className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            My Listings
          </h2>

          <div className="grid gap-4 lg:grid-cols-2">
            {jobs.map((job) => {
              const isSelected = selectedJob === job._id;

              return (
                <button
                  key={job._id}
                  onClick={() => setSelectedJob(job._id)}
                  className={`rounded-xl border p-5 text-left transition-all duration-200
          ${
            isSelected
              ? "border-purple-500 bg-purple-50 shadow-md dark:border-purple-500 dark:bg-purple-900/30"
              : "border-gray-200 bg-white hover:border-purple-300 hover:shadow-sm dark:border-gray-700 dark:bg-gray-900"
          }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {job.domain}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium
              ${
                job.isOpen
                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
              }`}
                    >
                      {job.isOpen ? "Open" : "Closed"}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">
                      {new Date(job.deadline).toLocaleDateString()}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {job.applicantCount ?? 0} Applicant
                      {job.applicantCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 space-y-5">
          {applications.length === 0 && !error && (
            <div className="rounded-xl border bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
              No applicants yet.
            </div>
          )}

          {applications.map((app) => (
            <div
              key={app._id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900">
                    <User className="h-6 w-6 text-purple-600" />
                  </div>

                  <div>
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                      {app.studentId?.fullName ?? "Deleted user"}
                    </h2>

                    <p className="text-sm text-gray-500">
                      {app.studentId?.email}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-purple-50 px-5 py-3 text-center dark:bg-purple-900/30">
                  <p className="text-3xl font-bold text-purple-600">
                    {app.matchScore}%
                  </p>

                  <p className="text-xs uppercase tracking-wide text-purple-500">
                    Match Score
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-medium dark:text-white">Skills</h3>

                <div className="mt-2 flex flex-wrap gap-2">
                  {(app.studentId?.skills ?? []).map((skill) => {
                    const endorsed = (app.studentId?.endorsements ?? []).some(
                      (e) => e.skill.toLowerCase() === skill.toLowerCase(),
                    );

                    return (
                      <span
                        key={skill}
                        className={`rounded-full px-3 py-1 text-sm ${
                          endorsed
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                            : "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300"
                        }`}
                      >
                        {endorsed && "✓ "}
                        {skill}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-medium text-red-500">Missing Skills</h3>

                <div className="mt-2 flex flex-wrap gap-2">
                  {(app.missingSkills ?? []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-600 dark:bg-red-900 dark:text-red-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-gray-200 pt-4 dark:border-gray-700">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                      Current Status
                    </p>

                    <span
                      className={`rounded-full px-3 py-1 text-sm font-medium capitalize
        ${
          app.status === "pending"
            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300"
            : app.status === "shortlisted"
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
              : app.status === "accepted"
                ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
        }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                      Change Status
                    </p>

                    <select
                      value={app.status}
                      onChange={(e) => updateStatus(app._id, e.target.value)}
                      className="rounded-lg border p-2 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    >
                      <option value="pending">Pending</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ApplicantManager;
