import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { auth } from "../../../firebase";
import toast from "react-hot-toast";
import {
  Briefcase,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
  PlusCircle,
  Eye,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";

const STATUS_STYLES = {
  shortlisted:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
  pending:
    "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
  accepted: "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
  rejected: "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400",
};

const CompanyDashboard = () => {
  const { userProfile } = useAuth();
  const companyName = userProfile?.companyName || "Company";
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const token = await auth.currentUser.getIdToken();

      const [jobsRes, appsRes] = await Promise.all([
        fetch("http://localhost:5000/api/jobs/company", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch("http://localhost:5000/api/applications/company", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const jobsData = await jobsRes.json();
      const appsData = await appsRes.json();

      setJobs(Array.isArray(jobsData) ? jobsData : []);
      setApplications(Array.isArray(appsData) ? appsData : []);
    } catch {
      toast.error("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center dark:text-white">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* ── Header ── */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {companyName} Dashboard
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage your listings and applicants
            </p>
          </div>
          <Link
            to="/company/post-listing"
            className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600"
          >
            <PlusCircle className="h-4 w-4" /> Post Listing
          </Link>
        </div>

        {userProfile && !userProfile.isVerified && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-900/30 dark:bg-amber-950/30 dark:text-amber-400">
            Your company is not verified. Your listings are hidden from
            students, and you can view your data but cannot post, edit or update
            applicants.
          </div>
        )}

        {/* ── Stat Cards ── */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Active Listings",
              value: jobs.filter((job) => job.isOpen).length,
              icon: Briefcase,
              color: "bg-purple-600",
            },
            {
              label: "Total Applicants",
              value: applications.length,
              icon: Users,
              color: "bg-blue-600",
            },
            {
              label: "Shortlisted",
              value: applications.filter((app) => app.status === "shortlisted")
                .length,
              icon: CheckCircle2,
              color: "bg-emerald-600",
            },
            {
              label: "Pending Review",
              value: applications.filter((app) => app.status === "pending")
                .length,
              icon: Clock,
              color: "bg-amber-500",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.color}`}
                >
                  <stat.icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* ── My Listings ── */}
          <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                My Listings
              </h2>
              <Link
                to="/company/my-listings"
                className="flex items-center gap-1 text-xs font-medium text-purple-600 hover:underline dark:text-purple-400"
              >
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {jobs.map((job) => (
                <div
                  key={job._id}
                  className="flex items-center justify-between px-5 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {job.title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {
                        applications.filter((app) => app.jobId._id === job._id)
                          .length
                      }{" "}
                      applicants · Deadline: new
                      Date(job.deadline).toLocaleDateString()
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${job.isOpen ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400" : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"}`}
                    >
                      {job.isOpen ? "open" : "closed"}
                    </span>
                    <Link
                      to={`/company/listings/${job._id}/edit`}
                      className="text-gray-400 hover:text-purple-600 dark:hover:text-purple-400"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Recent Applicants ── */}
          <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Recent Applicants
              </h2>
              <Link
                to="/company/applicants"
                className="flex items-center gap-1 text-xs font-medium text-purple-600 hover:underline dark:text-purple-400"
              >
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {applications.slice(0, 5).map((applicant) => (
                <div
                  key={applicant.id}
                  className="flex items-center justify-between px-5 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-xs font-bold text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                      {applicant.studentId.fullName[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {applicant.studentId.fullName}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {applicant.jobId.title} · {applicant.matchScore}% match
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STATUS_STYLES[applicant.status]}`}
                  >
                    {applicant.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Quick Actions ── */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Quick Actions
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              {
                label: "Post a Listing",
                to: "/company/post-listing",
                icon: PlusCircle,
                color:
                  "bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400",
              },
              {
                label: "View Applicants",
                to: "/company/applicants",
                icon: Users,
                color:
                  "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
              },
              {
                label: "My Listings",
                to: "/company/my-listings",
                icon: Briefcase,
                color:
                  "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
              },
            ].map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className={`flex items-center gap-3 rounded-xl p-4 text-sm font-medium transition hover:opacity-80 ${action.color}`}
              >
                <action.icon className="h-5 w-5" />
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDashboard;
