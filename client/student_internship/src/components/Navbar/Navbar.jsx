import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { GraduationCap, Sun, Moon, Menu, X } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const Navbar = () => {
  const { currentUser, userProfile } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const role = userProfile?.role;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-purple-100 bg-white/80 backdrop-blur-md dark:border-purple-900/30 dark:bg-gray-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Skill
            <span className="text-purple-600 dark:text-purple-400">Bridge</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-0.5 md:flex">
          {!role && (
            <>
              <NavLink to="/" currentPath={location.pathname}>
                Home
              </NavLink>
              <NavLink to="/listings" currentPath={location.pathname}>
                Browse Listings
              </NavLink>
            </>
          )}
          {role === "student" && (
            <>
              <NavLink to="/student/dashboard" currentPath={location.pathname}>
                Dashboard
              </NavLink>
              <NavLink to="/listings" currentPath={location.pathname}>
                Browse Listings
              </NavLink>
              <NavLink
                to="/student/applications"
                currentPath={location.pathname}
              >
                My Applications
              </NavLink>
              <NavLink to="/student/skill-gap" currentPath={location.pathname}>
                Skill Gap
              </NavLink>
              <NavLink to="/student/profile" currentPath={location.pathname}>
                My Profile
              </NavLink>
            </>
          )}
          {role === "company" && (
            <>
              <NavLink to="/company/dashboard" currentPath={location.pathname}>
                Dashboard
              </NavLink>
              <NavLink to="/company/my-listings" currentPath={location.pathname}>
                My Listings
              </NavLink>
              <NavLink to="/company/applicants" currentPath={location.pathname}>
                Applicants
              </NavLink>
              <NavLink
                to="/company/post-listing"
                currentPath={location.pathname}
              >
                Post Listing
              </NavLink>
            </>
          )}
          {role === "faculty" && (
            <>
              <NavLink to="/faculty/dashboard" currentPath={location.pathname}>
                Dashboard
              </NavLink>
              <NavLink to="/faculty/students" currentPath={location.pathname}>
                Student Directory
              </NavLink>
              <NavLink to="/faculty/companies" currentPath={location.pathname}>
                Manage Companies
              </NavLink>
              <NavLink to="/faculty/admin" currentPath={location.pathname}>
                Admin Panel
              </NavLink>
            </>
          )}
        </div>

        {/* Right side */}
        <div className="hidden items-center gap-1 md:flex">
          <button
            onClick={toggleTheme}
            className="rounded-full p-1.5 text-gray-500 hover:bg-purple-50 hover:text-purple-600 dark:text-gray-400 dark:hover:bg-purple-900/20 dark:hover:text-purple-400"
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {!currentUser ? (
            <>
              <NavLink to="/login" currentPath={location.pathname}>
                Login
              </NavLink>
              <Link
                to="/register"
                className={`rounded-lg px-3 py-1.5 text-sm font-medium text-white transition-colors ${
                  location.pathname === "/register"
                    ? "bg-purple-800 dark:bg-purple-700"
                    : "bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600"
                }`}
              >
                Register
              </Link>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Logout
            </button>
          )}
        </div>

        {/* Mobile: theme + hamburger */}
        <div className="flex items-center gap-1 md:hidden">
          <button
            onClick={toggleTheme}
            className="rounded-full p-1.5 text-gray-500 hover:bg-purple-50 dark:text-gray-400 dark:hover:bg-purple-900/20"
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-full p-1.5 text-gray-500 hover:bg-purple-50 dark:text-gray-400 dark:hover:bg-purple-900/20"
          >
            {menuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t border-purple-100 bg-white px-4 pb-3 dark:border-purple-900/30 dark:bg-gray-950 md:hidden">
          <div className="flex flex-col gap-0.5 pt-2">
            {!role && (
              <>
                <MobileNavLink
                  to="/"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Home
                </MobileNavLink>
                <MobileNavLink
                  to="/listings"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Browse Listings
                </MobileNavLink>
              </>
            )}
            {role === "student" && (
              <>
                <MobileNavLink
                  to="/listings"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Browse Listings
                </MobileNavLink>
                <MobileNavLink
                  to="/student/applications"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  My Applications
                </MobileNavLink>
                <MobileNavLink
                  to="/student/skill-gap"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Skill Gap
                </MobileNavLink>
                <MobileNavLink
                  to="/student/profile"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  My Profile
                </MobileNavLink>
              </>
            )}
            {role === "company" && (
              <>
                <MobileNavLink
                  to="/company/dashboard"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </MobileNavLink>
                <MobileNavLink
                  to="/company/applicants"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Applicants
                </MobileNavLink>
                <MobileNavLink
                  to="/company/post-listing"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Post Listing
                </MobileNavLink>
              </>
            )}
            {role === "faculty" && (
              <>
                <MobileNavLink
                  to="/faculty/dashboard"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </MobileNavLink>
                <MobileNavLink
                  to="/faculty/students"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Student Directory
                </MobileNavLink>
                <MobileNavLink
                  to="/faculty/companies"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Manage Companies
                </MobileNavLink>
                <MobileNavLink
                  to="/faculty/admin"
                  currentPath={location.pathname}
                  onClick={() => setMenuOpen(false)}
                >
                  Admin Panel
                </MobileNavLink>
              </>
            )}

            <div className="mt-2 flex flex-col gap-0.5 border-t border-gray-100 pt-2 dark:border-gray-800">
              {!currentUser ? (
                <>
                  <MobileNavLink
                    to="/login"
                    currentPath={location.pathname}
                    onClick={() => setMenuOpen(false)}
                  >
                    Login
                  </MobileNavLink>
                  <MobileNavLink
                    to="/register"
                    currentPath={location.pathname}
                    onClick={() => setMenuOpen(false)}
                  >
                    Register
                  </MobileNavLink>
                </>
              ) : (
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="rounded-lg px-3 py-1.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

const NavLink = ({ to, children, currentPath }) => {
  const isActive = currentPath === to;
  return (
    <Link
      to={to}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors
        ${
          isActive
            ? "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400"
            : "text-gray-600 hover:bg-purple-50 hover:text-purple-600 dark:text-gray-400 dark:hover:bg-purple-900/20 dark:hover:text-purple-400"
        }`}
    >
      {children}
    </Link>
  );
};

const MobileNavLink = ({ to, children, onClick, currentPath }) => {
  const isActive = currentPath === to;
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors
        ${
          isActive
            ? "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400"
            : "text-gray-700 hover:bg-purple-50 hover:text-purple-600 dark:text-gray-300 dark:hover:bg-purple-900/20 dark:hover:text-purple-400"
        }`}
    >
      {children}
    </Link>
  );
};

export default Navbar;