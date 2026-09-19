import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Users, Clock, Mail, BarChart3, Wrench, PlusCircle, Inbox, 
  LayoutDashboard, Activity, Settings, Download, FileText, 
  X, UserPlus, Edit, MessageSquare 
} from 'lucide-react';
import { ActivityLogEntry } from '../types/dashboard.types';

interface AdminOverviewSectionProps {
  usersCount: number;
  pendingCount: number;
  unreadMessagesCount: number;
  postsAndPollsCount: number;
  openQuickAction: string | null;
  handleQuickActionClick: (action: string) => void;
  setOpenQuickAction: (action: string | null) => void;
  unviewedActivityCount: number;
  activityLog: ActivityLogEntry[];
  exportUsersToCSV: () => void;
  exportMessagesToTXT: () => void;
  exportActivityLogToTXT: () => void;
  exportAllWebsiteData: () => void;
  onGoToContent: () => void;
  onGoToSettings: () => void;
}

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({
  usersCount,
  pendingCount,
  unreadMessagesCount,
  postsAndPollsCount,
  openQuickAction,
  handleQuickActionClick,
  setOpenQuickAction,
  unviewedActivityCount,
  activityLog,
  exportUsersToCSV,
  exportMessagesToTXT,
  exportActivityLogToTXT,
  exportAllWebsiteData,
  onGoToContent,
  onGoToSettings
}) => {
  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {[
          { title: 'Total Users', value: usersCount, color: 'blue', icon: Users },
          { title: 'Pending', value: pendingCount, color: 'yellow', icon: Clock },
          { title: 'Messages', value: unreadMessagesCount, color: 'green', icon: Mail },
          { title: 'Posts/Polls', value: postsAndPollsCount, color: 'purple', icon: BarChart3 }
        ].map((stat, index) => (
          <div 
            key={stat.title}
            className={`bg-white rounded-xl shadow-lg p-4 border-l-4 border-${stat.color}-500 transform hover:scale-105 transition-all hover:shadow-xl animate-in fade-in duration-300`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <stat.icon className={`h-3 w-3 text-${stat.color}-500`} />
              {stat.title}
            </p>
            <p className={`text-xl md:text-2xl font-bold text-${stat.color}-600`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* QUICK ACTIONS */}
      <div className="bg-white rounded-xl shadow-lg p-5 transform hover:scale-[1.01] transition-all animate-in fade-in duration-300">
        <h3 className="font-semibold text-primary mb-4 flex items-center gap-2">
          <Wrench className="h-5 w-5" />
          Quick Actions
        </h3>
        
        {/* Row 1: Create Poll + Messages + Users + Manage Polls */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <button
            onClick={() => handleQuickActionClick('pollCreator')}
            className={`p-4 border-2 rounded-xl transition-all text-center transform hover:scale-105 active:scale-95 hover:shadow-lg ${
              openQuickAction === 'pollCreator' ? 'border-green-500 bg-green-50' : 'hover:border-green-500 hover:bg-green-50'
            }`}
          >
            <PlusCircle className="h-6 w-6 mx-auto mb-2 text-green-600" />
            <span className="text-xs font-medium">Create Poll</span>
          </button>
          
          <button
            onClick={() => handleQuickActionClick('messages')}
            className={`p-4 border-2 rounded-xl transition-all text-center relative transform hover:scale-105 active:scale-95 hover:shadow-lg ${
              openQuickAction === 'messages' ? 'border-blue-500 bg-blue-50' : 'hover:border-blue-500 hover:bg-blue-50'
            }`}
          >
            <Inbox className="h-6 w-6 mx-auto mb-2 text-blue-600" />
            <span className="text-xs font-medium">Messages</span>
            {unreadMessagesCount > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
              </span>
            )}
          </button>
          
          <button
            onClick={() => handleQuickActionClick('users')}
            className={`p-4 border-2 rounded-xl transition-all text-center relative transform hover:scale-105 active:scale-95 hover:shadow-lg ${
              openQuickAction === 'users' ? 'border-purple-500 bg-purple-50' : 'hover:border-purple-500 hover:bg-purple-50'
            }`}
          >
            <Users className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <span className="text-xs font-medium">Users</span>
            {pendingCount > 0 && (
              <span className="absolute top-1 right-1 bg-yellow-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </button>
          
          <button
            onClick={() => handleQuickActionClick('pollsManager')}
            className={`p-4 border-2 rounded-xl transition-all text-center transform hover:scale-105 active:scale-95 hover:shadow-lg ${
              openQuickAction === 'pollsManager' ? 'border-red-500 bg-red-50' : 'hover:border-red-500 hover:bg-red-50'
            }`}
          >
            <BarChart3 className="h-6 w-6 mx-auto mb-2 text-red-600" />
            <span className="text-xs font-medium">Manage Polls</span>
          </button>
        </div>

        {/* Row 2: Go to Content + Activity Log + Settings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <button
            onClick={onGoToContent}
            className="p-4 border-2 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all text-center transform hover:scale-105 active:scale-95 hover:shadow-lg"
          >
            <LayoutDashboard className="h-6 w-6 mx-auto mb-2 text-orange-600" />
            <span className="text-xs font-medium">Go to Content</span>
          </button>
          
          <button
            onClick={() => handleQuickActionClick('activityLog')}
            className={`p-4 border-2 rounded-xl transition-all text-center transform hover:scale-105 active:scale-95 hover:shadow-lg relative ${
              openQuickAction === 'activityLog' ? 'border-purple-500 bg-purple-50' : 'hover:border-purple-500 hover:bg-purple-50'
            }`}
          >
            <Activity className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <span className="text-xs font-medium">Activity Log</span>
            
            {unviewedActivityCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                {unviewedActivityCount > 9 ? '9+' : unviewedActivityCount}
              </span>
            )}
          </button>

          <button
            onClick={onGoToSettings}
            className="p-4 border-2 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-center transform hover:scale-105 active:scale-95 hover:shadow-lg"
          >
            <Settings className="h-6 w-6 mx-auto mb-2 text-blue-600" />
            <span className="text-xs font-medium">Settings</span>
          </button>
        </div>

        {/* Row 3: Export Buttons */}
        <div>
          <h4 className="text-xs font-medium text-gray-500 mb-2">Export Data</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <button
              onClick={exportUsersToCSV}
              className="p-3 border-2 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-center transform hover:scale-105 active:scale-95 hover:shadow-lg relative"
            >
              <Download className="h-5 w-5 mx-auto mb-1 text-blue-600" />
              <span className="text-xs font-medium">Export Users</span>
              <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-[8px] rounded-full h-4 w-4 flex items-center justify-center">
                CSV
              </span>
            </button>
            
            <button
              onClick={exportMessagesToTXT}
              className="p-3 border-2 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all text-center transform hover:scale-105 active:scale-95 hover:shadow-lg relative"
            >
              <FileText className="h-5 w-5 mx-auto mb-1 text-green-600" />
              <span className="text-xs font-medium">Export Messages</span>
              <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[8px] rounded-full h-4 w-4 flex items-center justify-center">
                TXT
              </span>
            </button>
            
            <button
              onClick={exportActivityLogToTXT}
              className="p-3 border-2 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all text-center transform hover:scale-105 active:scale-95 hover:shadow-lg relative"
            >
              <Download className="h-5 w-5 mx-auto mb-1 text-purple-600" />
              <span className="text-xs font-medium">Export Log</span>
              <span className="absolute -top-2 -right-2 bg-purple-500 text-white text-[8px] rounded-full h-4 w-4 flex items-center justify-center">
                TXT
              </span>
            </button>

            <button
              onClick={exportAllWebsiteData}
              className="p-3 border-2 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all text-center transform hover:scale-105 active:scale-95 hover:shadow-lg relative"
            >
              <Download className="h-5 w-5 mx-auto mb-1 text-orange-600" />
              <span className="text-xs font-medium">Export All Data</span>
              <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-[8px] rounded-full h-4 w-4 flex items-center justify-center">
                TXT
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Activity Log Panel */}
      {openQuickAction === 'activityLog' && (
        <div className="bg-white rounded-xl shadow-lg p-5 animate-in zoom-in-95 duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-primary flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Activity Log ({activityLog.length})
              {unviewedActivityCount > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">
                  {unviewedActivityCount} new
                </span>
              )}
            </h3>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportActivityLogToTXT}
                className="transform hover:scale-105 active:scale-95 transition-all"
              >
                <Download className="h-4 w-4 mr-1" />
                Export Log
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpenQuickAction(null)}
                className="transform hover:scale-105 active:scale-95 transition-all"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {activityLog.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Activity className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No activities yet</p>
                <p className="text-xs mt-1">Actions you perform will appear here</p>
              </div>
            ) : (
              activityLog.map((log, index) => (
                <div 
                  key={log.id} 
                  className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg transform hover:scale-[1.01] transition-all hover:shadow-md animate-in fade-in duration-300"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className={`p-2 rounded-full shrink-0 ${
                    log.type === 'user' ? 'bg-blue-100 text-blue-600' :
                    log.type === 'content' ? 'bg-green-100 text-green-600' :
                    'bg-purple-100 text-purple-600'
                  }`}>
                    {log.type === 'user' && <UserPlus className="h-4 w-4" />}
                    {log.type === 'content' && <Edit className="h-4 w-4" />}
                    {log.type === 'post' && <MessageSquare className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{log.action}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                      <Clock className="h-3 w-3" />
                      <span>{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
