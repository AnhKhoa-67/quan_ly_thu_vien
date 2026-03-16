import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        fullname: '',
        role_id: 2
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/users/');
            setUsers(res.data);
        } catch (error) {
            console.error("Fetch users failed", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (user = null) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                username: user.username,
                password: '', // blank password unless modifying
                fullname: user.fullname,
                role_id: user.role_id
            });
        } else {
            setEditingUser(null);
            setFormData({ username: '', password: '', fullname: '', role_id: 2 });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const dataToSubmit = { ...formData };
            if (editingUser && !dataToSubmit.password) {
                delete dataToSubmit.password;
            }
            if (editingUser) {
                await api.put(`/users/${editingUser.id}`, dataToSubmit);
            } else {
                await api.post('/users/', dataToSubmit);
            }
            setIsModalOpen(false);
            fetchUsers();
        } catch (error) {
            alert(error.response?.data?.detail || "Action failed");
        }
    };

    const handleDelete = async (id) => {
        if(window.confirm('Bạn có chắc chắn muốn xóa tài khoản này không?')) {
            try {
                await api.delete(`/users/${id}`);
                fetchUsers();
            } catch (error) {
                console.error(error);
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Quản lý Tài khoản</h1>
                    <p className="text-slate-500 mt-2 font-medium">Quản lý quyền truy cập và tài khoản thủ thư/quản trị viên.</p>
                </div>
                <button 
                    onClick={() => handleOpenModal()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 font-medium"
                >
                    <Plus className="w-5 h-5" />
                    <span>Tạo Tài khoản</span>
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/80 text-slate-500 font-semibold tracking-wide uppercase text-xs border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4">Tên đăng nhập</th>
                                <th className="px-6 py-4">Họ và Tên</th>
                                <th className="px-6 py-4">Vai trò</th>
                                <th className="px-6 py-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="4" className="text-center py-8">Đang tải...</td></tr>
                            ) : users.length === 0 ? (
                                <tr><td colSpan="4" className="text-center py-8 text-gray-500">Không có tài khoản nào.</td></tr>
                            ) : (
                                users.map(u => (
                                    <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-800">{u.username}</td>
                                        <td className="px-6 py-4 font-medium text-slate-700">{u.fullname}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-1 text-xs font-bold border rounded-full ${u.role_id === 1 ? 'bg-purple-50 text-purple-700 border-purple-200/50' : 'bg-teal-50 text-teal-700 border-teal-200/50'}`}>
                                                {u.role_id === 1 ? 'Quản trị viên' : 'Thủ thư'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button onClick={() => handleOpenModal(u)} className="text-indigo-600 hover:text-indigo-800 p-2 hover:bg-indigo-50 rounded-lg transition-colors">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            {u.id !== 1 && ( // Prevent admin self delete directly here for safety
                                                <button onClick={() => handleDelete(u.id)} className="text-rose-600 hover:text-rose-800 p-2 hover:bg-rose-50 rounded-lg transition-colors">
                                                    <Trash2 className="w-4 h-4" />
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
                            <h3 className="text-xl font-bold text-slate-800">
                                {editingUser ? 'Cập nhật Tài khoản' : 'Tạo Tài khoản mới'}
                            </h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tên đăng nhập</label>
                                <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" 
                                    value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} disabled={editingUser} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                    {editingUser ? 'Mật khẩu (để trống nếu giữ nguyên)' : 'Mật khẩu'}
                                </label>
                                <input type="password" required={!editingUser} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" 
                                    value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Họ và Tên</label>
                                <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow" 
                                    value={formData.fullname} onChange={e => setFormData({...formData, fullname: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Vai trò</label>
                                <select className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white"
                                    value={formData.role_id} onChange={e => setFormData({...formData, role_id: parseInt(e.target.value)})}>
                                    <option value={1}>Quản trị viên</option>
                                    <option value={2}>Thủ thư</option>
                                </select>
                            </div>
                            
                            <div className="pt-2 flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors font-medium">
                                    Hủy
                                </button>
                                <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all duration-200 shadow-md hover:shadow-lg font-medium">
                                    Lưu tài khoản
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Users;
