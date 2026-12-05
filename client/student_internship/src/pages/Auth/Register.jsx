import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Building2,
  BookOpen,
  IdCard,
} from "lucide-react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase";
import { useAuth } from '../../context/AuthContext'

const ROLES = [
  { value: "student", label: "Student", icon: GraduationCap },
  { value: "company", label: "Company", icon: Building2 },
  { value: "faculty", label: "Faculty / Admin", icon: BookOpen },
];

const Register = () => {
  const [role, setRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { refreshProfile } = useAuth()

  const [form, setForm] = useState({
    email: "",
    password: "",
    fullName: "",
    university: "",
    department: "",
    idNumber: "",
    companyName: "",
    industry: "",
    website: "",
    contactPerson: "",
  });

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const redirectByRole = async (firebaseUser) => {
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch("http://localhost:5000/api/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const profile = await res.json();
        if (profile.role === "student") navigate("/student/dashboard");
        else if (profile.role === "company") navigate("/company/dashboard");
        else if (profile.role === "faculty") navigate("/faculty/dashboard");
        else navigate("/");
      } else {
        navigate("/");
      }
    } catch {
      navigate("/");
    }
  };

  const handleRegister = async () => {
    setError("");
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password,
      );

      const token = await userCredential.user.getIdToken();

      await fetch("http://localhost:5000/api/users/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          role,
          email: form.email,
          fullName: form.fullName,
          university: form.university,
          department: form.department,
          idNumber: form.idNumber,
          companyName: form.companyName,
          industry: form.industry,
          website: form.website,
          contactPerson: form.contactPerson,
        }),
      });

      await refreshProfile()
      navigate('/')
    } catch (err) {
      if (err.code === "auth/email-already-in-use")
        setError("This email is already registered.");
      else if (err.code === "auth/weak-password")
        setError("Password must be at least 6 characters.");
      else setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-57px)] bg-white dark:bg-gray-950">
      {/* ── Left branding panel ── */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-between bg-linear-to-br from-purple-500 to-indigo-400 px-12 py-14">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-white">SkillBridge</span>
        </Link>

        <div>
          <h2 className="text-3xl font-bold leading-snug text-white">
            Start your internship journey today.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-purple-200">
            Discover opportunities, understand your skill gaps, and apply with
            confidence — all in one place.
          </p>
          <ul className="mt-6 flex flex-col gap-3">
            {[
              "Skill gap analysis before every application",
              "Verified companies, no spam listings",
              "Faculty-endorsed skill profiles",
              "Real-time application tracking",
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-sm text-purple-100"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs text-white">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-purple-200">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-white hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex flex-1 flex-col justify-center overflow-y-auto px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile logo */}
          <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-600">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white">
              Skill
              <span className="text-purple-600 dark:text-purple-400">
                Bridge
              </span>
            </span>
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Choose your role to get started
          </p>

          {/* Role selector */}
          <div className="mt-5 flex gap-2">
            {ROLES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setRole(value)}
                className={`flex flex-1 flex-col items-center gap-1.5 rounded-xl border py-3 text-center text-xs font-medium transition-all ${
                  role === value
                    ? "border-purple-500 bg-purple-50 text-purple-600 dark:border-purple-500 dark:bg-purple-950/40 dark:text-purple-400"
                    : "border-gray-200 text-gray-500 hover:border-purple-200 dark:border-gray-700 dark:text-gray-400 dark:hover:border-purple-800"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${role === value ? "text-purple-600 dark:text-purple-400" : "text-gray-400"}`}
                />
                {label}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Fields */}
          <div className="mt-5 flex flex-col gap-3">
            {(role === "student" || role === "faculty") && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label="Full name"
                    icon={User}
                    type="text"
                    placeholder="Your full name"
                    value={form.fullName}
                    onChange={set("fullName")}
                  />
                  <Field
                    label={role === "student" ? "Student ID" : "Faculty ID"}
                    icon={IdCard}
                    type="text"
                    placeholder="e.g. 2021-001"
                    value={form.idNumber}
                    onChange={set("idNumber")}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label="University"
                    icon={GraduationCap}
                    type="text"
                    placeholder="University name"
                    value={form.university}
                    onChange={set("university")}
                  />
                  <Field
                    label="Department"
                    icon={BookOpen}
                    type="text"
                    placeholder="e.g. CSE"
                    value={form.department}
                    onChange={set("department")}
                  />
                </div>
              </>
            )}

            {role === "company" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label="Company name"
                    icon={Building2}
                    type="text"
                    placeholder="Company name"
                    value={form.companyName}
                    onChange={set("companyName")}
                  />
                  <Field
                    label="Industry"
                    icon={BookOpen}
                    type="text"
                    placeholder="e.g. Software"
                    value={form.industry}
                    onChange={set("industry")}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label="Website"
                    icon={User}
                    type="url"
                    placeholder="https://company.com"
                    value={form.website}
                    onChange={set("website")}
                  />
                  <Field
                    label="Contact person"
                    icon={User}
                    type="text"
                    placeholder="HR manager"
                    value={form.contactPerson}
                    onChange={set("contactPerson")}
                  />
                </div>
              </>
            )}

            <Field
              label="Email"
              icon={Mail}
              type="email"
              placeholder="you@university.edu"
              value={form.email}
              onChange={set("email")}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={set("password")}
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-10 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500 dark:focus:border-purple-500 dark:focus:ring-purple-900/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              onClick={handleRegister}
              disabled={loading}
              className="mt-1 w-full rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:opacity-60 dark:bg-purple-500 dark:hover:bg-purple-600"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </div>

          <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400 lg:hidden">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-purple-600 hover:underline dark:text-purple-400"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, icon: Icon, type, placeholder, value, onChange }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}
    </label>
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500 dark:focus:border-purple-500 dark:focus:ring-purple-900/30"
      />
    </div>
  </div>
);

export default Register;
