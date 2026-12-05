import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Briefcase, MapPin, Calendar, Tag, Plus, X } from "lucide-react";
import { auth } from "../../../firebase";
import toast from "react-hot-toast";

const DOMAINS = [
  "Web Dev",
  "Data",
  "Backend",
  "Design",
  "Mobile",
  "Security",
  "DevOps",
  "Other",
];

const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [skillInput, setSkillInput] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    domain: "",
    location: "",
    requiredSkills: [],
    deadline: "",
    isOpen: true,
  });

  useEffect(() => {
    const loadListing = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/jobs/${id}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Failed to load listing");

        setForm({
          title: data.title || "",
          description: data.description || "",
          domain: data.domain || "",
          location: data.location || "",
          requiredSkills: data.requiredSkills || [],
          deadline: data.deadline ? data.deadline.split("T")[0] : "",
          isOpen: data.isOpen ?? true,
        });
      } catch (err) {
        toast.error(err.message);
        navigate("/company/my-listings");
      } finally {
        setFetching(false);
      }
    };

    loadListing();
  }, [id]);

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const addSkill = () => {
    const skills = skillInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s);
    const newSkills = skills.filter((s) => !form.requiredSkills.includes(s));
    if (newSkills.length > 0) {
      setForm((prev) => ({
        ...prev,
        requiredSkills: [...prev.requiredSkills, ...newSkills],
      }));
      setSkillInput("");
    }
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter((s) => s !== skill),
    }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  const handleSubmit = async () => {
    if (
      !form.title ||
      !form.description ||
      !form.domain ||
      !form.location ||
      !form.deadline
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (form.requiredSkills.length === 0) {
      toast.error("Add at least one required skill.");
      return;
    }

    setLoading(true);

    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch(`http://localhost:5000/api/jobs/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to update listing");

      toast.success("Listing updated successfully!");
      navigate("/company/my-listings");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this listing?"))
      return;

    try {
      const token = await auth.currentUser.getIdToken();

      const res = await fetch(`http://localhost:5000/api/jobs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to delete listing");

      toast.success("Listing deleted");
      navigate("/company/my-listings");
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (fetching)
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <p className="text-gray-400">Loading listing...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Edit Listing
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Update your internship listing details
            </p>
          </div>
          <button
            onClick={handleDelete}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-950/20"
          >
            Delete Listing
          </button>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col gap-5">
            {/* Title */}
            <Field label="Job Title *" icon={Briefcase}>
              <input
                type="text"
                placeholder="e.g. Frontend Developer Intern"
                value={form.title}
                onChange={set("title")}
                className={inputClass}
              />
            </Field>

            {/* Domain */}
            <Field label="Domain *" icon={Tag}>
              <select
                value={form.domain}
                onChange={set("domain")}
                className={inputClass}
              >
                <option value="">Select a domain</option>
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </Field>

            {/* Location */}
            <Field label="Location *" icon={MapPin}>
              <input
                type="text"
                placeholder="e.g. Dhaka, BD or Remote"
                value={form.location}
                onChange={set("location")}
                className={inputClass}
              />
            </Field>

            {/* Deadline */}
            <Field label="Application Deadline *" icon={Calendar}>
              <input
                type="date"
                value={form.deadline}
                onChange={set("deadline")}
                className={inputClass}
              />
            </Field>

            {/* Status toggle */}
            <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Listing Status
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {form.isOpen
                    ? "Currently accepting applications"
                    : "Closed — no new applications"}
                </p>
              </div>
              <button
                onClick={() =>
                  setForm((prev) => ({ ...prev, isOpen: !prev.isOpen }))
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  form.isOpen ? "bg-purple-600" : "bg-gray-200 dark:bg-gray-700"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    form.isOpen ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Job Description *
              </label>
              <textarea
                rows={4}
                placeholder="Describe the role, responsibilities..."
                value={form.description}
                onChange={set("description")}
                className={`${inputClass} resize-none pl-4`}
              />
            </div>

            {/* Required Skills */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Required Skills *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. React, Python"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className={`${inputClass} flex-1`}
                />
                <button
                  onClick={addSkill}
                  className="flex items-center gap-1 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
              {form.requiredSkills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {form.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-sm font-medium text-purple-600 dark:bg-purple-950/30 dark:text-purple-400"
                    >
                      {skill}
                      <button onClick={() => removeSkill(skill)}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => navigate("/company/dashboard")}
              className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60 dark:bg-purple-500 dark:hover:bg-purple-600"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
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

export default EditListing;
