import Navbar from './components/navbar/Navbar';
import HomeRecommendations from './components/home/HomeRecommendations';
import { AuthProvider } from './context/AuthContext';
import { mockClient, mockProvider, mockProviderPending } from './data/mockUser';

const demoState = import.meta.env.VITE_NAVBAR_DEMO_STATE || 'logged-out';
const demoUsers = {
  client: mockClient,
  provider: mockProvider,
  pending: mockProviderPending,
};

export default function App() {
  const initialUser = demoUsers[demoState] || null;

  return (
    <AuthProvider initialUser={initialUser}>
      <div className="min-h-screen bg-white">
        <Navbar />
        <main className="pt-0" aria-label="PHYVERR marketplace">
          <HomeRecommendations />
        </main>
      </div>
    </AuthProvider>
  );
}
