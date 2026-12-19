import { Category, OrderDetails, Product } from '../types';
import { Testimonial } from '../data/testimonials';
import type { CustomQuoteData, ContactMessageData, FirestoreOrder } from './db';

const RAW_MODE = String(import.meta.env.VITE_BACKEND_MODE || '').toLowerCase().trim();
const RAW_API_URL = String(import.meta.env.VITE_MYSQL_API_URL || '/api').trim().replace(/\/+$/, '');

export const isMysqlMode = (): boolean => RAW_MODE === 'mysql';
export const getMysqlApiBaseUrl = (): string => RAW_API_URL || '/api';

// Keep admin session token strictly in memory (never in localStorage/sessionStorage)
let inMemoryAdminToken = '';

export function setMysqlAdminToken(token: string): void {
  inMemoryAdminToken = token.trim();
}

export function clearMysqlAdminToken(): void {
  inMemoryAdminToken = '';
}

export function hasMysqlAdminToken(): boolean {
  return inMemoryAdminToken.length > 0;
}

export async function loginMysqlAdmin(password: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${getMysqlApiBaseUrl()}/login.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success || !data.token) {
      return { success: false, error: data.error || 'Credenciales inválidas' };
    }
    inMemoryAdminToken = String(data.token);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Error conectando con api/login.php' };
  }
}

async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  includeAuth = false
): Promise<{ ok: boolean; status: number; data: T & { success?: boolean; error?: string } }> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (includeAuth && inMemoryAdminToken) {
    headers['Authorization'] = `Bearer ${inMemoryAdminToken}`;
  }

  const res = await fetch(`${getMysqlApiBaseUrl()}/${endpoint.replace(/^\/+/, '')}`, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export async function mysqlTestConnection(): Promise<{
  success: boolean;
  productsCount: number;
  categoriesCount: number;
  databaseId: string;
  error?: string;
}> {
  try {
    const { ok, data } = await apiRequest<any>('health.php');
    if (!ok || !data.success) {
      return {
        success: false,
        productsCount: 0,
        categoriesCount: 0,
        databaseId: 'mysql',
        error: data.error || 'Error al conectar con MySQL (api/health.php)',
      };
    }
    return {
      success: true,
      productsCount: Number(data.productsCount) || 0,
      categoriesCount: Number(data.categoriesCount) || 0,
      databaseId: String(data.databaseId || 'mysql'),
    };
  } catch (err: any) {
    return {
      success: false,
      productsCount: 0,
      categoriesCount: 0,
      databaseId: 'mysql',
      error: err?.message || 'Sin conexión con la API PHP/MySQL',
    };
  }
}

// =========================================================================
// PRODUCTS
// =========================================================================
export async function mysqlFetchProducts(): Promise<Product[]> {
  try {
    const { ok, status, data } = await apiRequest<{ data?: Product[] }>('productos.php');
    if (!ok || !Array.isArray(data.data)) {
      console.error(`[MySQL] Error cargando productos (HTTP ${status}):`, data?.error || data);
      return [];
    }
    return data.data;
  } catch (err) {
    console.error('[MySQL] Sin conexión al cargar productos:', err);
    return [];
  }
}

export async function mysqlSaveProduct(product: Product): Promise<{ success: boolean; error?: string }> {
  try {
    const { ok, data } = await apiRequest('productos.php', {
      method: 'POST',
      body: JSON.stringify(product),
    }, true);
    if (!ok || !data.success) {
      return { success: false, error: data.error || 'Error guardando producto en MySQL' };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || String(err) };
  }
}

export async function mysqlUpdateProduct(productId: string, updates: Partial<Product>): Promise<{ success: boolean; error?: string }> {
  try {
    const { ok, data } = await apiRequest(`productos.php?id=${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }, true);
    if (!ok || !data.success) {
      return { success: false, error: data.error || 'Error actualizando producto en MySQL' };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || String(err) };
  }
}

export async function mysqlDeleteProduct(productId: string): Promise<boolean> {
  try {
    const { ok, data } = await apiRequest(`productos.php?id=${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    }, true);
    return ok && Boolean(data.success);
  } catch {
    return false;
  }
}

export async function mysqlDeleteProductsByName(nameQuery: string): Promise<{ deletedCount: number; deletedIds: string[] }> {
  try {
    const { ok, data } = await apiRequest<{ deletedCount?: number; deletedIds?: string[] }>(
      `productos.php?query=${encodeURIComponent(nameQuery)}`,
      { method: 'DELETE' },
      true
    );
    if (!ok) return { deletedCount: 0, deletedIds: [] };
    return {
      deletedCount: Number(data.deletedCount) || 0,
      deletedIds: Array.isArray(data.deletedIds) ? data.deletedIds : [],
    };
  } catch {
    return { deletedCount: 0, deletedIds: [] };
  }
}

export function mysqlSubscribeProducts(onUpdate: (products: Product[]) => void): () => void {
  let active = true;
  const load = async () => {
    const list = await mysqlFetchProducts();
    if (active) onUpdate(list);
  };
  load();
  const timer = window.setInterval(load, 25000);
  return () => {
    active = false;
    window.clearInterval(timer);
  };
}

// =========================================================================
// CATEGORIES
// =========================================================================
export async function mysqlFetchCategories(): Promise<Category[]> {
  try {
    const { ok, data } = await apiRequest<{ data?: Category[] }>('categorias.php');
    if (!ok || !Array.isArray(data.data)) return [];
    return data.data;
  } catch {
    return [];
  }
}

export async function mysqlSaveCategory(cat: Category): Promise<boolean> {
  try {
    const { ok, data } = await apiRequest('categorias.php', {
      method: 'POST',
      body: JSON.stringify(cat),
    }, true);
    return ok && Boolean(data.success);
  } catch {
    return false;
  }
}

export async function mysqlDeleteCategory(categoryId: string): Promise<boolean> {
  try {
    const { ok, data } = await apiRequest(`categorias.php?id=${encodeURIComponent(categoryId)}`, {
      method: 'DELETE',
    }, true);
    return ok && Boolean(data.success);
  } catch {
    return false;
  }
}

export function mysqlSubscribeCategories(onUpdate: (categories: Category[]) => void): () => void {
  let active = true;
  const load = async () => {
    const list = await mysqlFetchCategories();
    if (active) onUpdate(list);
  };
  load();
  const timer = window.setInterval(load, 30000);
  return () => {
    active = false;
    window.clearInterval(timer);
  };
}

// =========================================================================
// ORDERS
// =========================================================================
export async function mysqlSaveOrder(order: OrderDetails): Promise<string | null> {
  try {
    const payload = {
      orderNumber: order.orderNumber,
      customer: {
        fullName: order.customer.fullName,
        phone: order.customer.phone,
        email: order.customer.email,
        dni: order.customer.dni,
        deliveryMethod: order.customer.deliveryMethod,
        street: order.customer.street || '',
        number: order.customer.number || '',
        floorApt: order.customer.floorApt || '',
        neighborhood: order.customer.neighborhood || '',
        city: order.customer.city || '',
        postalCode: order.customer.postalCode || '',
        orderNotes: order.customer.orderNotes || '',
      },
      items: order.items.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        color: item.selectedColor?.name || 'Estándar',
        colorHex: item.selectedColor?.hex || '#EA580C',
        customNotes: item.customNotes || '',
        category: item.product.category,
      })),
      subtotal: order.subtotal,
      discount: order.discount,
      shippingCost: order.shippingCost,
      total: order.total,
      paymentMethod: order.paymentMethod,
      clientTimestamp: order.date || new Date().toISOString(),
    };
    const { ok, status, data } = await apiRequest<{ id?: string }>('ordenes.php', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!ok || !data.success) {
      console.error(`[MySQL] Error guardando orden #${order.orderNumber} (HTTP ${status}):`, data?.error || data);
      return null;
    }
    return data.id || null;
  } catch (err) {
    console.error(`[MySQL] Sin conexión al guardar orden #${order.orderNumber}:`, err);
    return null;
  }
}

export async function mysqlFetchOrderByNumber(orderNumber: string): Promise<any | null> {
  try {
    const { ok, data } = await apiRequest<{ data?: any | null }>(
      `ordenes.php?orderNumber=${encodeURIComponent(orderNumber)}`
    );
    return ok && data.success ? data.data || null : null;
  } catch {
    return null;
  }
}

export async function mysqlFetchOrders(): Promise<FirestoreOrder[]> {
  try {
    const { ok, data } = await apiRequest<{ data?: FirestoreOrder[] }>('ordenes.php', {}, true);
    return ok && Array.isArray(data.data) ? data.data : [];
  } catch {
    return [];
  }
}

export function mysqlSubscribeOrders(onUpdate: (orders: FirestoreOrder[]) => void): () => void {
  let active = true;
  const load = async () => {
    const list = await mysqlFetchOrders();
    if (active) onUpdate(list);
  };
  load();
  const timer = window.setInterval(load, 15000);
  return () => {
    active = false;
    window.clearInterval(timer);
  };
}

export async function mysqlUpdateOrderStatus(
  orderId: string,
  status: 'pendiente' | 'en_produccion' | 'enviado' | 'entregado'
): Promise<{ success: boolean; error?: string }> {
  try {
    const { ok, data } = await apiRequest(`ordenes.php?id=${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }, true);
    return ok && data.success
      ? { success: true }
      : { success: false, error: data.error || 'No se pudo actualizar el estado' };
  } catch (err: any) {
    return { success: false, error: err?.message || String(err) };
  }
}

export async function mysqlDeleteOrder(orderId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { ok, data } = await apiRequest(`ordenes.php?id=${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
    }, true);
    return ok && data.success
      ? { success: true }
      : { success: false, error: data.error || 'No se pudo eliminar la orden' };
  } catch (err: any) {
    return { success: false, error: err?.message || String(err) };
  }
}

// =========================================================================
// CUSTOM QUOTES, REVIEWS, CONTACT, SUBSCRIBERS
// =========================================================================
export async function mysqlSaveCustomQuote(quote: CustomQuoteData): Promise<string | null> {
  try {
    const { ok, data } = await apiRequest<{ id?: string }>('cotizaciones.php', {
      method: 'POST',
      body: JSON.stringify(quote),
    });
    return ok && data.success ? data.id || null : null;
  } catch {
    return null;
  }
}

export async function mysqlFetchCustomQuoteById(quoteId: string): Promise<(CustomQuoteData & { id: string }) | null> {
  try {
    const { ok, data } = await apiRequest<{ data?: (CustomQuoteData & { id: string }) | null }>(
      `cotizaciones.php?id=${encodeURIComponent(quoteId)}`
    );
    return ok && data.success ? data.data || null : null;
  } catch {
    return null;
  }
}

export async function mysqlSaveContactMessage(contact: ContactMessageData): Promise<string | null> {
  try {
    const { ok, data } = await apiRequest<{ id?: string }>('contacto.php', {
      method: 'POST',
      body: JSON.stringify(contact),
    });
    return ok && data.success ? data.id || null : null;
  } catch {
    return null;
  }
}

export async function mysqlSaveReview(review: Omit<Testimonial, 'id'>): Promise<string | null> {
  try {
    const { ok, data } = await apiRequest<{ id?: string }>('resenas.php', {
      method: 'POST',
      body: JSON.stringify(review),
    });
    return ok && data.success ? data.id || null : null;
  } catch {
    return null;
  }
}

export function mysqlSubscribeReviews(onUpdate: (reviews: Testimonial[]) => void): () => void {
  let active = true;
  const load = async () => {
    try {
      const { ok, data } = await apiRequest<{ data?: Testimonial[] }>('resenas.php');
      if (active && ok && Array.isArray(data.data)) {
        onUpdate(data.data);
      }
    } catch {
      // Keep existing UI reviews on error
    }
  };
  load();
  const timer = window.setInterval(load, 45000);
  return () => {
    active = false;
    window.clearInterval(timer);
  };
}

export async function mysqlSaveSubscriber(email: string): Promise<boolean> {
  try {
    const { ok, data } = await apiRequest('suscriptores.php', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return ok && Boolean(data.success);
  } catch {
    return false;
  }
}

// =========================================================================
// FILE UPLOAD
// =========================================================================
export async function mysqlUploadFile(
  file: File,
  folder: 'products' | 'quotes'
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const { ok, data } = await apiRequest<{ url?: string }>(
      'upload.php',
      { method: 'POST', body: formData },
      folder === 'products'
    );
    if (!ok || !data.success || !data.url) {
      return { success: false, error: data.error || 'Error subiendo archivo' };
    }
    return { success: true, url: data.url };
  } catch (err: any) {
    return { success: false, error: err?.message || String(err) };
  }
}
