import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useLS } from './data'
import AppLayout from './components/AppLayout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegistrationPage from './pages/RegistrationPage'
import ProfileSetupPage from './pages/ProfileSetupPage'
import HomePage from './pages/HomePage'
import NearbyUsersPage from './pages/NearbyUsersPage'
import DistanceTravelPage from './pages/DistanceTravelPage'
import UserProfilePage from './pages/UserProfilePage'
import EditProfilePage from './pages/EditProfilePage'
import MessagesPage from './pages/MessagesPage'
import BlockedUsersPage from './pages/BlockedUsersPage'
import NotificationsPage from './pages/NotificationsPage'
import SettingsPage from './pages/SettingsPage'

/* One persistent layout for every authenticated page: the sidebar never remounts while content changes. */
function AuthLayout() {
  const [auth] = useLS('dm_auth', null)
  if (!auth) return <Navigate to="/login" replace/>
  return <AppLayout><Outlet/></AppLayout>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage/>}/>
      <Route path="/login" element={<LoginPage/>}/>
      <Route path="/register" element={<RegistrationPage/>}/>
      <Route path="/profile-setup" element={<ProfileSetupPage/>}/>
      <Route element={<AuthLayout/>}>
        <Route path="/home" element={<HomePage/>}/>
        <Route path="/nearby" element={<NearbyUsersPage/>}/>
        <Route path="/distance/:id" element={<DistanceTravelPage/>}/>
        <Route path="/user/:id" element={<UserProfilePage/>}/>
        <Route path="/profile" element={<UserProfilePage own/>}/>
        <Route path="/profile/edit" element={<EditProfilePage/>}/>
        <Route path="/messages" element={<MessagesPage/>}/>
        <Route path="/messages/:id" element={<MessagesPage/>}/>
        <Route path="/blocked" element={<BlockedUsersPage/>}/>
        <Route path="/notifications" element={<NotificationsPage/>}/>
        <Route path="/settings" element={<SettingsPage/>}/>
      </Route>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  )
}
