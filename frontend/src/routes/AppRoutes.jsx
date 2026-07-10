import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Loader from '../components/Loader'
import PrivateRoutes from './PrivateRoutes'

const Home = lazy(() => import('../pages/Home'))
const Login = lazy(() => import('../pages/Login'))
const Signup = lazy(() => import('../pages/Signup'))
const ForgotPassword = lazy(() => import('../pages/ForgotPassword'))
const NotFound = lazy(() => import('../pages/NotFound'))

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader full />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        {PrivateRoutes}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
