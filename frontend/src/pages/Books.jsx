import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Edit2, Trash2, Search, BookMarked, Copy } from 'lucide-react';

const Books = () => {
    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    
    // Manage state for View mode: 'books' or 'categories'
    const [activeTab, setActiveTab] = useState('books');
    
    // Modals state
    const [isBookModalOpen, setIsBookModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isCopiesModalOpen, setIsCopiesModalOpen] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);
    const [selectedBookForCopies, setSelectedBookForCopies] = useState(null);
    const [copies, setCopies] = useState([]);
    
    const [bookFormData, setBookFormData] = useState({
        book_code: '', title: '', author: '', publisher: '', pages: '', dimensions: '', category_id: ''
    });
    const [categoryFormData, setCategoryFormData] = useState({
        category_code: '', name: '', description: ''
    });
    const [copyFormData, setCopyFormData] = useState({
        copy_code: '', import_date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const resCats = await api.get('/books/categories');
            setCategories(resCats.data);

            if (activeTab === 'books') {
                const resBooks = await api.get('/books/');
                setBooks(resBooks.data);
            }
        } catch (error) {
            console.error("Fetch failed", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenBookModal = (book = null) => {
        if (book) {
            setEditingBook(book);
            setBookFormData({
                book_code: book.book_code, title: book.title, author: book.author, publisher: book.publisher,
                pages: book.pages || '', dimensions: book.dimensions || '', category_id: book.category_id || book.category?.id || ''
            });
        } else {
            setEditingBook(null);
            setBookFormData({
                book_code: '', title: '', author: '', publisher: '', pages: '', dimensions: '', category_id: categories.length > 0 ? categories[0].id : ''
            });
        }
        setIsBookModalOpen(true);
    };

    const handleOpenCategoryModal = (category = null) => {
        if (category) {
            setEditingCategory(category);
            setCategoryFormData({
                category_code: category.category_code, name: category.name, description: category.description || ''
            });
        } else {
            setEditingCategory(null);
            setCategoryFormData({ category_code: '', name: '', description: '' });
        }
        setIsCategoryModalOpen(true);
    };

    const handleBookSubmit = async (e) => {
        e.preventDefault();
        try {
            const dataToSubmit = { ...bookFormData, category_id: parseInt(bookFormData.category_id), pages: bookFormData.pages ? parseInt(bookFormData.pages) : null };
            if (editingBook) await api.put(`/books/${editingBook.id}`, dataToSubmit);
            else await api.post('/books/', dataToSubmit);
            setIsBookModalOpen(false);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.detail || "Lỗi khi lưu sách");
        }
    };

    const handleCategorySubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCategory) await api.put(`/books/categories/${editingCategory.id}`, categoryFormData);
            else await api.post('/books/categories/', categoryFormData);
            setIsCategoryModalOpen(false);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.detail || "Lỗi khi lưu danh mục");
        }
    };

    const handleDeleteBook = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa sách này?')) {
            try { await api.delete(`/books/${id}`); fetchData(); } catch (error) { console.error(error); }
        }
    };

    const handleDeleteCategory = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) {
            try { await api.delete(`/books/categories/${id}`); fetchData(); } catch (error) { console.error(error); }
        }
    };

    const handleOpenCopiesModal = async (book) => {
        setSelectedBookForCopies(book);
        setIsCopiesModalOpen(true);
        fetchCopies(book.id);
    };

    const fetchCopies = async (bookId) => {
        try {
            const res = await api.get(`/books/copies?book_id=${bookId}`);
            setCopies(res.data);
        } catch (error) {
            console.error("Fetch copies failed", error);
        }
    };

    const handleCopySubmit = async (e) => {
        e.preventDefault();
        try {
            const dataToSubmit = { ...copyFormData, book_id: selectedBookForCopies.id };
            await api.post('/books/copies', dataToSubmit);
            setCopyFormData({ copy_code: '', import_date: new Date().toISOString().split('T')[0] });
            fetchCopies(selectedBookForCopies.id);
        } catch (error) {
            alert(error.response?.data?.detail || "Lỗi khi lưu bản sao");
        }
    };

    const handleDeleteCopy = async (id) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa bản sao này?')) {
            try { await api.delete(`/books/copies/${id}`); fetchCopies(selectedBookForCopies.id); } catch (error) { console.error(error); }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Quản lý Sách & Danh mục</h1>
                    <p className="text-slate-500 mt-2 font-medium">Quản lý kho sách và phân loại danh mục trong thư viện.</p>
                </div>
                <button 
                    onClick={() => activeTab === 'books' ? handleOpenBookModal() : handleOpenCategoryModal()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 font-medium"
                >
                    <Plus className="w-5 h-5" />
                    <span>Tạo mới</span>
                </button>
            </div>

            <div className="flex space-x-1.5 bg-slate-200/50 p-1.5 rounded-xl w-fit mb-6 shadow-inner">
                <button 
                    onClick={() => setActiveTab('books')}
                    className={`px-5 py-2 text-sm font-bold rounded-lg transition-all duration-200 ${activeTab === 'books' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
                >
                    Thư viện Sách
                </button>
                <button 
                    onClick={() => setActiveTab('categories')}
                    className={`px-5 py-2 text-sm font-bold rounded-lg transition-all duration-200 ${activeTab === 'categories' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
                >
                    Danh mục
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-5 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
                    <div className="relative w-72">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder={`Tìm kiếm ${activeTab === 'books' ? 'sách' : 'danh mục'}...`}
                            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow bg-white"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="p-8 text-center text-gray-500">Đang tải...</div>
                    ) : activeTab === 'books' ? (
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50/80 text-slate-500 font-semibold tracking-wide uppercase text-xs border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4">Mã sách</th>
                                    <th className="px-6 py-4">Tên sách</th>
                                    <th className="px-6 py-4">Tác giả</th>
                                    <th className="px-6 py-4">Nhà XB</th>
                                    <th className="px-6 py-4">Danh mục</th>
                                    <th className="px-6 py-4 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {books.map(book => (
                                    <tr key={book.id} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-800">{book.book_code}</td>
                                        <td className="px-6 py-4 font-medium text-slate-700">{book.title}</td>
                                        <td className="px-6 py-4 text-slate-500">{book.author}</td>
                                        <td className="px-6 py-4 text-slate-500">{book.publisher}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-1 text-xs font-bold border rounded-full bg-purple-50 text-purple-700 border-purple-200/50">{book.category?.name || 'N/A'}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button onClick={() => handleOpenCopiesModal(book)} className="text-emerald-600 hover:text-emerald-800 p-2 hover:bg-emerald-50 rounded-lg transition-colors" title="QL Bản sao">
                                                <Copy className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleOpenBookModal(book)} className="text-indigo-600 hover:text-indigo-800 p-2 hover:bg-indigo-50 rounded-lg transition-colors">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDeleteBook(book.id)} className="text-rose-600 hover:text-rose-800 p-2 hover:bg-rose-50 rounded-lg transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {books.length === 0 && (
                                    <tr><td colSpan="6" className="text-center py-8 text-gray-500">Không tìm thấy sách nào.</td></tr>
                                )}
                            </tbody>
                        </table>
                    ) : (
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50/80 text-slate-500 font-semibold tracking-wide uppercase text-xs border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4">Mã DM</th>
                                    <th className="px-6 py-4">Tên danh mục</th>
                                    <th className="px-6 py-4">Mô tả</th>
                                    <th className="px-6 py-4 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {categories.map(cat => (
                                    <tr key={cat.id} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-800">{cat.category_code}</td>
                                        <td className="px-6 py-4 font-medium text-slate-700">{cat.name}</td>
                                        <td className="px-6 py-4 text-slate-500 truncate max-w-xs">{cat.description}</td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button onClick={() => handleOpenCategoryModal(cat)} className="text-indigo-600 hover:text-indigo-800 p-2 hover:bg-indigo-50 rounded-lg transition-colors">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDeleteCategory(cat.id)} className="text-rose-600 hover:text-rose-800 p-2 hover:bg-rose-50 rounded-lg transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Book Modal */}
            {isBookModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden transform transition-all">
                        <div className="px-6 py-5 border-b border-slate-100 bg-white">
                            <h3 className="text-xl font-bold text-slate-800">
                                {editingBook ? 'Cập nhật Sách' : 'Thêm Sách mới'}
                            </h3>
                        </div>
                        <form onSubmit={handleBookSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-2 gap-5">
                                <div className="col-span-2 md:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mã Sách</label>
                                    <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                                        value={bookFormData.book_code} onChange={e => setBookFormData({...bookFormData, book_code: e.target.value})} disabled={editingBook} />
                                </div>
                                <div className="col-span-2 md:col-span-1">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tên Sách</label>
                                    <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                                        value={bookFormData.title} onChange={e => setBookFormData({...bookFormData, title: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tác giả</label>
                                    <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                                        value={bookFormData.author} onChange={e => setBookFormData({...bookFormData, author: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nhà Xuất Bản</label>
                                    <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                                        value={bookFormData.publisher} onChange={e => setBookFormData({...bookFormData, publisher: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Số trang</label>
                                    <input type="number" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                                        value={bookFormData.pages} onChange={e => setBookFormData({...bookFormData, pages: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Danh mục</label>
                                    <select required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                                        value={bookFormData.category_id} onChange={e => setBookFormData({...bookFormData, category_id: e.target.value})}>
                                        <option value="">Chọn danh mục</option>
                                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="pt-2 flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setIsBookModalOpen(false)} className="px-5 py-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl font-medium transition-colors">Hủy</button>
                                <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md font-medium transition-colors">Lưu Sách</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Category Modal */}
            {isCategoryModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all">
                        <div className="px-6 py-5 border-b border-slate-100 bg-white">
                            <h3 className="text-xl font-bold text-slate-800">
                                {editingCategory ? 'Cập nhật Danh mục' : 'Thêm Danh mục mới'}
                            </h3>
                        </div>
                        <form onSubmit={handleCategorySubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mã Danh mục</label>
                                <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                                    value={categoryFormData.category_code} onChange={e => setCategoryFormData({...categoryFormData, category_code: e.target.value})} disabled={editingCategory} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tên Danh mục</label>
                                <input type="text" required className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                                    value={categoryFormData.name} onChange={e => setCategoryFormData({...categoryFormData, name: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mô tả</label>
                                <textarea className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" rows="3"
                                    value={categoryFormData.description} onChange={e => setCategoryFormData({...categoryFormData, description: e.target.value})}></textarea>
                            </div>
                            <div className="pt-2 flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setIsCategoryModalOpen(false)} className="px-5 py-2.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl font-medium transition-colors">Hủy</button>
                                <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md font-medium transition-colors">Lưu Danh mục</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Copies Modal */}
            {isCopiesModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden transform transition-all flex flex-col max-h-[90vh]">
                        <div className="px-6 py-5 border-b border-slate-100 bg-white flex justify-between items-center">
                            <h3 className="text-xl font-bold text-slate-800">
                                Quản lý Bản sao: {selectedBookForCopies?.title}
                            </h3>
                            <button onClick={() => setIsCopiesModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                Đóng
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto flex-1">
                            <form onSubmit={handleCopySubmit} className="mb-8 p-4 bg-slate-50 rounded-xl border border-slate-100 flex gap-4 items-end">
                                <div className="flex-1">
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">Mã Bản sao</label>
                                    <input type="text" required className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                                        value={copyFormData.copy_code} onChange={e => setCopyFormData({...copyFormData, copy_code: e.target.value})} placeholder="VD: BS001" />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">Ngày nhập</label>
                                    <input type="date" required className="w-full px-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                                        value={copyFormData.import_date} onChange={e => setCopyFormData({...copyFormData, import_date: e.target.value})} />
                                </div>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
                                    Thêm Bản sao
                                </button>
                            </form>

                            <h4 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Danh sách Bản sao hiện tại</h4>
                            <div className="border border-slate-100 rounded-xl overflow-hidden bg-white">
                                <table className="w-full text-left text-sm text-slate-600">
                                    <thead className="bg-slate-50/80 text-slate-500 font-semibold tracking-wide uppercase text-xs border-b border-slate-100">
                                        <tr>
                                            <th className="px-4 py-3">Mã BS</th>
                                            <th className="px-4 py-3">Ngày nhập</th>
                                            <th className="px-4 py-3">Trạng thái</th>
                                            <th className="px-4 py-3 text-right">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {copies.length === 0 ? (
                                            <tr><td colSpan="4" className="text-center py-6 text-slate-500">Chưa có bản sao nào</td></tr>
                                        ) : (
                                            copies.map(copy => (
                                                <tr key={copy.id} className="hover:bg-slate-50/50">
                                                    <td className="px-4 py-3 font-medium text-slate-800">{copy.copy_code}</td>
                                                    <td className="px-4 py-3">{copy.import_date}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${copy.status === 'Available' ? 'bg-emerald-100 text-emerald-800' : copy.status === 'Borrowed' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                                                            {copy.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <button onClick={() => handleDeleteCopy(copy.id)} className="text-rose-600 hover:text-rose-800 p-1.5 hover:bg-rose-50 rounded-lg transition-colors">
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
                    </div>
                </div>
            )}
        </div>
    );
}

export default Books;
