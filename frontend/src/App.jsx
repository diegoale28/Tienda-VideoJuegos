import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { X, LogOut } from 'lucide-react';

// Custom Hooks
import { useCart } from './hooks/useCart';
import { useProducts } from './hooks/useProducts';
import { useForm } from './hooks/useForm';
import { useCrud } from './hooks/useCrud';

// Redux Actions
import { setProducts, addProduct, updateProduct, deleteProduct } from './features/productsSlice';
import { setCategories, addCategory, updateCategory, deleteCategory } from './features/categoriesSlice';
import { setReviews, addReview, updateReview, deleteReview } from './features/reviewsSlice';
import { logout } from './features/authSlice';

// Seguridad y Guardianes
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute';
import RequireAuth from './components/RequireAuth';
import { secureFetch } from './services/secureDataGuard';

// Componentes Reutilizables
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import ModalCrud from './components/ModalCrud';
import ReviewsSection from './components/ReviewsSection';

// Vistas / Secciones
import LoginView from './views/LoginView';
import LandingView from './views/LandingView';
import CatalogView from './views/CatalogView';
import CartView from './views/CartView';
import AdminView from './views/AdminView';
import BackendView from './views/BackendView';

const API_URL = 'http://localhost:5000/api';

const TAB_TO_PATH = {
  inicio: '/',
  tienda: '/tienda',
  carrito: '/carrito',
  resenas: '/resenas',
  admin: '/admin',
  backend: '/backend',
};

const PATH_TO_TAB = {
  '/': 'inicio',
  '/tienda': 'tienda',
  '/carrito': 'carrito',
  '/resenas': 'resenas',
  '/admin': 'admin',
  '/backend': 'backend',
};

function AppContent() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const { isAuthenticated, user } = useSelector((state) => state?.auth || {});
  const isGerente = user?.role === 'gerente';

  const [selectedProduct, setSelectedProduct] = useState(null);

  // Siempre arranca en /login al abrir o recargar la app
  useEffect(() => {
    dispatch(logout());
    navigate('/login', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeTab = PATH_TO_TAB[location.pathname] || 'inicio';
  const setActiveTab = (tab) => {
    navigate(TAB_TO_PATH[tab] || '/');
  };

  const {
    cartItems,
    handleAddToCart,
    handleRemoveFromCart,
    handleUpdateQuantity,
    handleClearCart,
    totalItems,
    subtotal,
    tax,
    total,
  } = useCart();

  const products = useSelector((state) => state.products.items);
  const categories = useSelector((state) => state.categories.items);
  const reviews = useSelector((state) => state.reviews.items);

  const {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    filteredProducts,
  } = useProducts(products);

  const crud = useCrud('Entidad');

  const [crudModal, setCrudModal] = useState({
    isOpen: false,
    entity: 'products',
    mode: 'create',
    data: null,
  });

  const { form, handleInputChange, resetForm, setFormValues } = useForm({
    title: '',
    price: '',
    platform: '',
    category_id: '1',
    image: '',
    stock: '10',
    name: '',
    slug: '',
    description: '',
    customer_name: '',
    product_id: '1',
    rating: '5',
    comment: '',
    status: 'Publicado',
  });

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchInitialData = async () => {
      try {
        const [resProd, resCat, resRev] = await Promise.all([
          secureFetch(`${API_URL}/products`),
          secureFetch(`${API_URL}/categories`),
          secureFetch(`${API_URL}/reviews`),
        ]);

        if (resProd.ok) dispatch(setProducts(await resProd.json()));
        if (resCat.ok) dispatch(setCategories(await resCat.json()));
        if (resRev.ok) dispatch(setReviews(await resRev.json()));
      } catch {
        console.log('Backend offline o usando datos locales.');
      }
    };

    fetchInitialData();
  }, [dispatch, isAuthenticated]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  // Gerente gestiona todo; el cliente solo puede crear reseñas
  const openModal = (entity, mode = 'create', item = null) => {
    const canOpen = isGerente || (entity === 'reviews' && mode === 'create');
    if (!canOpen) return;

    setCrudModal({ isOpen: true, entity, mode, data: item });
    if (mode === 'edit' && item) {
      setFormValues(item);
    } else {
      resetForm();
      if (entity === 'reviews' && user?.name) {
        setFormValues({
          customer_name: user.name,
          rating: '5',
          comment: '',
          status: 'Publicado',
          product_id: '1',
        });
      }
    }
  };

  const closeModal = () => {
    setCrudModal({ isOpen: false, entity: 'products', mode: 'create', data: null });
    resetForm();
  };

  const handleSubmitCrud = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return;

    const { entity, mode, data } = crudModal;
    const canSubmit = isGerente || (entity === 'reviews' && mode === 'create');
    if (!canSubmit) return;

    try {
      let payload = { ...form };
      if (entity === 'products') {
        payload = {
          ...form,
          category_id: parseInt(form.category_id) || 1,
          price: parseFloat(form.price),
          stock: parseInt(form.stock),
        };
      } else if (entity === 'reviews') {
        payload = {
          ...form,
          customer_name: (form.customer_name || '').trim() || user?.name || 'Cliente',
          rating: parseInt(form.rating) || 5,
          status: form.status || 'Publicado',
        };
      }

      if (mode === 'create') {
        const res = await secureFetch(`${API_URL}/${entity}`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const newRecord = res.ok ? await res.json() : { ...payload, id: Date.now() };

        if (entity === 'products') dispatch(addProduct(newRecord));
        if (entity === 'categories') dispatch(addCategory(newRecord));
        if (entity === 'reviews') dispatch(addReview(newRecord));
      } else if (mode === 'edit') {
        await secureFetch(`${API_URL}/${entity}/${data.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });

        if (entity === 'products') dispatch(updateProduct({ ...payload, id: data.id }));
        if (entity === 'categories') dispatch(updateCategory({ ...payload, id: data.id }));
        if (entity === 'reviews') dispatch(updateReview({ ...payload, id: data.id }));
      }

      crud.showNotification(
        `${entity.toUpperCase()} ${mode === 'create' ? 'creado' : 'actualizado'} con éxito`
      );
      closeModal();
    } catch (err) {
      console.error(err);
      crud.showNotification('Error al guardar en la base de datos');
    }
  };

  const handleDelete = async (entity, id) => {
    if (!isAuthenticated || !isGerente) return;

    if (confirm('¿Estás seguro de eliminar este registro?')) {
      try {
        await secureFetch(`${API_URL}/${entity}/${id}`, { method: 'DELETE' });

        if (entity === 'products') dispatch(deleteProduct(id));
        if (entity === 'categories') dispatch(deleteCategory(id));
        if (entity === 'reviews') dispatch(deleteReview(id));

        crud.showNotification('Registro eliminado');
      } catch (err) {
        console.error(err);
        crud.showNotification('Error al eliminar');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">
      <Toast message={crud.notification} />

      {isAuthenticated && user && (
        <>
          <div className="w-full bg-slate-900 border-b border-slate-800 px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between text-xs">
            <span className="text-slate-300 truncate">
              Sesión: <strong className="text-white">{user.name}</strong>{' '}
              <span className="uppercase text-cyan-400 font-bold">({user.role})</span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </div>

          <Navbar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            totalItems={totalItems}
            user={user}
            onLogout={handleLogout}
          />
        </>
      )}

      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginView />} />
        </Route>

        {/* Rutas disponibles para gerente y cliente */}
        <Route element={<ProtectedRoute allowedRoles={['gerente', 'cliente']} />}>
          <Route
            path="/"
            element={
              <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <LandingView
                  categories={categories}
                  setActiveTab={setActiveTab}
                  setSelectedCategory={setSelectedCategory}
                />
              </main>
            }
          />
          <Route
            path="/tienda"
            element={
              <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <CatalogView
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  categories={categories}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  filteredProducts={filteredProducts}
                  handleAddToCart={handleAddToCart}
                  setSelectedProduct={setSelectedProduct}
                />
              </main>
            }
          />
          <Route
            path="/carrito"
            element={
              <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <CartView
                  cartItems={cartItems}
                  handleClearCart={handleClearCart}
                  handleUpdateQuantity={handleUpdateQuantity}
                  handleRemoveFromCart={handleRemoveFromCart}
                  subtotal={subtotal}
                  tax={tax}
                  total={total}
                  setActiveTab={setActiveTab}
                />
              </main>
            }
          />
          <Route
            path="/resenas"
            element={
              <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ReviewsSection
                  reviews={reviews}
                  user={user}
                  onAddReview={() => openModal('reviews', 'create')}
                  onEditReview={(item) => openModal('reviews', 'edit', item)}
                  onDeleteReview={(id) => handleDelete('reviews', id)}
                />
              </main>
            }
          />
        </Route>

        {/* Rutas exclusivas para gerente (se dejan tal cual) */}
        <Route element={<ProtectedRoute allowedRoles={['gerente']} />}>
          <Route
            path="/admin"
            element={
              <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <AdminView
                  products={products}
                  categories={categories}
                  reviews={reviews}
                  openModal={openModal}
                  handleDelete={handleDelete}
                />
              </main>
            }
          />
          <Route
            path="/backend"
            element={
              <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <BackendView />
              </main>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      {/* Modal CRUD: gerente para todo; cliente solo para crear reseñas */}
      <RequireAuth allowedRoles={['gerente', 'cliente']}>
        <ModalCrud
          crudModal={crudModal}
          closeModal={closeModal}
          handleSubmitCrud={handleSubmitCrud}
          form={form}
          handleInputChange={handleInputChange}
          categories={categories}
        />
      </RequireAuth>

      {/* Detalle de producto */}
      <RequireAuth>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-6 relative">
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <img
                  src={
                    selectedProduct.image ||
                    'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80'
                  }
                  alt={selectedProduct.title || 'Producto'}
                  className="w-full h-64 object-cover rounded-2xl bg-slate-950"
                />
                <div className="space-y-4">
                  <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs font-bold rounded-full">
                    {selectedProduct.platform || 'Gaming'}
                  </span>
                  <h3 className="text-2xl font-black text-white">
                    {selectedProduct.title || 'Sin Título'}
                  </h3>
                  <p className="text-3xl font-black text-cyan-400">
                    $
                    {!isNaN(Number(selectedProduct.price))
                      ? Number(selectedProduct.price).toFixed(2)
                      : '0.00'}
                  </p>
                  <p className="text-sm text-slate-400">
                    Unidades en inventario: {selectedProduct.stock ?? 0}
                  </p>
                  <button
                    onClick={() => {
                      handleAddToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="w-full py-3 bg-cyan-500 text-slate-950 font-bold rounded-xl hover:bg-cyan-400 transition"
                  >
                    Añadir al Carrito
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </RequireAuth>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}