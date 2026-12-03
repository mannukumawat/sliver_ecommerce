import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CartProvider } from '../context/CartContext'
import { WishlistProvider } from '../context/WishlistContext'
import { UIProvider } from '../context/UIContext'
import { AuthProvider } from '../context/AuthContext'
import { OrdersProvider } from '../context/OrdersContext'
import { SettingsProvider } from '../context/SettingsContext'
import { CouponsProvider } from '../context/CouponsContext'
import { AdminProvider } from '../context/AdminContext'
import Layout from './Layout'
import PageLoader from './PageLoader'
// HomePage stays eager: it is the entry route for almost all traffic, and
// making it lazy would stack a route spinner in front of the hero's own
// loading state. Every other page is split into its own chunk below.
import HomePage from '../pages/home/HomePage'

const CollectionPage = lazy(() => import('../pages/collection/CollectionPage'))
const ProductPage = lazy(() => import('../pages/product/ProductPage'))
const WishlistPage = lazy(() => import('../pages/wishlist/WishlistPage'))
const PolicyPage = lazy(() => import('../pages/policy/PolicyPage'))
const NotFoundPage = lazy(() => import('../pages/not-found/NotFoundPage'))
const CheckoutPage = lazy(() => import('../pages/checkout/CheckoutPage'))
const OrderSuccessPage = lazy(() => import('../pages/orders/OrderSuccessPage'))
const AccountPage = lazy(() => import('../pages/account/AccountPage'))
const OrdersListPage = lazy(() => import('../pages/orders/OrdersListPage'))
const OrderDetailPage = lazy(() => import('../pages/orders/OrderDetailPage'))
const SearchPage = lazy(() => import('../pages/search/SearchPage'))
const CartPage = lazy(() => import('../pages/cart/CartPage'))
const OffersPage = lazy(() => import('../pages/offers/OffersPage'))
const HelpPage = lazy(() => import('../pages/help/HelpPage'))
const AboutPage = lazy(() => import('../pages/about/AboutPage'))
const ForgotPasswordPage = lazy(() => import('../pages/login/ForgotPasswordPage'))
const LoginPage = lazy(() => import('../pages/login/LoginPage'))
const AdminLayout = lazy(() => import('../pages/admin/AdminLayout'))
const AdminLoginPage = lazy(() => import('../pages/admin/AdminLoginPage'))
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'))
const AdminOrdersPage = lazy(() => import('../pages/admin/AdminOrdersPage'))
const AdminProductsPage = lazy(() => import('../pages/admin/AdminProductsPage'))
const AdminCustomersPage = lazy(() => import('../pages/admin/AdminCustomersPage'))
const AdminCouponsPage = lazy(() => import('../pages/admin/AdminCouponsPage'))
const AdminReviewsPage = lazy(() => import('../pages/admin/AdminReviewsPage'))
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage'))

export default function App() {
  return (
    <BrowserRouter>
      <UIProvider>
        <SettingsProvider>
          <AuthProvider>
            <CouponsProvider>
              <WishlistProvider>
                <CartProvider>
                  <OrdersProvider>
                    <AdminProvider>
                    {/* Storefront pages suspend at Layout's own boundary so the
                        header/footer stay put; this outer boundary covers the
                        full-screen login and admin routes. */}
                    <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route element={<Layout />}>
                        <Route index element={<HomePage />} />
                        <Route path="collection" element={<CollectionPage />} />
                        <Route path="product/:slug" element={<ProductPage />} />
                        <Route path="wishlist" element={<WishlistPage />} />
                        <Route path="search" element={<SearchPage />} />
                        <Route path="cart" element={<CartPage />} />
                        <Route path="offers" element={<OffersPage />} />
                        <Route path="help" element={<HelpPage />} />
                        <Route path="about" element={<AboutPage />} />
                        <Route path="forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="checkout" element={<CheckoutPage />} />
                        <Route path="checkout/success" element={<OrderSuccessPage />} />
                        <Route path="account" element={<AccountPage />} />
                        <Route path="account/orders" element={<OrdersListPage />} />
                        <Route path="account/orders/:id" element={<OrderDetailPage />} />
                        <Route path="policy/:slug" element={<PolicyPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Route>
                      {/* Login — full screen, no header/footer */}
                      <Route path="login" element={<LoginPage />} />
                      {/* Admin has its own layout (no store header/footer). */}
                      <Route path="admin/login" element={<AdminLoginPage />} />
                      <Route path="admin" element={<AdminLayout />}>
                        <Route index element={<AdminDashboardPage />} />
                        <Route path="orders" element={<AdminOrdersPage />} />
                        <Route path="orders/:id" element={<AdminOrdersPage />} />
                        <Route path="products" element={<AdminProductsPage />} />
                        <Route path="customers" element={<AdminCustomersPage />} />
                        <Route path="coupons" element={<AdminCouponsPage />} />
                        <Route path="reviews" element={<AdminReviewsPage />} />
                        <Route path="settings" element={<AdminSettingsPage />} />
                      </Route>
                    </Routes>
                    </Suspense>
                    </AdminProvider>
                  </OrdersProvider>
                </CartProvider>
              </WishlistProvider>
            </CouponsProvider>
          </AuthProvider>
        </SettingsProvider>
      </UIProvider>
    </BrowserRouter>
  )
}
