import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import BookCourier from './pages/BookCourier';
import Payment from './pages/Payment';
import PaymentSuccess from './pages/PaymentSuccess';
import TrackParcel from './pages/TrackParcel';
import MyOrders from './pages/MyOrders';
import Admin from './pages/Admin';
import AgentDashboard from './pages/AgentDashboard';
import AgentPostDelivery from './pages/AgentPostDelivery';
import Profile from './pages/Profile';
// New feature pages
import BookingPage from './pages/BookingPage';
import RatingsPage from './pages/RatingsPage';
import AddressBookPage from './pages/AddressBookPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import InvoicesPage from './pages/InvoicesPage';
import TemplatesPage from './pages/TemplatesPage';
import { Component } from 'react';

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#fc5c65' }}>
        <h2>Something went wrong</h2>
        <pre style={{ fontSize: '0.8rem', color: '#a0a0b0', marginTop: '1rem' }}>{this.state.error.message}</pre>
        <button style={{ marginTop: '1rem' }} onClick={() => this.setState({ error: null })}>Try Again</button>
      </div>
    );
    return this.props.children;
  }
}

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  const token = localStorage.getItem('token');
  if (!token || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function GuestRoute({ children }) {
  const { user } = useAuth();
  // AuthContext already clears `user` when token is missing, so this is mostly a safety net.
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/track" element={<TrackParcel />} />
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
            <Route path="/reset-password" element={<GuestRoute><ResetPassword /></GuestRoute>} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/book" element={<PrivateRoute roles={['CUSTOMER','ADMIN']}><BookCourier /></PrivateRoute>} />
            <Route path="/payment" element={<PrivateRoute roles={['CUSTOMER','ADMIN']}><Payment /></PrivateRoute>} />
            <Route path="/payment-success" element={<PrivateRoute roles={['CUSTOMER','ADMIN']}><PaymentSuccess /></PrivateRoute>} />
            <Route path="/agent/post" element={<PrivateRoute roles={['DELIVERY_AGENT']}><AgentPostDelivery /></PrivateRoute>} />
            <Route path="/orders" element={<PrivateRoute><MyOrders /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute roles={['ADMIN']}><Admin /></PrivateRoute>} />
            <Route path="/agent" element={<PrivateRoute roles={['DELIVERY_AGENT']}><AgentDashboard /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            {/* New feature routes */}
            <Route path="/booking" element={<PrivateRoute roles={['CUSTOMER','ADMIN']}><BookingPage /></PrivateRoute>} />
            <Route path="/ratings" element={<PrivateRoute><RatingsPage /></PrivateRoute>} />
            <Route path="/addresses" element={<PrivateRoute><AddressBookPage /></PrivateRoute>} />
            <Route path="/subscriptions" element={<PrivateRoute><SubscriptionsPage /></PrivateRoute>} />
            <Route path="/invoices" element={<PrivateRoute><InvoicesPage /></PrivateRoute>} />
            <Route path="/templates" element={<PrivateRoute><TemplatesPage /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
