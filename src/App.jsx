import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DemoAccountBanner from './components/DemoAccountBanner';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import ExpenseModal from './components/ExpenseModal';
import UserManagementModal from './components/UserManagementModal';
import { fetchUsers, fetchExpenses, fetchStats } from './services/api';

export default function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('app_theme') || 'light';
  });

  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState({
    id: 'usr-1',
    name: 'Alex Morgan',
    role: 'requester',
    department: 'Software Engineering',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);

  // Filters
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [searchKeyword, setSearchKeyword] = useState('');

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    loadUsers();
    refreshData();
  }, []);

  useEffect(() => {
    refreshData();
  }, [activeTab, filterStatus, filterCategory, searchKeyword, currentUser]);

  const loadUsers = async () => {
    const userList = await fetchUsers();
    setUsers(userList);
    if (userList.length > 0 && !userList.find(u => u.id === currentUser.id)) {
      setCurrentUser(userList[0]);
    }
  };

  const refreshData = async () => {
    const currentFilters = {
      status: filterStatus,
      category: filterCategory,
      search: searchKeyword
    };

    if (activeTab === 'my_requests') {
      currentFilters.requester_id = currentUser.id;
    } else if (activeTab === 'reviewer_queue') {
      if (filterStatus === 'All') {
        currentFilters.status = 'Pending';
      }
    }

    const [expData, statsData] = await Promise.all([
      fetchExpenses(currentFilters),
      fetchStats()
    ]);

    setExpenses(expData);
    setStats(statsData);
  };

  const handleFilterSelectFromDashboard = (status) => {
    setFilterStatus(status);
    setActiveTab('my_requests');
  };

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen font-sans antialiased flex flex-col relative overflow-x-hidden transition-colors duration-200 ${
      isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* Soft, Elegant Finance Watermark Layer */}
      <div className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0">
        
        {/* Soft Dollar Symbol Left */}
        <div className="absolute top-[12%] left-[3%] text-8xl font-black font-mono opacity-[0.04] dark:opacity-[0.06] text-emerald-500 rotate-[-12deg] blur-[1px]">
          $
        </div>

        {/* Soft Dollar Symbol Right */}
        <div className="absolute top-[22%] right-[4%] text-9xl font-black font-mono opacity-[0.04] dark:opacity-[0.06] text-indigo-500 rotate-[15deg] blur-[1px]">
          $
        </div>

        {/* Soft Euro Symbol */}
        <div className="absolute top-[50%] left-[5%] text-7xl font-black font-mono opacity-[0.03] dark:opacity-[0.05] text-amber-500 rotate-[-8deg] blur-[1px]">
          €
        </div>

        {/* Soft Pound Symbol */}
        <div className="absolute top-[62%] right-[5%] text-8xl font-black font-mono opacity-[0.03] dark:opacity-[0.05] text-blue-500 rotate-[10deg] blur-[1px]">
          £
        </div>

        {/* Soft Percent Center Accent */}
        <div className="absolute top-[38%] left-[50%] -translate-x-1/2 text-[140px] font-black font-mono opacity-[0.02] dark:opacity-[0.04] text-violet-500 blur-[2px]">
          %
        </div>

      </div>

      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        users={users}
        pendingReviewCount={stats?.count_by_status?.Pending || 0}
        theme={theme}
        setTheme={setTheme}
        onOpenUserModal={() => setShowUserModal(true)}
      />

      {/* Role Banner */}
      <DemoAccountBanner currentUser={currentUser} theme={theme} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10 relative">
        
        {activeTab === 'dashboard' && (
          <Dashboard
            stats={stats}
            setActiveTab={setActiveTab}
            onFilterSelect={handleFilterSelectFromDashboard}
            theme={theme}
          />
        )}

        {activeTab === 'my_requests' && (
          <ExpenseList
            title={`Reimbursement Claims (${currentUser.name})`}
            expenses={expenses}
            onSelectExpense={setSelectedExpense}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            filterCategory={filterCategory}
            setFilterCategory={setFilterCategory}
            searchKeyword={searchKeyword}
            setSearchKeyword={setSearchKeyword}
            theme={theme}
          />
        )}

        {activeTab === 'reviewer_queue' && (
          <ExpenseList
            title="Reviewer Approval Queue"
            expenses={expenses}
            onSelectExpense={setSelectedExpense}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            filterCategory={filterCategory}
            setFilterCategory={setFilterCategory}
            searchKeyword={searchKeyword}
            setSearchKeyword={setSearchKeyword}
            theme={theme}
          />
        )}

        {activeTab === 'new_request' && (
          <ExpenseForm
            currentUser={currentUser}
            onSuccess={() => {
              refreshData();
              setActiveTab('my_requests');
            }}
            theme={theme}
          />
        )}

      </main>

      {/* Detailed Request & Action Modal */}
      {selectedExpense && (
        <ExpenseModal
          expense={selectedExpense}
          currentUser={currentUser}
          onClose={() => setSelectedExpense(null)}
          onRefresh={refreshData}
          theme={theme}
        />
      )}

      {/* User & Role Management Modal */}
      {showUserModal && (
        <UserManagementModal
          users={users}
          currentUser={currentUser}
          onClose={() => setShowUserModal(false)}
          onRefreshUsers={loadUsers}
          theme={theme}
        />
      )}

    </div>
  );
}
