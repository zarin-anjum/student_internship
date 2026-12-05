import { useEffect, useState } from "react";
import { auth } from "../../../firebase";
import toast from "react-hot-toast";
import {
  Building2,
  Globe,
  User,
  Mail,
  CheckCircle,
  XCircle,
} from "lucide-react";

const ManageCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch("http://localhost:5000/api/users/companies", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setCompanies(data);
    } catch (err) {
      toast.error(err.message || "Failed to load companies");
    } finally {
      setLoading(false);
    }
  };

  const updateCompany = async (id, action) => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch(
        `http://localhost:5000/api/users/company/${id}/${action}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      toast.success(
        action === "approve" ? "Company approved" : "Company marked unverified",
      );

      fetchCompanies();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center dark:text-white">
        Loading companies...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Manage Companies
        </h1>

        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Approve or reject company registrations.
        </p>

        <div className="mt-8 space-y-5">
          {companies.length === 0 && (
            <div className="rounded-xl border bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
              No companies registered.
            </div>
          )}

          {companies.map((company) => (
            <div
              key={company._id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Building2 className="text-purple-600" />

                    <div>
                      <h2 className="font-semibold text-gray-900 dark:text-white">
                        {company.companyName}
                      </h2>

                      <p className="text-sm text-gray-500">
                        {company.industry}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <Mail size={16} />
                    {company.email}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <User size={16} />
                    {company.contactPerson}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <Globe size={16} />
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-purple-600 hover:underline"
                    >
                      {company.website}
                    </a>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-sm font-medium
                    ${
                      company.isVerified
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                    }`}
                >
                  {company.isVerified ? "Verified" : "Pending"}
                </span>
              </div>

              <div className="mt-6 flex gap-3">
                {!company.isVerified ? (
                  <>
                    <button
                      onClick={() => updateCompany(company._id, "approve")}
                      className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 font-medium text-white transition hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600"
                    >
                      <CheckCircle size={18} />
                      Approve
                    </button>

                    <button
                      onClick={() => updateCompany(company._id, "reject")}
                      className="flex items-center gap-2 rounded-lg border border-red-500 px-4 py-2 font-medium text-red-600 transition hover:bg-red-50 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      <XCircle size={18} />
                      Reject
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => updateCompany(company._id, "reject")}
                    className="flex items-center gap-2 rounded-lg border border-red-500 px-4 py-2 font-medium text-red-600 transition hover:bg-red-50 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <XCircle size={18} />
                    Revoke Verification
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManageCompanies;