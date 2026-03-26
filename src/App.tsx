import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Draws from "./pages/Draws";
import Charities from "./pages/Charities";
import CharityDetails from "./pages/CharityDetails";
import NotFound from "./pages/not-found";

const queryClient = new QueryClient();

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  );
}

function NoNavLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function Router() {
  return (
    <Routes>
      {/* ── Public routes ── */}
      <Route path="/" element={<AppLayout><Home /></AppLayout>} />
      <Route path="/charities" element={<AppLayout><Charities /></AppLayout>} />
      <Route path="/charities/:id" element={<AppLayout><CharityDetails /></AppLayout>} />
      <Route path="/draws" element={<AppLayout><Draws /></AppLayout>} />

      {/* ── Auth routes (no navbar) ── */}
      <Route path="/login" element={<NoNavLayout><Login /></NoNavLayout>} />
      <Route path="/signup" element={<NoNavLayout><Signup /></NoNavLayout>} />

      {/* ── Protected: logged-in users only ── */}
      <Route
        path="/dashboard"
        element={
          <AppLayout>
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          </AppLayout>
        }
      />

      {/* ── Protected: admin only ── */}
      <Route
        path="/admin"
        element={
          <AppLayout>
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          </AppLayout>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AuthProvider>
          <Router />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
