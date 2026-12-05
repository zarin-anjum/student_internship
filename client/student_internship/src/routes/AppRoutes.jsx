import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

import Home from "../pages/Home/Home";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import Listings from "../pages/Listings/Listings";
import ListingDetail from "../pages/ListingDetail/ListingDetail";

import StudentDashboard from "../pages/Dashboard/student/StudentDashboard";
import Profile from "../pages/Dashboard/student/Profile";
import Applications from "../pages/Dashboard/student/Applications";
import SkillGapReport from "../pages/Dashboard/student/SkillGapReport";

import CompanyDashboard from "../pages/Dashboard/company/CompanyDashboard";
import PostListing from "../pages/Dashboard/company/PostListing";
import MyListings from "../pages/Dashboard/company/MyListings";
import ApplicantManager from "../pages/Dashboard/company/ApplicantManager";
import EditListing from "../pages/Dashboard/company/EditListing";

import FacultyDashboard from "../pages/Dashboard/faculty/FacultyDashboard";
import StudentDirectory from "../pages/Dashboard/faculty/StudentDirectory";
import ManageCompanies from "../pages/Dashboard/faculty/ManageCompanies";
import AdminPanel from "../pages/Dashboard/faculty/AdminPanel";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/listings" element={<Listings />} />
      <Route path="/listings/:id" element={<ListingDetail />} />

      {/* Student */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/applications"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <Applications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/skill-gap"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <SkillGapReport />
          </ProtectedRoute>
        }
      />

      {/* Company */}
      <Route
        path="/company/dashboard"
        element={
          <ProtectedRoute allowedRoles={["company"]}>
            <CompanyDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/company/post-listing"
        element={
          <ProtectedRoute allowedRoles={["company"]}>
            <PostListing />
          </ProtectedRoute>
        }
      />
      <Route
        path="/company/listings/:id/edit"
        element={
          <ProtectedRoute allowedRoles={["company"]}>
            <EditListing />
          </ProtectedRoute>
        }
      />
      <Route
        path="/company/my-listings"
        element={
          <ProtectedRoute allowedRoles={["company"]}>
            <MyListings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/company/applicants"
        element={
          <ProtectedRoute allowedRoles={["company"]}>
            <ApplicantManager />
          </ProtectedRoute>
        }
      />

      {/* Faculty */}
      <Route
        path="/faculty/dashboard"
        element={
          <ProtectedRoute allowedRoles={["faculty"]}>
            <FacultyDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/students"
        element={
          <ProtectedRoute allowedRoles={["faculty"]}>
            <StudentDirectory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/companies"
        element={
          <ProtectedRoute allowedRoles={["faculty"]}>
            <ManageCompanies />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/admin"
        element={
          <ProtectedRoute allowedRoles={["faculty"]}>
            <AdminPanel />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default AppRoutes;