import { useState, useEffect, useMemo } from "react";
import { Search, X, Check, Plus, Mail, GraduationCap, RefreshCw } from "lucide-react";
import { auth } from "../../../firebase";
import { useAuth } from "../../../context/AuthContext";
import toast from "react-hot-toast";

const StudentDirectory = () => {
  const { userProfile } = useAuth();
  const myId = userProfile?._id;

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(""); // "studentId:skill" while a request is running

  useEffect(() => {
    fetchStudents();
  }, []);

  const authHeaders = async () => {
    const token = await auth.currentUser.getIdToken();
    return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
  };

  // GET /api/users/students (faculty only)
  const fetchStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:5000/api/users/students", {
        headers: await authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load students");
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot reach the backend. Make sure the server is running on port 5000."
          : err.message,
      );
    } finally {
      setLoading(false);
    }
  };

  const setEndorsements = (studentId, endorsements) =>
    setStudents((prev) =>
      prev.map((s) => (s._id === studentId ? { ...s, endorsements } : s)),
    );

  // POST /api/users/students/:id/endorse
  const endorse = async (student, skill) => {
    setBusy(`${student._id}:${skill}`);
    try {
      const res = await fetch(
        `http://localhost:5000/api/users/students/${student._id}/endorse`,
        {
          method: "POST",
          headers: await authHeaders(),
          body: JSON.stringify({ skill }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to endorse");

      setEndorsements(student._id, data.endorsements);
      toast.success(`Endorsed ${skill}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  // DELETE /api/users/students/:id/endorse/:endorsementId
  const removeEndorsement = async (student, endorsement) => {
    setBusy(`${student._id}:${endorsement.skill}`);
    try {
      const res = await fetch(
        `http://localhost:5000/api/users/students/${student._id}/endorse/${endorsement._id}`,
        { method: "DELETE", headers: await authHeaders() },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to remove endorsement");

      setEndorsements(student._id, data.endorsements);
      toast.success("Endorsement removed");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return students.filter((s) => {
      const haystack = [
        s.fullName,
        s.email,
        s.university,
        s.department,
        s.idNumber,
        ...(s.skills ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [students, search]);

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Student Directory
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Click a skill to endorse it. Click an endorsed skill to remove your endorsement.
            </p>
          </div>
          <button
            onClick={fetchStudents}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, department or skill..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-10 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500 dark:focus:border-purple-500 dark:focus:ring-purple-900/30"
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

        {loading ? (
          <p className="py-16 text-center text-sm text-gray-400">Loading students...</p>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-sm text-red-500">{error}</p>
            <button
              onClick={fetchStudents}
              className="mt-3 text-sm font-semibold text-purple-600 hover:underline dark:text-purple-400"
            >
              Try again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-400">No students found</p>
        ) : (
          <div className="space-y-4">
            {filtered.map((student) => {
              const total = (student.endorsements ?? []).length;

              return (
                <div
                  key={student._id}
                  className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
                >
                  {/* Student info */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple-100 text-base font-bold text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                        {(student.fullName || student.email)?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <h2 className="font-semibold text-gray-900 dark:text-white">
                          {student.fullName || "Unnamed student"}
                        </h2>
                        <div className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {student.email}
                          </span>
                          {(student.department || student.university) && (
                            <span className="flex items-center gap-1">
                              <GraduationCap className="h-3 w-3" />
                              {[student.department, student.university].filter(Boolean).join(" · ")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                      {total} endorsement{total !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {/* Skills */}
                  <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                      Skills
                    </p>

                    {(student.skills ?? []).length === 0 ? (
                      <p className="text-sm text-gray-400 dark:text-gray-500">
                        This student has not added any skills yet.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {student.skills.map((skill) => {
                          const forSkill = (student.endorsements ?? []).filter(
                            (e) => e.skill.toLowerCase() === skill.toLowerCase(),
                          );
                          const mine = forSkill.find((e) => e.facultyId === myId);
                          const key = `${student._id}:${skill}`;

                          return (
                            <button
                              key={skill}
                              disabled={busy === key}
                              onClick={() =>
                                mine ? removeEndorsement(student, mine) : endorse(student, skill)
                              }
                              title={
                                mine
                                  ? "You endorsed this skill. Click to remove."
                                  : "Click to endorse this skill"
                              }
                              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition disabled:cursor-wait disabled:opacity-60 ${
                                mine
                                  ? "border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600"
                                  : "border-purple-200 bg-purple-50 text-purple-700 hover:border-purple-400 dark:border-purple-800 dark:bg-purple-950/30 dark:text-purple-300"
                              }`}
                            >
                              {mine ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                              {skill}
                              {forSkill.length > 0 && (
                                <span
                                  className={`rounded-full px-1.5 text-xs ${
                                    mine ? "bg-white/25" : "bg-emerald-100 text-emerald-700"
                                  }`}
                                >
                                  {forSkill.length}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDirectory;
