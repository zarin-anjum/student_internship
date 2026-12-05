import { useEffect, useState } from "react";
import { auth } from "../../../firebase";
import { Search, User, GraduationCap } from "lucide-react";
import toast from "react-hot-toast";

const StudentDirectory = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    const keyword = search.toLowerCase();

    setFilteredStudents(
      students.filter(
        (student) =>
          student.fullName?.toLowerCase().includes(keyword) ||
          student.email?.toLowerCase().includes(keyword) ||
          student.department?.toLowerCase().includes(keyword) ||
          student.skills?.some((skill) =>
            skill.toLowerCase().includes(keyword),
          ),
      ),
    );
  }, [search, students]);

  const fetchStudents = async () => {
    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch("http://localhost:5000/api/users/students", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      setStudents(data);
      setFilteredStudents(data);
    } catch {
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center dark:text-white">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Student Directory
        </h1>

        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Browse and search all registered students.
        </p>

        {/* Search */}

        <div className="relative mt-8">
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />

          <input
            type="text"
            placeholder="Search by name, email, department or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-12 pr-4 outline-none focus:border-purple-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
        </div>

        {/* Students */}

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredStudents.map((student) => (
            <div
              key={student._id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900">
                  <User className="h-7 w-7 text-purple-600 dark:text-purple-300" />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {student.fullName}
                  </h2>

                  <p className="text-sm text-gray-500">{student.email}</p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <GraduationCap size={18} />

                <span>{student.department || "Not specified"}</span>
              </div>

              <div className="mt-5">
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Skills
                </h3>

                <div className="mt-2 flex flex-wrap gap-2">
                  {student.skills?.length ? (
                    student.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-purple-100 px-3 py-1 text-sm text-purple-700 dark:bg-purple-900 dark:text-purple-300"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-400">
                      No skills added
                    </span>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>

        {!filteredStudents.length && (
          <div className="mt-10 rounded-xl border bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
            No students found.
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDirectory;
