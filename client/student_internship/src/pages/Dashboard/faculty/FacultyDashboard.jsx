import { Link } from "react-router-dom";
import {
  Users,
  Briefcase,
  TrendingUp,
  BarChart2,
  ArrowRight,
  CheckCircle2,
  Clock,
  Building2,
  Download,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { auth } from "../../../firebase";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const FacultyDashboard = () => {
  const { userProfile } = useAuth();
  const name = userProfile?.fullName?.split(" ")[0] || "Faculty";
  const [stats, setStats] = useState({
    placedStudents: 0,
    activeListings: 0,
    averageMatch: 0,
    pendingCompanies: 0,
  });

  const [topCompanies, setTopCompanies] = useState([]);
  const [skillGaps, setSkillGaps] = useState([]);
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch(
        "http://localhost:5000/api/users/faculty/dashboard",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to load dashboard");

      setStats(data.stats);
      setTopCompanies(data.topCompanies ?? []);
      setSkillGaps(data.skillGaps ?? []);
      setPendingCompanies(data.pendingCompanies ?? []);
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const approveCompany = async (id) => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch(
        `http://localhost:5000/api/users/company/${id}/approve`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to approve company");

      toast.success("Company approved");
      fetchDashboard();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome, {name} 👋
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Platform overview and placement analytics
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Students Placed",
              value: stats.placedStudents,
              icon: CheckCircle2,
              color: "bg-emerald-600",
              sub: "This semester",
            },
            {
              label: "Active Listings",
              value: stats.activeListings,
              icon: Briefcase,
              color: "bg-purple-600",
              sub: "Across all companies",
            },
            {
              label: "Avg Match Score",
              value: `${stats.averageMatch}%`,
              icon: TrendingUp,
              color: "bg-blue-600",
              sub: "Platform average",
            },
            {
              label: "Pending Approvals",
              value: stats.pendingCompanies,
              icon: Clock,
              color: "bg-amber-500",
              sub: "Companies awaiting",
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
                  <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">
                    {stat.sub}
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

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* ── Common Skill Gaps ── */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Common Skill Gaps
              </h2>
              <BarChart2 className="h-4 w-4 text-gray-400" />
            </div>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              Most missing skills across students
            </p>
            <div className="mt-4 flex flex-col gap-3">
              {skillGaps.map((item, i) => (
                <div key={item.skill}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {item.skill}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">
                      {item.count} students
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-purple-500 to-indigo-500"
                      style={{
                        width: `${(item.count / skillGaps[0].count) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Top Companies ── */}
          <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Top Hiring Companies
              </h2>
              <Link
                to="/faculty/companies"
                className="flex items-center gap-1 text-xs font-medium text-purple-600 hover:underline dark:text-purple-400"
              >
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {topCompanies.map((company, i) => (
                <div
                  key={company.name}
                  className="flex items-center justify-between px-5 py-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-50 text-xs font-bold text-purple-600 dark:bg-purple-950/30 dark:text-purple-400">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {company.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {company.domain}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {company.placements} placed
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Pending Company Approvals ── */}
          <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Pending Approvals
              </h2>
              <Link
                to="/faculty/companies"
                className="flex items-center gap-1 text-xs font-medium text-purple-600 hover:underline dark:text-purple-400"
              >
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {pendingCompanies.map((company) => (
                <div key={company._id} className="px-5 py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
                        <Building2 className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {company.companyName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {company.industry} ·{" "}
                          {new Date(company.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <button
                      onClick={() => approveCompany(company._id)}
                      className="w-full rounded-lg bg-emerald-50 py-1.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              ))}
              {pendingCompanies.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
                  No pending approvals
                </p>
              )}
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
                label: "Student Directory",
                to: "/faculty/students",
                icon: Users,
                color:
                  "bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400",
              },
              {
                label: "Manage Companies",
                to: "/faculty/companies",
                icon: Building2,
                color:
                  "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
              },
              {
                label: "Admin Panel",
                to: "/faculty/admin",
                icon: BarChart2,
                color:
                  "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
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

export default FacultyDashboard;
