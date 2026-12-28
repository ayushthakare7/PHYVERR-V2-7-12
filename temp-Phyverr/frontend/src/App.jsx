import Navbar from './components/navbar/Navbar';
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
        <main className="min-h-[calc(100vh-76px)]" aria-label="PHYVERR marketplace" />
      </div>
    </AuthProvider>
  );
}