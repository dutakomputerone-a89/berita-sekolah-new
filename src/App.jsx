import { BrowserRouter, Link, Outlet, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Navbar from './components/common/Navbar'
import ProtectedRoute from './components/common/ProtectedRoute'
import Home from './pages/public/Home'
import NewsDetail from './pages/public/NewsDetail'
import CategoryPage from './pages/public/CategoryPage'
import SearchPage from './pages/public/SearchPage'
import AboutPage from './pages/public/AboutPage'
import Login from './pages/admin/Login'
import AdminShell from './components/admin/AdminShell'
import Dashboard from './pages/admin/Dashboard'
import ManagePosts from './pages/admin/ManagePosts'
import PostEditor from './pages/admin/PostEditor'
import ManageCategories from './pages/admin/ManageCategories'

function PublicLayout() {
  return (
    <>
      <Navbar />
      <main><Outlet /></main>
    </>
  )
}

function NotFound() {
  return (
    <div className="page-frame inner-hero min-h-[70vh]">
      <h1>Halaman tidak ditemukan</h1>
      <p className="text-muted mb-8">Alamat yang Anda buka tidak tersedia.</p>
      <Link className="btn" to="/">Kembali ke beranda</Link>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="berita/:slug" element={<NewsDetail />} />
            <Route path="kategori/:slug" element={<CategoryPage />} />
            <Route path="cari" element={<SearchPage />} />
            <Route path="tentang" element={<AboutPage />} />
          </Route>

          <Route path="admin/login" element={<Login />} />
          <Route
            path="admin"
            element={<ProtectedRoute><AdminShell /></ProtectedRoute>}
          >
            <Route index element={<Dashboard />} />
            <Route path="berita" element={<ManagePosts />} />
            <Route path="berita/baru" element={<PostEditor />} />
            <Route path="berita/:id" element={<PostEditor />} />
            <Route
              path="kategori"
              element={<ProtectedRoute adminOnly><ManageCategories /></ProtectedRoute>}
            />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
