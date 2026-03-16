import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';

const Readers = () => {
    const [readers, setReaders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingReader, setEditingReader] = useState(null);
    const [formData, setFormData] = useState({
        reader_code: '',
        fullname: '',
        class_name: '',
        dob: '',
        gender: 'Male',
        status: 'Active'
    });

    useEffect(() => {
        fetchReaders();
    }, []);

    const fetchReaders = async () => {
        try {
            const response = await api.get('/readers/');
            setReaders(response.data);
        } catch (error) {
            console.error("Failed to fetch readers", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (reader = null) => {
        if (reader) {
            setEditingReader(reader);
            setFormData({
                reader_code: reader.reader_code,
                fullname: reader.fullname,
                class_name: reader.class_name,
                dob: reader.dob,
                gender: reader.gender,
                status: reader.status
            });
        } else {
            setEditingReader(null);
            setFormData({
                reader_code: '',
                fullname: '',
                class_name: '',
                dob: '',
                gender: 'Male',
                status: 'Active'
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingReader) {
                await api.put(`/readers/${editingReader.id}`, formData);
            } else {
                await api.post('/readers/', formData);
            }
            setIsModalOpen(false);
            fetchReaders();
        } catch (error) {
            alert(error.response?.data?.detail || "An error occurred");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xoá thẻ độc giả này không?')) {
            try {
                await api.delete(`/readers/${id}`);
                fetchReaders();
            } catch (error) {
                console.error("Delete failed", error);
            }
        }
    };

    const filteredReaders = readers.filter(r => 
        r.fullname.toLowerCase().includes(search.toLowerCase()) || 
        r.reader_code.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Thẻ thư viện</h1>
                    <p className="text-slate-500 mt-2 font-medium">Quản lý thẻ sinh viên và hồ sơ độc giả.</p>
                </div>
                <button 
                    onClick={() => handleOpenModal()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 font-medium"
                >
                    <Plus className="w-5 h-5" />
                    <span>Thẻ mới</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-5 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
                    <div className="relative w-72">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Tìm kiếm sinh viên..." 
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
                                <th className="px-6 py-4">Mã thẻ</th>
                                <th className="px-6 py-4">Họ và Tên</th>
                                <th className="px-6 py-4">Lớp</th>
                                <th className="px-6 py-4">Giới tính</th>
                                <th className="px-6 py-4">Trạng thái</th>
                                <th className="px-6 py-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="6" className="text-center py-8">Đang tải...</td></tr>
                            ) : filteredReaders.length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-8 text-slate-500">Không có độc giả nào.</td></tr>
                            ) : (
                                filteredReaders.map(reader => (
                                    <tr key={reader.id} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-800">{reader.reader_code}</td>
                                        <td className="px-6 py-4 font-medium text-slate-700">{reader.fullname}</td>
                                        <td className="px-6 py-4 text-slate-500">{reader.class_name}</td>
                                        <td className="px-6 py-4 text-slate-500">{reader.gender === 'Male' ? 'Nam' : reader.gender === 'Female' ? 'Nữ' : reader.gender}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${reader.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50' : 'bg-rose-50 text-rose-700 border-rose-200/50'}`}>
                                                {reader.status === 'Active' ? 'Đang hoạt động' : 'Đã khóa'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button onClick={() => handleOpenModal(reader)} className="text-indigo-600 hover:text-indigo-800 p-2 hover:bg-indigo-50 rounded-lg transition-colors">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(reader.id)} className="text-rose-600 hover:text-rose-800 p-2 hover:bg-rose-50 rounded-lg transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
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
                            <h3 className="text-xl font-bold text-slate-800">
                                {editingReader ? 'Cập nhật Thẻ' : 'Tạo Thẻ mới'}
                            </h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-2 gap-5">
                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mã số sinh viên (MSV)</label>
                                    <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" 
                                        value={formData.reader_code} onChange={e => setFormData({...formData, reader_code: e.target.value})} disabled={editingReader} />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Họ và Tên</label>
                                    <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" 
                                        value={formData.fullname} onChange={e => setFormData({...formData, fullname: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Lớp</label>
                                    <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" 
                                        value={formData.class_name} onChange={e => setFormData({...formData, class_name: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Ngày sinh</label>
                                    <input type="date" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" 
                                        max={new Date().toISOString().split("T")[0]}
                                        value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Giới tính</label>
                                    <select className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white"
                                        value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                                        <option value="Male">Nam</option>
                                        <option value="Female">Nữ</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Trạng thái</label>
                                    <select className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white"
                                        value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                        <option value="Active">Đang hoạt động</option>
                                        <option value="Inactive">Đã khóa</option>
                                    </select>
                                </div>
                            </div>
                            <div className="pt-2 flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors font-medium">
                                    Hủy
                                </button>
                                <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all duration-200 shadow-md hover:shadow-lg font-medium">
                                    Lưu thông tin
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Readers;
