import { useContext, useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
    BookOpen, Users, Library, LogOut, 
    BookType, Menu, X, CheckSquare, BarChart3 
} from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, path, active, onClick }) => (
    <Link 
        to={path} 
        onClick={onClick}
        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
            active ? 'bg-indigo-600 shadow-md shadow-indigo-500/30 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`}
    >
        <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-slate-400'}`} />
        <span className="font-medium tracking-wide text-sm">{label}</span>
    </Link>
);

const Layout = () => {
    const { user, loading, logout } = useContext(AuthContext);
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const navItems = [
        { path: '/', label: 'Tổng quan', icon: BarChart3 },
        { path: '/readers', label: 'Thẻ độc giả', icon: Users },
        { path: '/books', label: 'Danh mục Sách', icon: BookOpen },
        { path: '/borrow', label: 'Mượn / Trả sách', icon: CheckSquare },
    ];

    if (user.role_id === 1) {
        navItems.push({ path: '/users', label: 'Quản lý Thủ thư', icon: Library });
    }

    return (
        <div className="min-h-screen bg-transparent flex font-sans">
            {/* Mobile sidebar toggle overlay */}
            {mobileMenuOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 bg-slate-900 text-slate-100 w-64 shadow-2xl z-30 transform transition-transform duration-300 md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:static md:flex-shrink-0 flex flex-col`}>
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-indigo-400">
                        <BookType className="w-8 h-8" />
                        <span className="text-2xl font-bold tracking-tight text-white">LibSys</span>
                    </div>
                    <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {navItems.map((item) => (
                        <SidebarItem 
                            key={item.path}
                            icon={item.icon}
                            label={item.label}
                            path={item.path}
                            active={location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))}
                            onClick={() => setMobileMenuOpen(false)}
                        />
                    ))}
                </div>

                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center p-3 mb-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shrink-0 shadow-inner">
                            {user.fullname.charAt(0)}
                        </div>
                        <div className="ml-3 overflow-hidden">
                            <p className="text-sm font-semibold text-white truncate">{user.fullname}</p>
                            <p className="text-xs text-indigo-300 font-medium truncate">{user.role_id === 1 ? 'Quản trị viên' : 'Thủ thư'}</p>
                        </div>
                    </div>
                    <button 
                        onClick={logout}
                        className="w-full flex items-center justify-center space-x-2 text-rose-400 hover:text-white hover:bg-rose-500/20 bg-slate-800/50 p-2.5 rounded-xl transition-all duration-200 border border-slate-700/50 hover:border-rose-500/50"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="text-sm font-medium">Đăng xuất</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 px-6 py-4 flex items-center md:hidden sticky top-0 z-10 shadow-sm">
                    <button className="text-slate-500 hover:text-slate-800 focus:outline-none transition-colors" onClick={() => setMobileMenuOpen(true)}>
                        <Menu className="w-6 h-6" />
                    </button>
                    <span className="ml-4 text-xl font-bold text-slate-800 tracking-tight">Hệ thống Quản lý Thư viện</span>
                </header>
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
