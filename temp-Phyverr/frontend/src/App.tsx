import { Navigate, Route, Routes } from "react-router-dom";
import ExplorePage from "./pages/ExplorePage";
import AuthPage from "./pages/AuthPage";
import ProviderOnboardingPage from "./pages/ProviderOnboardingPage";
import { AuthProvider } from "./context/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<ExplorePage />} />
        <Route path="/sign-in" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/verify-email" element={<AuthPage />} />
        <Route path="/verify-phone" element={<AuthPage />} />
        <Route path="/provider/onboarding" element={<ProviderOnboardingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
