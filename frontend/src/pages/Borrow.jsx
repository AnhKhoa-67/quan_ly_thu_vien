import { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Plus, CheckCircle, Search, Clock, RotateCcw } from 'lucide-react';

const Borrow = () => {
    const { user } = useContext(AuthContext);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // For new borrow record
    const [readers, setReaders] = useState([]);
    const [copies, setCopies] = useState([]);
    const [formData, setFormData] = useState({
        reader_id: '',
        copy_id: '',
        borrow_date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async () => {
        try {
            const res = await api.get('/borrow/');
            setRecords(res.data);
        } catch (error) {
            console.error("Failed to fetch borrow records", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = async () => {
        try {
            const [resReaders, resCopies] = await Promise.all([
                api.get('/readers/'),
                api.get('/books/copies')
            ]);
            setReaders(resReaders.data.filter(r => r.status === 'Active'));
            setCopies(resCopies.data.filter(c => c.status === 'Available'));
            setIsModalOpen(true);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/borrow/', formData);
            setIsModalOpen(false);
            setFormData({ reader_id: '', copy_id: '', borrow_date: new Date().toISOString().split('T')[0] });
            fetchRecords();
        } catch (error) {
            alert(error.response?.data?.detail || "Failed to create borrow record");
        }
    };

    const handleReturn = async (id) => {
        if(window.confirm("Xác nhận đã nhận lại sách?")) {
            try {
                await api.put(`/borrow/${id}/return`);
                fetchRecords();
            } catch (error) {
                alert(error.response?.data?.detail || "Failed to return");
            }
        }
    };

    const filteredRecords = records.filter(r => 
        r.reader?.fullname.toLowerCase().includes(search.toLowerCase()) || 
        r.copy?.copy_code.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Mượn & Trả sách</h1>
                    <p className="text-slate-500 mt-2 font-medium">Theo dõi tình trạng lưu thông và hạn trả sách.</p>
                </div>
                <button 
                    onClick={handleOpenModal}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 font-medium"
                >
                    <Plus className="w-5 h-5" />
                    <span>Tạo phiếu mượn</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-5 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
                    <div className="relative w-72">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Tìm kiếm phiếu mượn..." 
                            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-white"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/80 text-slate-500 font-semibold tracking-wide uppercase text-xs border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4">Bản sao</th>
                                <th className="px-6 py-4">Độc giả</th>
                                <th className="px-6 py-4">Ngày mượn</th>
                                <th className="px-6 py-4">Ngày trả</th>
                                <th className="px-6 py-4">Trạng thái</th>
                                <th className="px-6 py-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="6" className="text-center py-8">Đang tải...</td></tr>
                            ) : filteredRecords.length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-8 text-gray-500">Không tìm thấy phiếu mượn nào.</td></tr>
                            ) : (
                                filteredRecords.map(record => (
                                    <tr key={record.id} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-800">
                                            {record.copy?.copy_code} - <span className="text-slate-500 font-medium">{record.copy?.book?.title}</span>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-700">{record.reader?.fullname}</td>
                                        <td className="px-6 py-4 text-slate-500">{record.borrow_date}</td>
                                        <td className="px-6 py-4 text-slate-500">{record.return_date || '-'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-bold w-fit space-x-1.5 ${record.status === 'Returned' ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50' : 'bg-amber-50 text-amber-700 border-amber-200/50'}`}>
                                                {record.status === 'Returned' ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                                                <span>{record.status === 'Returned' ? 'Đã trả' : 'Đang mượn'}</span>
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            {record.status === 'Borrowing' && (
                                                <button 
                                                    onClick={() => handleReturn(record.id)} 
                                                    className="inline-flex flex-row items-center space-x-1.5 text-indigo-700 bg-indigo-50 border border-indigo-200/50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors text-xs font-bold shadow-sm"
                                                >
                                                    <RotateCcw className="w-3.5 h-3.5" />
                                                    <span>Nhận sách</span>
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all">
                        <div className="px-6 py-5 border-b border-slate-100 bg-white">
                            <h3 className="text-xl font-bold text-slate-800">Tạo phiếu mượn</h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Độc giả</label>
                                <select 
                                    required
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white"
                                    value={formData.reader_id} 
                                    onChange={e => setFormData({...formData, reader_id: e.target.value})}
                                >
                                    <option value="">Chọn Độc giả</option>
                                    {readers.map(r => <option key={r.id} value={r.id}>{r.reader_code} - {r.fullname}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mã Bản sao Sách</label>
                                <select 
                                    required
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white"
                                    value={formData.copy_id} 
                                    onChange={e => setFormData({...formData, copy_id: e.target.value})}
                                >
                                    <option value="">Chọn Bản sao Sách</option>
                                    {copies.map(c => <option key={c.id} value={c.id}>{c.copy_code} ({c.book?.title})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Ngày mượn</label>
                                <input 
                                    type="date" 
                                    required 
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" 
                                    value={formData.borrow_date} 
                                    onChange={e => setFormData({...formData, borrow_date: e.target.value})} 
                                />
                            </div>
                            
                            <div className="pt-2 flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors font-medium">
                                    Hủy
                                </button>
                                <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all duration-200 shadow-md hover:shadow-lg font-medium">
                                    Tạo phiếu mượn
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Borrow;
