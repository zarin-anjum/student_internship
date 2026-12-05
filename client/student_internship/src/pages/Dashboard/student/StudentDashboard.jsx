import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Briefcase,
  BookOpen,
  Bell,
  User,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
  BrainCircuit,
  FileText,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { auth } from "../../../firebase";
import toast from "react-hot-toast";

const STATUS_STYLES = {
  shortlisted:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
  pending:
    "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
  accepted: "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
  rejected: "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400",
};

const STATUS_ICONS = {
  shortlisted: CheckCircle2,
  pending: Clock,
  accepted: CheckCircle2,
  rejected: XCircle,
};

const StudentDashboard = () => {
  const { userProfile } = useAuth();
  const firstName = userProfile?.fullName?.split(" ")[0] || "Student";
  const [applications, setApplications] = useState([]);
  const [savedListings, setSavedListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Profile completion calculation
  const fields = [
    userProfile?.fullName,
    userProfile?.university,
    userProfile?.department,
    userProfile?.skills?.length,
  ];
  const completed = fields.filter(Boolean).length;
  const completionPercent = Math.round((completed / fields.length) * 100);

  useEffect(() => {
    const mockApplications = [
    ];

    setApplications(mockApplications);
    setSavedListings([]);

    setLoading(false);
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch("http://localhost:5000/api/applications/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      setApplications(data);

      // Until Saved Jobs is implemented
      setSavedListings([]);
    } catch (err) {
      toast.error("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center dark:text-white">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* ── Header ── */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {firstName} 👋
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Here's an overview of your internship activity
          </p>
        </div>

        {/* ── Stat Cards ── */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Applications",
              value: applications.length,
              icon: Briefcase,
              color: "bg-purple-600",
            },
            {
              label: "Saved Listings",
              value: savedListings.length,
              icon: BookOpen,
              color: "bg-blue-600",
            },
            {
              label: "Notifications",
              value: applications.filter((app) => app.status === "pending")
                .length,
              icon: Bell,
              color: "bg-amber-500",
            },
            {
              label: "Profile",
              value: `${completionPercent}%`,
              icon: User,
              color: "bg-emerald-600",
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

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Recent Applications */}
          <div className="lg:col-span-8">
            <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  Recent Applications
                </h2>

                <Link
                  to="/student/applications"
                  className="flex items-center gap-1 text-xs font-medium text-purple-600 hover:underline"
                >
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {applications.slice(0, 5).map((app) => {
                  const StatusIcon = STATUS_ICONS[app.status];

                  return (
                    <div
                      key={app._id}
                      className="flex items-center justify-between px-5 py-4"
                    >
                      <div>
                        <p className="font-medium dark:text-white">
                          {app.jobId.title}
                        </p>

                        <p className="text-xs text-gray-500">
                          {app.jobId.companyName} ·{" "}
                          {new Date(app.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <span
                        className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs capitalize ${STATUS_STYLES[app.status]}`}
                      >
                        <StatusIcon className="h-3 w-3" />
                        {app.status}
                      </span>
                    </div>
                  );
                })}
              </div>

              {applications.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  You haven't applied for any jobs yet.
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Profile Completion */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="font-semibold dark:text-white">
                Profile Completion
              </h2>

              <div className="mt-4">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Progress</span>
                  <span className="font-semibold text-purple-600">
                    {completionPercent}%
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-purple-500 to-indigo-500"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
              </div>

              <Link
                to="/student/profile"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-purple-600 hover:underline"
              >
                Complete Profile
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="font-semibold dark:text-white">Quick Actions</h2>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  {
                    label: "Browse",
                    to: "/listings",
                    icon: Briefcase,
                  },
                  {
                    label: "Applications",
                    to: "/student/applications",
                    icon: FileText,
                  },
                  {
                    label: "Skill Gap",
                    to: "/student/skill-gap",
                    icon: BrainCircuit,
                  },
                  {
                    label: "Profile",
                    to: "/student/profile",
                    icon: User,
                  },
                ].map((action) => (
                  <Link
                    key={action.label}
                    to={action.to}
                    className="flex flex-col items-center justify-center rounded-xl border border-gray-200 p-4 transition hover:bg-purple-50 dark:border-gray-700 dark:hover:bg-gray-800"
                  >
                    <action.icon className="mb-2 h-5 w-5 text-purple-600" />
                    <span className="text-xs text-center dark:text-white">
                      {action.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Saved Listings */}
          <div className="lg:col-span-12">
            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold dark:text-white">
                  Saved Listings
                </h2>

                <Link
                  to="/listings"
                  className="text-sm text-purple-600 hover:underline"
                >
                  Browse More
                </Link>
              </div>

              <div className="mt-4">
                {savedListings.length === 0 ? (
                  <p className="text-gray-500">No saved listings yet.</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {savedListings.map((listing) => (
                      <Link
                        key={listing._id}
                        to={`/listings/${listing._id}`}
                        className="rounded-xl border border-gray-200 p-4 transition hover:border-purple-400 hover:shadow dark:border-gray-700"
                      >
                        <h3 className="font-semibold dark:text-white">
                          {listing.title}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {listing.companyName}
                        </p>

                        <span className="mt-3 inline-block rounded-full bg-purple-100 px-3 py-1 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                          {listing.domain}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
