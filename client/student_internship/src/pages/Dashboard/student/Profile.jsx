import { useState, useEffect } from "react";
import {
  User,
  Mail,
  GraduationCap,
  BookOpen,
  IdCard,
  Plus,
  X,
  BadgeCheck,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { auth } from "../../../firebase";
import toast from "react-hot-toast";

const Profile = () => {
  const { userProfile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    university: "",
    department: "",
    idNumber: "",
    skills: [],
  });

  // Load existing profile data
  useEffect(() => {
    if (userProfile) {
      setForm({
        fullName: userProfile.fullName || "",
        university: userProfile.university || "",
        department: userProfile.department || "",
        idNumber: userProfile.idNumber || "",
        skills: userProfile.skills || [],
      });
    }
  }, [userProfile]);

  useEffect(() => {
    refreshProfile();
  }, []);

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const addSkill = () => {
    const skills = skillInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s);
    const newSkills = skills.filter((s) => !form.skills.includes(s));
    if (newSkills.length > 0) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, ...newSkills] }));
      setSkillInput("");
    }
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch("http://localhost:5000/api/users/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      await refreshProfile();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Profile completion
  const fields = [
    form.fullName,
    form.university,
    form.department,
    form.idNumber,
    form.skills.length > 0,
  ];
  const completed = fields.filter(Boolean).length;
  const completionPercent = Math.round((completed / fields.length) * 100);

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Keep your profile updated to improve your skill gap scores
          </p>
        </div>

        {/* Profile Completion Bar */}
        <div className="mb-6 rounded-xl border border-purple-100 bg-purple-50 p-4 dark:border-purple-900/30 dark:bg-purple-950/20">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-purple-700 dark:text-purple-300">
              Profile Completion
            </span>
            <span className="font-bold text-purple-600 dark:text-purple-400">
              {completionPercent}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-purple-100 dark:bg-purple-900/50">
            <div
              className="h-full rounded-full bg-linear-to-r from-purple-500 to-indigo-500 transition-all duration-500"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          {completionPercent < 100 && (
            <p className="mt-2 text-xs text-purple-600 dark:text-purple-400">
              Complete your profile to get better skill gap results
            </p>
          )}
        </div>

        <div className="flex flex-col gap-5">
          {/* Personal Info */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-4 font-semibold text-gray-900 dark:text-white">
              Personal Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name" icon={User}>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={set("fullName")}
                  placeholder="Your full name"
                  className={inputClass}
                />
              </Field>
              <Field label="Student ID" icon={IdCard}>
                <input
                  type="text"
                  value={form.idNumber}
                  onChange={set("idNumber")}
                  placeholder="e.g. 2021-CSE-001"
                  className={inputClass}
                />
              </Field>
              <Field label="University" icon={GraduationCap}>
                <input
                  type="text"
                  value={form.university}
                  onChange={set("university")}
                  placeholder="University name"
                  className={inputClass}
                />
              </Field>
              <Field label="Department" icon={BookOpen}>
                <input
                  type="text"
                  value={form.department}
                  onChange={set("department")}
                  placeholder="e.g. CSE"
                  className={inputClass}
                />
              </Field>
            </div>

            {/* Email - read only */}
            <div className="mt-4">
              <Field label="Email (cannot be changed)" icon={Mail}>
                <input
                  type="email"
                  value={userProfile?.email || ""}
                  disabled
                  className={`${inputClass} cursor-not-allowed opacity-60`}
                />
              </Field>
            </div>
          </div>

          {/* Skills */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-1 font-semibold text-gray-900 dark:text-white">
              My Skills
            </h2>
            <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
              These are used to calculate your match score on job listings
            </p>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Plus className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. React, Python, SQL..."
                  className={inputClass}
                />
              </div>
              <button
                onClick={addSkill}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600"
              >
                Add
              </button>
            </div>

            {form.skills.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {form.skills.map((skill) => (
                  <span
                    key={skill}
                    className="flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1.5 text-sm font-medium text-purple-600 dark:bg-purple-950/30 dark:text-purple-400"
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(skill)}
                      className="hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-400 dark:text-gray-500">
                No skills added yet. Add your skills to get accurate gap
                analysis.
              </p>
            )}
          </div>

          {/* Endorsements */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-1 font-semibold text-gray-900 dark:text-white">
              Faculty Endorsements
            </h2>
            <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
              Skills endorsed by faculty appear here
            </p>
            {userProfile?.endorsements?.length > 0 ? (
              <div className="flex flex-col gap-3">
                {userProfile.endorsements.map((e, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 dark:border-emerald-900/30 dark:bg-emerald-950/20"
                  >
                    <BadgeCheck className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {e.skill}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Endorsed by {e.facultyName}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 dark:text-gray-500">
                No endorsements yet. Faculty can endorse your skills from the
                Student Directory.
              </p>
            )}
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={loading}
            className="w-full rounded-lg bg-purple-600 py-3 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60 dark:bg-purple-500 dark:hover:bg-purple-600"
          >
            {loading ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>
    </div>
  );
};

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-purple-500 dark:focus:ring-purple-900/30";

const Field = ({ label, icon: Icon, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}
    </label>
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      {children}
    </div>
  </div>
);

export default Profile;
