import { Navigate, Route, Routes } from "react-router-dom";
import ExplorePage from "./pages/ExplorePage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ExplorePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
