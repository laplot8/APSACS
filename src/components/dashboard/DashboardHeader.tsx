import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Shield, RefreshCw, Bell, CheckCheck, Mail, UserPlus, 
  Edit, LogOut, GraduationCap, Home
} from 'lucide-react';
import { DashboardNotification } from './types/dashboard.types';
import apsacsLogo from '@/assets/apsacs-logo.jpg';

interface DashboardHeaderProps {
  currentUser: {
    name: string;
    profilePicture?: string;
    role?: string;
  };
  logo?: string;
  isAdmin: boolean;
  onRefreshAll: () => void;
  isRefreshingAll: boolean;
  notifications: DashboardNotification[];
  unreadCount: number;
  showNotifications: boolean;
  setShowNotifications: (show: boolean) => void;
  onMarkAllAsRead: () => void;
  onNotificationClick: (notif: DashboardNotification) => void;
  onLogout: () => void;
  onGoHome?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  currentUser,
  logo,
  isAdmin,
  onRefreshAll,
  isRefreshingAll,
  notifications,
  unreadCount,
  showNotifications,
  setShowNotifications,
  onMarkAllAsRead,
  onNotificationClick,
  onLogout,
  onGoHome
}) => {
  const displayLogo = logo || apsacsLogo;

  return (
    <header className="bg-gradient-to-r from-primary via-primary/95 to-primary text-white shadow-lg sticky top-0 z-40 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          {/* User Info */}
          <div className="flex items-center gap-3 min-w-0">
            {onGoHome && (
              <button 
                onClick={onGoHome}
                className="p-2 rounded-full hover:bg-white/20 transition-all transform hover:scale-110 active:scale-95 flex-shrink-0"
                title="Go to Home"
              >
                <Home className="h-5 w-5" />
              </button>
            )}
            <div className="relative flex-shrink-0">
              <img
                src={displayLogo}
                alt="GAK Community Logo"
                className="w-9 h-9 md:w-10 md:h-10 rounded-full border-2 border-white/80 object-cover shadow-sm bg-white p-0.5"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg md:text-xl font-bold truncate text-white leading-tight">
                GAK Community
              </h1>
              <div className="text-xs md:text-sm opacity-90 truncate flex items-center gap-1.5 mt-0.5">
                {currentUser.profilePicture && (
                  <img
                    src={currentUser.profilePicture}
                    alt={currentUser.name}
                    className="w-4 h-4 rounded-full object-cover border border-white/60"
                  />
                )}
                <span className="truncate">Welcome, {currentUser.name}</span>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 bg-red-500 text-white px-2 py-0.5 rounded-full text-[10px] font-semibold flex-shrink-0">
                    <Shield className="h-2.5 w-2.5" /> ADMIN
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Global Refresh Button */}
            <button
              onClick={onRefreshAll}
              disabled={isRefreshingAll}
              className="p-2 rounded-full hover:bg-white/20 transition-all transform hover:scale-110 active:scale-95 relative group"
              title="Refresh All Data"
            >
              <RefreshCw className={`h-5 w-5 ${isRefreshingAll ? 'animate-spin' : ''}`} />
              {isRefreshingAll && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-ping" />
              )}
            </button>

            {/* Notifications */}
            {isAdmin && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-full hover:bg-white/20 transition-all transform hover:scale-110 active:scale-95"
                  title="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center font-bold animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-2xl border z-50 text-gray-900 animate-in fade-in duration-200">
                    <div className="p-3 border-b bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-lg flex justify-between items-center">
                      <h3 className="font-semibold text-sm flex items-center gap-2 text-gray-900">
                        <Bell className="h-4 w-4 text-primary" />
                        Notifications
                      </h3>
                      {unreadCount > 0 && (
                        <button 
                          onClick={onMarkAllAsRead}
                          className="text-xs text-primary hover:underline flex items-center gap-1 hover:scale-105 transition-transform"
                        >
                          <CheckCheck className="h-3 w-3" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.filter(n => !n.viewed).length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                          <p className="text-sm">No new notifications</p>
                        </div>
                      ) : (
                        notifications.filter(n => !n.viewed).map((notif, index) => (
                          <div
                            key={notif.id}
                            onClick={() => onNotificationClick(notif)}
                            className="p-3 border-b hover:bg-gray-50 cursor-pointer transition-all bg-blue-50/50 transform hover:scale-[1.01] animate-in fade-in duration-200"
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`p-2 rounded-full shrink-0 ${
                                notif.type === 'message' ? 'bg-blue-100 text-blue-600' :
                                notif.type === 'approval' ? 'bg-green-100 text-green-600' :
                                'bg-purple-100 text-purple-600'
                              }`}>
                                {notif.type === 'message' && <Mail className="h-4 w-4" />}
                                {notif.type === 'approval' && <UserPlus className="h-4 w-4" />}
                                {notif.type === 'content' && <Edit className="h-4 w-4" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="font-medium text-sm truncate text-gray-900">{notif.title}</p>
                                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping shrink-0" />
                                </div>
                                <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">
                                  {notif.message}
                                </p>
                                <p className="text-[11px] text-gray-400 mt-1">
                                  {new Date(notif.createdAt).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Logout Button */}
            <Button 
              variant="secondary" 
              onClick={onLogout} 
              size="sm"
              className="text-xs md:text-sm whitespace-nowrap hover:scale-105 active:scale-95 transition-transform shadow-md hover:shadow-lg"
            >
              <LogOut className="h-4 w-4 mr-1 md:mr-2" /> 
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
