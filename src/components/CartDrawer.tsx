import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Tag, 
  Truck, 
  Store,
  Check, 
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  ChevronDown,
  Hash,
  ArrowUpRight,
  ArrowLeft,
  Loader2
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { WhatsAppIcon } from './WhatsAppIcon';
import { CartItem, OrderDetails } from '../types';
import { saveOrderToFirestore } from '../services/db';

const createOrderCode = () => `TH-${Math.floor(100000 + Math.random() * 900000)}`;

export const CartDrawer: React.FC = () => {
  const { 
    isCartOpen, 
    setIsCartOpen, 
    cart, 
    updateQuantity, 
    removeFromCart, 
    clearCart,
    restoreCart,
    subtotal, 
    discount, 
    appliedCoupon, 
    applyCoupon, 
    removeCoupon,
    selectedShipping,
    setSelectedShipping,
    whatsappNumber,
    addToast,
    isCartDisabled
  } = useCart();

  const estimatedTotal = Math.max(0, subtotal - discount);

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [orderSentSuccess, setOrderSentSuccess] = useState(false);
  const [recentlyClearedItems, setRecentlyClearedItems] = useState<CartItem[]>([]);
  const [draftOrderNumber, setDraftOrderNumber] = useState<string>(() => createOrderCode());
  const [lastOrderNumber, setLastOrderNumber] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [lastOrderSaved, setLastOrderSaved] = useState<boolean | null>(null);
  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState<string>('');

  // Datos y entrega state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  const closeCart = () => {
    setIsCartOpen(false);
    setShowClearConfirm(false);
    setOrderSentSuccess(false);
  };

  useEffect(() => {
    if (!isCartOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeCart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartOpen]);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const success = applyCoupon(couponInput);
    if (success) {
      setCouponInput('');
      setCouponError(false);
    } else {
      setCouponError(true);
    }
  };

  const handleManualClearCart = () => {
    if (cart.length === 0) return;
    setRecentlyClearedItems([...cart]);
    clearCart();
    setShowClearConfirm(false);
    addToast('El carrito se ha vaciado correctamente', 'info');
  };

  const handleRestoreCart = () => {
    if (recentlyClearedItems.length > 0) {
      restoreCart(recentlyClearedItems);
      setRecentlyClearedItems([]);
      setOrderSentSuccess(false);
    }
  };

  const handleWhatsAppCartOrder = async () => {
    if (cart.length === 0 || isSubmittingOrder) return;

    if (!customerName.trim()) {
      addToast('Por favor ingresá tu nombre y apellido', 'warning');
      return;
    }
    if (!customerPhone.trim()) {
      addToast('Por favor ingresá tu número de WhatsApp', 'warning');
      return;
    }
    if (selectedShipping !== 'retiro_taller' && !deliveryAddress.trim()) {
      addToast('Por favor ingresá tu dirección de entrega', 'warning');
      return;
    }
    if (!paymentMethod) {
      addToast('Por favor elegí un método de pago', 'warning');
      return;
    }

    // Save snapshot of items in case user wants to restore
    const itemsSnapshot = [...cart];
    setRecentlyClearedItems(itemsSnapshot);

    const orderNumber = draftOrderNumber;
    const isRetiro = selectedShipping === 'retiro_taller';
    const shippingLabel = isRetiro ? 'Retiro (Coordinamos por WhatsApp)' : 'Domicilio (A coordinar)';

    const phone = whatsappNumber || '5491126718294';
    let msg = `¡Hola Thunder 3D! 👋 Quiero confirmar el siguiente pedido de mi carrito:\n\n`;
    msg += `🔖 *ID de Orden:* #${orderNumber}\n\n`;
    
    cart.forEach((item, index) => {
      msg += `*#${index + 1}* 📦 *${item.quantity}x ${item.product.name}*\n`;
      msg += `   🆔 ID Producto: ${item.product.id}\n`;
      if (item.selectedColor) {
        msg += `   🎨 Color: ${item.selectedColor.name}\n`;
      }
      msg += `   💵 Precio: $${(item.product.price * item.quantity).toLocaleString('es-AR')}\n\n`;
    });

    msg += `------------------------------\n`;
    msg += `Subtotal con precios publicados: $${subtotal.toLocaleString('es-AR')}\n`;
    if (discount > 0) {
      msg += `Descuento (${appliedCoupon?.code}): -$${discount.toLocaleString('es-AR')}\n`;
    }
    msg += `Envío / Modalidad: ${shippingLabel}\n`;
    msg += `💰 *Total Estimado: $${estimatedTotal.toLocaleString('es-AR')}*\n\n`;

    msg += `*Datos y entrega:*\n`;
    msg += `👤 Nombre y apellido: ${customerName.trim()}\n`;
    msg += `📱 WhatsApp: ${customerPhone.trim()}\n`;
    msg += `🚚 Modalidad: ${isRetiro ? 'Retiro' : 'Domicilio'}\n`;
    if (!isRetiro) {
      msg += `📍 Dirección: ${deliveryAddress.trim()}\n`;
    }
    msg += `💳 Método de pago: ${paymentMethod}\n`;
    if (orderNotes.trim()) {
      msg += `📝 Aclaraciones: ${orderNotes.trim()}\n`;
    }
    msg += `\n¡Muchas gracias!`;

    const newOrder: OrderDetails = {
      orderNumber,
      date: new Date().toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      items: itemsSnapshot,
      customer: {
        fullName: customerName.trim(),
        email: '',
        phone: customerPhone.trim(),
        dni: '',
        street: isRetiro ? '' : deliveryAddress.trim(),
        number: '',
        neighborhood: '',
        city: '',
        postalCode: '',
        deliveryMethod: selectedShipping,
        paymentMethod: paymentMethod === 'Efectivo' ? 'efectivo' : paymentMethod === 'Transferencia bancaria' ? 'transferencia' : 'mercadopago',
        orderNotes: orderNotes.trim()
      },
      subtotal,
      discount,
      shippingCost: 0,
      total: estimatedTotal,
      paymentMethod,
      status: 'en_produccion'
    };

    setIsSubmittingOrder(true);
    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    setLastWhatsAppUrl(waUrl);

    // Open blank window synchronously inside click handler so popup blockers don't block WhatsApp after await
    const waWindow = window.open('', '_blank');

    let savedOrderId: string | null = null;
    try {
      savedOrderId = await saveOrderToFirestore(newOrder);
    } catch (err) {
      console.warn('No se pudo guardar la orden del carrito en la base de datos:', err);
      savedOrderId = null;
    } finally {
      setIsSubmittingOrder(false);
    }

    const wasSaved = Boolean(savedOrderId);
    setLastOrderSaved(wasSaved);

    // 1. Navigate to WhatsApp with formatted order message
    if (waWindow && !waWindow.closed) {
      waWindow.location.href = waUrl;
    } else {
      window.open(waUrl, '_blank');
    }

    // 2. Clear cart immediately as requested
    clearCart();

    // 3. Set order success state and notify user accurately
    setLastOrderNumber(orderNumber);
    setDraftOrderNumber(createOrderCode());
    setOrderSentSuccess(true);

    if (wasSaved) {
      addToast(`¡Pedido #${orderNumber} guardado y enviado por WhatsApp!`, 'success');
    } else {
      addToast(`No se pudo guardar la orden #${orderNumber} en la base de datos. Igual abrimos WhatsApp para que no pierdas el pedido.`, 'warning');
    }
  };

  if (isCartDisabled) {
    return null;
  }

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          />

          {/* Lateral Bento Drawer */}
          <div className="fixed inset-y-0 right-0 w-full sm:w-auto sm:max-w-full flex justify-end pointer-events-none">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              role="dialog"
              aria-modal="true"
              aria-label="Tu Carrito"
              className="pointer-events-auto w-full sm:w-screen sm:max-w-md h-full max-h-[100dvh] bg-[#FDFCF0] sm:border-l border-[#E5E3D8] shadow-2xl flex flex-col overflow-hidden"
            >
              
              {/* Drawer Header */}
              <div className="shrink-0 p-3.5 sm:p-5 border-b border-[#EAE7DC] bg-white">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-2xl bg-[#FF6B2B]/10 text-[#FF6B2B] flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-black font-['Outfit'] text-[#111111] leading-tight">
                        Tu Carrito
                      </h2>
                      <span className="text-[11px] text-neutral-400 font-bold uppercase flex items-center gap-1.5 flex-wrap">
                        <span>{cart.length} {cart.length === 1 ? 'producto' : 'productos'}</span>
                        {cart.length > 0 && (
                          <span className="font-mono text-[#FF6B2B] bg-[#FF6B2B]/10 px-1.5 py-0.5 rounded-md text-[10px]">
                            #{draftOrderNumber}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Botón para vaciar carrito manualmente */}
                    {cart.length > 0 && !showClearConfirm && (
                      <button
                        type="button"
                        id="empty-cart-button"
                        onClick={() => setShowClearConfirm(true)}
                        className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Vaciar todo el carrito"
                        aria-label="Vaciar todo el carrito"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="text-[11px] hidden sm:inline">Vaciar</span>
                      </button>
                    )}

                    {/* Botón cerrar bien visible */}
                    <button
                      type="button"
                      id="close-cart-drawer-button"
                      onClick={closeCart}
                      className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-neutral-100 hover:bg-neutral-200 active:scale-95 text-[#111111] border border-[#E5E3D8] transition-all cursor-pointer"
                      title="Cerrar carrito"
                      aria-label="Cerrar carrito"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Acceso rápido siempre visible para volver al catálogo en celular */}
                {cart.length > 0 && !orderSentSuccess && (
                  <button
                    type="button"
                    id="continue-shopping-cart-button"
                    onClick={closeCart}
                    className="mt-2.5 w-full py-2 px-3 rounded-xl bg-[#FDFCF0] hover:bg-[#F5F2E4] active:scale-[0.99] border border-[#E5E3D8] text-[#111111] text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#FF6B2B]" />
                    <span>Seguir viendo productos</span>
                  </button>
                )}

                {/* Banner de confirmación para vaciar el carrito */}
                {showClearConfirm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs"
                  >
                    <div className="flex items-center gap-2 mb-2 font-black">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>¿Deseas vaciar todos los productos del carrito?</span>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setShowClearConfirm(false)}
                        className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-neutral-700 hover:bg-neutral-50 text-[11px] font-bold cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        id="confirm-empty-cart-button"
                        onClick={handleManualClearCart}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black cursor-pointer shadow-xs"
                      >
                        Sí, vaciar carrito
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Cart Body */}
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-4 sm:p-5 space-y-3.5">
                
                {/* 1. VISTA DE ÉXITO LUEGO DE ENVIAR POR WHATSAPP */}
                {orderSentSuccess && cart.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8 px-2 flex flex-col items-center justify-center h-full"
                  >
                    <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 shadow-sm">
                      <CheckCircle2 className="w-9 h-9" />
                    </div>

                    <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-2 inline-block">
                      ¡Pedido Enviado por WhatsApp!
                    </span>

                    {lastOrderNumber && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FDFCF0] border border-[#E5E3D8] text-xs font-black font-mono text-[#111111] mb-2">
                        <Hash className="w-3.5 h-3.5 text-[#FF6B2B]" />
                        <span>ID de Orden: #{lastOrderNumber}</span>
                      </div>
                    )}

                    <h3 className="text-xl font-black font-['Outfit'] text-[#111111] mb-2">
                      El carrito se vació exitosamente
                    </h3>

                    <p className="text-xs text-neutral-600 mb-3 max-w-xs leading-relaxed">
                      Tu pedido fue transferido a WhatsApp con todos los detalles. Limpiamos tu compra del carrito para que quede listo para tu próximo pedido.
                    </p>

                    {lastOrderSaved === true && (
                      <div className="mb-4 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Orden registrada en la base de datos</span>
                      </div>
                    )}

                    {lastOrderSaved === false && (
                      <div className="mb-4 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold flex items-start gap-1.5 text-left max-w-xs">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>No se pudo guardar automáticamente en la base de datos. Verificá que el pedido se haya enviado por WhatsApp.</span>
                      </div>
                    )}

                    {/* Resumen de lo enviado */}
                    {recentlyClearedItems.length > 0 && (
                      <div className="w-full bg-white rounded-2xl p-3.5 border border-[#E5E3D8] text-left text-xs mb-6 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-neutral-400">
                          <span>Resumen del pedido ({recentlyClearedItems.length} {recentlyClearedItems.length === 1 ? 'ítem' : 'ítems'}):</span>
                          {lastOrderNumber && <span className="font-mono text-[#FF6B2B]">#{lastOrderNumber}</span>}
                        </div>
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {recentlyClearedItems.map((item, idx) => (
                            <div key={idx} className="flex items-start justify-between text-neutral-800 gap-2">
                              <div className="min-w-0">
                                <span className="font-bold block truncate text-[11px]">
                                  #{idx + 1} · {item.quantity}x {item.product.name} ({item.selectedColor.name})
                                </span>
                                <span className="font-mono text-[10px] text-neutral-400 block truncate">
                                  ID: {item.product.id}
                                </span>
                              </div>
                              <span className="font-mono text-[11px] text-[#FF6B2B] font-black ml-2 shrink-0">
                                ${(item.product.price * item.quantity).toLocaleString('es-AR')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Acciones post-envío */}
                    <div className="w-full space-y-2.5">
                      {lastWhatsAppUrl && (
                        <a
                          href={lastWhatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-3 rounded-2xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-black text-xs uppercase tracking-wider transition-colors shadow-md flex items-center justify-center gap-2"
                        >
                          <WhatsAppIcon className="w-4 h-4 fill-white shrink-0" />
                          <span>Abrir WhatsApp de nuevo</span>
                        </a>
                      )}

                      <button
                        onClick={() => {
                          setOrderSentSuccess(false);
                          setIsCartOpen(false);
                        }}
                        className="w-full py-3.5 rounded-2xl bg-[#111111] hover:bg-[#FF6B2B] text-white font-black text-xs uppercase tracking-wider transition-colors shadow-md cursor-pointer"
                      >
                        Aceptar y seguir explorando
                      </button>

                      {recentlyClearedItems.length > 0 && (
                        <button
                          onClick={handleRestoreCart}
                          className="w-full py-2.5 rounded-xl border border-[#E5E3D8] bg-white hover:bg-[#FDFCF0] text-neutral-700 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-neutral-500" />
                          <span>¿Hubo un error? Deshacer y recuperar productos</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                ) : cart.length > 0 ? (
                  // 2. LISTA DE PRODUCTOS + 02 DATOS Y ENTREGA
                  <div className="space-y-4">
                    <div className="space-y-3">
                      {cart.map((item, index) => (
                        <div
                          key={`${item.product.id}-${item.selectedColor.name}`}
                          className="bg-white rounded-3xl p-4 border border-[#E5E3D8] shadow-xs flex gap-3.5 items-center relative group"
                        >
                          {/* Product Image */}
                          <div className="w-16 h-16 rounded-2xl bg-[#FDFCF0] border border-[#E5E3D8] overflow-hidden shrink-0 aspect-square">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <span className="text-[10px] font-black font-mono text-[#FF6B2B] bg-[#FF6B2B]/10 px-1.5 py-0.5 rounded-md shrink-0">
                                    #{index + 1}
                                  </span>
                                  <span className="text-[10px] font-mono text-neutral-400 truncate" title={`ID: ${item.product.id}`}>
                                    ID: {item.product.id}
                                  </span>
                                </div>
                                <h3 className="text-xs sm:text-sm font-black font-['Outfit'] text-[#111111] truncate">
                                  {item.product.name}
                                </h3>
                              </div>
                              <button
                                onClick={() => removeFromCart(item.product.id, item.selectedColor.name)}
                                className="text-neutral-400 hover:text-rose-500 transition-colors p-1 cursor-pointer shrink-0"
                                title="Eliminar producto"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Color & Material badge */}
                            <div className="flex items-center gap-2 my-1 text-[11px] text-neutral-500 font-medium">
                              <span className="flex items-center gap-1 font-bold">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-neutral-300 inline-block"
                                  style={{ backgroundColor: item.selectedColor.hex }}
                                />
                                {item.selectedColor.name}
                              </span>
                              <span>•</span>
                              <span>{item.product.printMaterial}</span>
                            </div>

                            {/* Price & Quantity Controls */}
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center border border-[#E5E3D8] rounded-xl bg-[#FDFCF0] overflow-hidden">
                                <button
                                  onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedColor.name)}
                                  className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:bg-[#E5E3D8] active:scale-95 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center text-xs font-black text-[#111111]">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedColor.name)}
                                  className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:bg-[#E5E3D8] active:scale-95 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="text-right">
                                <div className="text-sm font-black font-['Outfit'] text-[#111111]">
                                  ${(item.product.price * item.quantity).toLocaleString('es-AR')}
                                </div>
                                {item.quantity > 1 && (
                                  <div className="text-[10px] text-neutral-400">
                                    (${item.product.price.toLocaleString('es-AR')} c/u)
                                  </div>
                                )}
                              </div>
                            </div>

                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 02 Datos y entrega */}
                    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#E5E3D8] shadow-xs space-y-4">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-[#EAE7DC]">
                        <span className="text-[11px] font-black text-[#FF6B2B] font-mono">02</span>
                        <h3 className="text-sm font-black font-['Outfit'] text-[#111111]">
                          Datos y entrega
                        </h3>
                      </div>

                      {/* Nombre y apellido */}
                      <div className="space-y-1">
                        <label htmlFor="cart-customer-name" className="block text-xs font-bold text-[#111111]">
                          Nombre y apellido
                        </label>
                        <input
                          id="cart-customer-name"
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Ingresá tu nombre"
                          className="w-full bg-white border border-[#E5E3D8] rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/15 transition-all"
                        />
                      </div>

                      {/* Número de WhatsApp */}
                      <div className="space-y-1">
                        <label htmlFor="cart-customer-phone" className="block text-xs font-bold text-[#111111]">
                          Número de WhatsApp
                        </label>
                        <input
                          id="cart-customer-phone"
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="Ingresá tu número con característica"
                          className="w-full bg-white border border-[#E5E3D8] rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/15 transition-all"
                        />
                      </div>

                      {/* Modalidad: Domicilio o Retiro */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#111111]">
                          Modalidad
                        </label>
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setSelectedShipping('caba_express')}
                            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                              selectedShipping !== 'retiro_taller'
                                ? 'border-[#FF6B2B] bg-[#FF6B2B]/5 ring-1 ring-[#FF6B2B]/30'
                                : 'border-[#E5E3D8] bg-white hover:border-neutral-300'
                            }`}
                          >
                            <Truck className={`w-4 h-4 mt-0.5 shrink-0 ${selectedShipping !== 'retiro_taller' ? 'text-[#FF6B2B]' : 'text-neutral-400'}`} />
                            <div className="min-w-0">
                              <div className="text-xs font-black text-[#111111] leading-tight">
                                Domicilio
                              </div>
                              <div className="text-[10px] text-neutral-500 leading-tight mt-0.5">
                                Lo llevamos a tu dirección
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedShipping('retiro_taller')}
                            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                              selectedShipping === 'retiro_taller'
                                ? 'border-[#FF6B2B] bg-[#FF6B2B]/5 ring-1 ring-[#FF6B2B]/30'
                                : 'border-[#E5E3D8] bg-white hover:border-neutral-300'
                            }`}
                          >
                            <Store className={`w-4 h-4 mt-0.5 shrink-0 ${selectedShipping === 'retiro_taller' ? 'text-[#FF6B2B]' : 'text-neutral-400'}`} />
                            <div className="min-w-0">
                              <div className="text-xs font-black text-[#111111] leading-tight">
                                Retiro
                              </div>
                              <div className="text-[10px] text-neutral-500 leading-tight mt-0.5">
                                Coordinamos por WhatsApp
                              </div>
                            </div>
                          </button>
                        </div>
                      </div>

                      {/* Dirección de entrega (solo si elige Domicilio) */}
                      {selectedShipping !== 'retiro_taller' && (
                        <div className="space-y-1">
                          <label htmlFor="cart-delivery-address" className="block text-xs font-bold text-[#111111]">
                            Dirección de entrega
                          </label>
                          <input
                            id="cart-delivery-address"
                            type="text"
                            value={deliveryAddress}
                            onChange={(e) => setDeliveryAddress(e.target.value)}
                            placeholder="Calle, número y localidad"
                            className="w-full bg-white border border-[#E5E3D8] rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/15 transition-all"
                          />
                        </div>
                      )}

                      {/* Método de pago */}
                      <div className="space-y-1">
                        <label htmlFor="cart-payment-method" className="block text-xs font-bold text-[#111111]">
                          Método de pago
                        </label>
                        <p className="text-[11px] text-neutral-500">
                          Se coordina por WhatsApp. Elegí una opción:
                        </p>
                        <div className="relative">
                          <select
                            id="cart-payment-method"
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className={`w-full appearance-none bg-white border border-[#E5E3D8] rounded-xl pl-3.5 pr-9 py-2.5 text-xs font-bold focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/15 transition-all cursor-pointer ${
                              paymentMethod ? 'text-[#111111]' : 'text-neutral-500'
                            }`}
                          >
                            <option value="">Elegí efectivo o transferencia</option>
                            <option value="Efectivo">Efectivo</option>
                            <option value="Transferencia bancaria">Transferencia bancaria</option>
                            <option value="Mercado Pago">Mercado Pago</option>
                          </select>
                          <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>

                      {/* ¿Querés aclarar algo? */}
                      <div className="space-y-1">
                        <label htmlFor="cart-order-notes" className="block text-xs font-bold text-[#111111]">
                          ¿Querés aclarar algo?
                        </label>
                        <textarea
                          id="cart-order-notes"
                          rows={2}
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          placeholder="Horario, piso, timbre o indicaciones..."
                          className="w-full bg-white border border-[#E5E3D8] rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#111111] placeholder-neutral-400 focus:outline-none focus:border-[#FF6B2B] focus:ring-2 focus:ring-[#FF6B2B]/15 transition-all resize-none"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  // 3. CARRITO VACÍO ESTÁNDAR
                  <div className="text-center py-16 px-4">
                    <div className="w-16 h-16 rounded-3xl bg-[#FF6B2B]/10 text-[#FF6B2B] flex items-center justify-center mx-auto mb-4">
                      <ShoppingBag className="w-8 h-8" />
                    </div>
                    <h3 className="text-base font-black font-['Outfit'] text-[#111111] mb-1">
                      Tu carrito está vacío
                    </h3>
                    <p className="text-xs text-neutral-500 mb-6 max-w-xs mx-auto">
                      ¡Agregá productos de nuestro catálogo 3D o configurá un pedido personalizado!
                    </p>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="px-5 py-2.5 rounded-2xl bg-[#111111] text-white text-xs font-black uppercase tracking-wider hover:bg-[#FF6B2B] transition-colors cursor-pointer"
                    >
                      Explorar productos
                    </button>
                  </div>
                )}
              </div>

              {/* Drawer Footer & Calculations */}
              {cart.length > 0 && (
                <div className="shrink-0 p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:p-5 border-t border-[#EAE7DC] bg-white space-y-2.5 sm:space-y-4">
                  
                  {/* Coupon Form */}
                  <div>
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                        <div className="flex items-center gap-2 font-bold">
                          <Tag className="w-4 h-4 text-emerald-600" />
                          <span>Cupón "{appliedCoupon.code}" aplicado (-{appliedCoupon.percent}%)</span>
                        </div>
                        <button
                          onClick={removeCoupon}
                          className="text-xs text-rose-600 font-bold hover:underline cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            aria-label="Cupón de descuento"
                            placeholder=""
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value)}
                            className="w-full bg-white border border-[#E5E3D8] rounded-xl pl-9 pr-3 py-2 text-xs font-bold uppercase placeholder:normal-case placeholder-neutral-400 focus:outline-none focus:border-[#FF6B2B]"
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-black uppercase tracking-wider hover:bg-[#FF6B2B] transition-colors cursor-pointer"
                        >
                          Aplicar
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Summary Lines */}
                  <div className="space-y-1.5 text-xs pt-2 border-t border-[#EAE7DC]">
                    <div className="flex justify-between text-neutral-600">
                      <span>Subtotal con precios publicados</span>
                      <span className="font-bold text-[#111111]">${subtotal.toLocaleString('es-AR')}</span>
                    </div>

                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-600 font-bold">
                        <span>Descuento ({appliedCoupon?.code})</span>
                        <span>-${discount.toLocaleString('es-AR')}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-neutral-600">
                      <span>Envío</span>
                      <span className="font-bold text-[#111111]">A coordinar</span>
                    </div>

                    <div className="pt-2.5 border-t border-[#EAE7DC] space-y-1">
                      <div className="flex items-baseline justify-between font-black font-['Outfit'] text-[#111111]">
                        <span className="text-base">Total estimado</span>
                        <span className="text-xl text-[#FF6B2B] font-black">
                          ${estimatedTotal.toLocaleString('es-AR')}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-snug font-normal">
                        Los productos sin precio definitivo, el costo de envío y la forma de pago final se coordinan por WhatsApp.
                      </p>
                    </div>
                  </div>

                  {/* Action Button: Finalizar Pedido / Enviar por WhatsApp */}
                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      id="cart-whatsapp-order-btn"
                      onClick={handleWhatsAppCartOrder}
                      disabled={isSubmittingOrder}
                      className="w-full px-4 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20ba5a] disabled:opacity-70 disabled:cursor-wait text-white transition-all shadow-lg shadow-[#25D366]/25 active:scale-98 flex items-center justify-between gap-3 cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isSubmittingOrder ? (
                          <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                        ) : (
                          <WhatsAppIcon className="w-5 h-5 fill-white shrink-0" />
                        )}
                        <div>
                          <div className="text-[10px] font-black uppercase tracking-wider opacity-90 leading-tight">
                            {isSubmittingOrder ? 'Guardando orden...' : 'Finalizar pedido'}
                          </div>
                          <div className="text-sm font-black leading-tight">
                            {isSubmittingOrder ? 'Registrando pedido' : 'Enviar por WhatsApp'}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-5 h-5 shrink-0" />
                    </button>

                    <div className="flex items-start gap-2 text-[11px] text-neutral-500 font-medium pt-0.5 leading-snug">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <div>No se realiza ningún pago en esta página.</div>
                        <div>Confirmás todo directamente con Thunder 3D.</div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
