import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, LogIn, UserPlus } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export const Profile = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">User Profile</h1>
            <p className="text-sm text-slate-500">Sign in to view and manage your LocAI profile.</p>
          </div>
          <Badge variant="indigo">Route: /profile</Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>You are not signed in</CardTitle>
            <CardDescription>
              Sign in with your existing account or create a new LocAI account to personalize your experience.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link to="/login">
              <Button variant="primary" leftIcon={LogIn}>
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary" leftIcon={UserPlus}>
                Create Account
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User Profile</h1>
          <p className="text-sm text-slate-500">Manage account preferences and travel settings.</p>
        </div>
        <Badge variant="indigo">Route: /profile</Badge>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="xl" status="online" />
            <div>
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
              <div className="mt-2">
                <Badge variant="indigo" size="sm">{user.role || 'Local Explorer'}</Badge>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={LogOut}
            onClick={handleLogout}
            className="bg-white text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300"
          >
            Sign Out
          </Button>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 font-mono">
            Status: Authenticated as {user.email}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
