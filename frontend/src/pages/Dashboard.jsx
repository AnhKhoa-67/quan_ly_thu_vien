import { useState, useEffect } from 'react';
import api from '../utils/api';
import { BookOpen, Users, Activity, TrendingUp } from 'lucide-react';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalBooks: 0,
        activeReaders: 0,
        activeBorrows: 0
    });
    const [popularBooks, setPopularBooks] = useState([]);
    const [overdueReaders, setOverdueReaders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // In a real app, this would be specialized backend endpoints (/stats)
            // But since we use MVP architecture we can aggregate it client-side for simplicity
            
            const [booksRes, readersRes, borrowRes] = await Promise.all([
                api.get('/books/'),
                api.get('/readers/'),
                api.get('/borrow/')
            ]);
            
            const activeBorrows = borrowRes.data.filter(b => b.status === "Borrowing");
            
            setStats({
                totalBooks: booksRes.data.length,
                activeReaders: readersRes.data.filter(r => r.status === 'Active').length,
                activeBorrows: activeBorrows.length
            });

            // Calculate Popular Books (Most borrowed copies -> aggregate to books)
            const bookCounts = {};
            borrowRes.data.forEach(record => {
                const bookTitle = record.copy?.book?.title;
                if(bookTitle) {
                    bookCounts[bookTitle] = (bookCounts[bookTitle] || 0) + 1;
                }
            });
            
            const popular = Object.entries(bookCounts)
                .map(([title, count]) => ({ title, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 5);
            setPopularBooks(popular);

            // Calculate Overdue/Not returned users
            // Anyone with Borrowing status
            const overdue = activeBorrows.map(record => ({
                fullname: record.reader?.fullname,
                copy_code: record.copy?.copy_code,
                book_title: record.copy?.book?.title,
                borrow_date: record.borrow_date
            }));
            setOverdueReaders(overdue);

        } catch (error) {
            console.error("Fetch dashboard data failed", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Tổng quan</h1>
                <p className="text-slate-500 mt-2 font-medium">Thống kê Hệ thống và Báo cáo Lưu thông</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Stat Card 1 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-in-out"></div>
                    <div className="relative w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center rounded-xl shadow-inner shrink-0">
                        <BookOpen className="text-white w-7 h-7" />
                    </div>
                    <div className="relative">
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Tổng số Sách</p>
                        <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{loading ? '-' : stats.totalBooks}</h3>
                    </div>
                </div>
                
                {/* Stat Card 2 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-in-out"></div>
                    <div className="relative w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center rounded-xl shadow-inner shrink-0">
                        <Users className="text-white w-7 h-7" />
                    </div>
                    <div className="relative">
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Độc giả Hiện tại</p>
                        <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{loading ? '-' : stats.activeReaders}</h3>
                    </div>
                </div>

                {/* Stat Card 3 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-gradient-to-br from-amber-50 to-orange-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-in-out"></div>
                    <div className="relative w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center rounded-xl shadow-inner shrink-0">
                        <Activity className="text-white w-7 h-7" />
                    </div>
                    <div className="relative">
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Đang được mượn</p>
                        <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{loading ? '-' : stats.activeBorrows}</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Popular Books */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                    <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center space-x-3">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg tracking-tight">Sách Mượn nhiều nhất</h3>
                    </div>
                    <div className="p-5">
                        {loading ? <p className="text-gray-500 text-sm">Đang tải...</p> : popularBooks.length === 0 ? <p className="text-gray-500 text-sm">Không có dữ liệu.</p> : (
                            <ul className="space-y-4">
                                {popularBooks.map((book, idx) => (
                                    <li key={idx} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm">
                                                {idx + 1}
                                            </div>
                                            <span className="text-slate-700 font-semibold">{book.title}</span>
                                        </div>
                                        <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full font-bold shadow-sm">{book.count} mượn</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Overdue Readers */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                    <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center space-x-3">
                        <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                            <Activity className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg tracking-tight">Độc giả chưa Trả sách</h3>
                    </div>
                    <div className="overflow-y-auto max-h-64">
                        {loading ? <p className="text-gray-500 text-sm p-5">Đang tải...</p> : overdueReaders.length === 0 ? <p className="text-gray-500 text-sm p-5">Tất cả sách đã được trả!</p> : (
                            <table className="w-full text-left text-sm text-slate-600">
                                <tbody className="divide-y divide-slate-100">
                                    {overdueReaders.map((r, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="p-4">
                                                <p className="font-semibold text-slate-800">{r.fullname}</p>
                                                <p className="text-xs text-slate-500 mt-0.5">{r.book_title}</p>
                                            </td>
                                            <td className="p-4 text-right">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200/50">
                                                    {r.borrow_date}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
