import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/context'
import AuthProvider from './auth/AuthProvider'
import Layout from './layouts/Layout'
import CarePage from './pages/CarePage'
import ChatPage from './pages/ChatPage'
import Dashboard from './pages/dashboard'
import InsightsPage from './pages/insights'
import LoginPage from './pages/LoginPage'
import MealsPage from './pages/meals'
import PainPage from './pages/PainPage'
import PcosPage from './pages/PcosPage'
import PeriodsPage from './pages/PeriodsPage'

function Pages() {
  const { user, isChecking } = useAuth()

  if (isChecking) return <p role="status" className="p-8 text-center text-white">Loading MenoBot...</p>
  if (!user) return <LoginPage />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/periods" element={<PeriodsPage />} />
        <Route path="/pain" element={<PainPage />} />
        <Route path="/care" element={<CarePage />} />
        <Route path="/meals" element={<MealsPage />} />
        <Route path="/pcos" element={<PcosPage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/chat" element={<ChatPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Pages />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
