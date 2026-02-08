import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import RemedyDetailPage from './pages/RemedyDetailPage';
import SearchResultsPage from './pages/SearchResultsPage';
import InteractionCheckerPage from './pages/InteractionCheckerPage';
import ConditionDetailPage from './pages/ConditionDetailPage';
import CompoundDetailPage from './pages/CompoundDetailPage';
import AdminDashboard from './pages/AdminDashboard';
// New Health Feature Pages
import SymptomCheckerPage from './pages/SymptomCheckerPage';
import HealthDashboardPage from './pages/HealthDashboardPage';
import ProtocolGeneratorPage from './pages/ProtocolGeneratorPage';
import EncyclopediaPage from './pages/EncyclopediaPage';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Header />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/remedy/:id" element={<RemedyDetailPage />} />
            <Route path="/condition/:id" element={<ConditionDetailPage />} />
            <Route path="/compound/:id" element={<CompoundDetailPage />} />
            <Route path="/interactions" element={<InteractionCheckerPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            {/* New Health Feature Routes */}
            <Route path="/symptom-checker" element={<SymptomCheckerPage />} />
            <Route path="/dashboard" element={<HealthDashboardPage />} />
            <Route path="/protocols" element={<ProtocolGeneratorPage />} />
            <Route path="/protocols/:conditionId" element={<ProtocolGeneratorPage />} />
            <Route path="/encyclopedia" element={<EncyclopediaPage />} />
            <Route path="/encyclopedia/:conditionId" element={<EncyclopediaPage />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;

