import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { auth } from "../../../firebase";
import { useAuth } from "../../../context/AuthContext";
import toast from "react-hot-toast";

const MyListings = () => {
  const { userProfile } = useAuth();
  const verified = userProfile?.isVerified;
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch("http://localhost:5000/api/jobs/company", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to load listings");

      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message);
      setJobs([]);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;

    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch(`http://localhost:5000/api/jobs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to delete listing");

      setJobs((prev) => prev.filter((j) => j._id !== id));
      toast.success("Listing deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-bold dark:text-white">My Listings</h1>

        <p className="mt-2 text-gray-500 dark:text-gray-400">
          View and manage all your job listings.
        </p>

        {userProfile && !userProfile.isVerified && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-900/30 dark:bg-amber-950/30 dark:text-amber-400">
            Your company is not verified. Your listings are hidden from students, and you cannot edit or delete them.
          </div>
        )}

        <div className="mt-8 space-y-5">
          {jobs.length === 0 && (
            <div className="rounded-xl border bg-white p-8 text-center text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
              No listings yet.
            </div>
          )}

          {jobs.map((job) => (
            <div
              key={job._id}
              className="rounded-xl border bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold dark:text-white">
                    {job.title}
                  </h2>

                  <p className="text-gray-500">{job.domain}</p>

                  <p className="mt-2 text-sm text-gray-500">
                    Deadline: {new Date(job.deadline).toLocaleDateString()}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-sm ${
                    job.isOpen
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  {job.isOpen ? "Open" : "Closed"}
                </span>
              </div>

              <div className="mt-6 flex gap-3">
                <Link
                  to={`/company/applicants?job=${job._id}`}
                  className="flex items-center gap-2 rounded-lg bg-purple-100 px-4 py-2 text-purple-700 hover:bg-purple-200"
                >
                  <Eye size={18} />
                  Applicants
                </Link>

                <Link
                  to={`/company/listings/${job._id}/edit`}
                  aria-disabled={!verified}
                  className={`flex items-center gap-2 rounded-lg bg-blue-100 px-4 py-2 text-blue-700 hover:bg-blue-200 ${
                    !verified ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  <Pencil size={18} />
                  Edit
                </Link>

                <button
                  onClick={() => handleDelete(job._id)}
                  disabled={!verified}
                  className="flex items-center gap-2 rounded-lg bg-red-100 px-4 py-2 text-red-700 hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={18} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyListings;
