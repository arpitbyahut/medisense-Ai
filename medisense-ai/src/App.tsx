import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Signup from './pages/Signup'
import SymptomChecker from './pages/SymptomChecker'
import ReportAnalyzer from './pages/ReportAnalyzer'
import Chatbot from './pages/Chatbot'
import Footer from './components/Footer'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token')
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

function App() {
  return (
    <Router>
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="w-full flex-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />

          <Route
            path="/symptom-checker"
            element={
              
                <SymptomChecker />
             
            }
          />

          <Route
            path="/report-analyzer"
            element={
              
                <ReportAnalyzer />
              
            }
          />

          <Route
            path="/chatbot"
            element={
              
                <Chatbot />
              
            }
          />

          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  </Router>
  )
}

export default App