import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import LandingPage from './pages/LandingPage'
import ProductDetail from './pages/ProductDetail'
import CraftsmanDashboard from './pages/CraftsmanDashboard'
import CreatePost from './pages/CreatePost'
import Navbar from './components/Navbar'
import './styles/global.css'
import Login from './pages/Login'
import SignUp from './pages/SignUp'

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="app">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/dashboard" element={<CraftsmanDashboard />} />
              <Route path="/create-post" element={<CreatePost />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
            </Routes>
          </main>
        </div>
      </Router>
    </QueryClientProvider>
  )
}

export default App
