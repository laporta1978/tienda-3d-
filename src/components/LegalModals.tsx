import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  RotateCcw,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  ArrowUpRight,
  Mail,
} from 'lucide-react';
import { saveContactMessageToFirestore } from '../services/db';
import { useCart } from '../context/CartContext';
import { WhatsAppIcon } from './WhatsAppIcon';

export type LegalModalType = 'arrepentimiento' | 'terminos' | 'privacidad' | null;

interface LegalModalsProps {
  activeModal: LegalModalType;
  onClose: () => void;
  onSwitchModal?: (modal: LegalModalType) => void;
}

const CONTACT_EMAIL = 'thunderimpresiones@gmail.com';
const createClaimCode = () => `ARR-${Math.floor(100000 + Math.random() * 900000)}`;

export const LegalModals: React.FC<LegalModalsProps> = ({ activeModal, onClose, onSwitchModal }) => {
  const { whatsappNumber, addToast } = useCart();
  const phone = whatsappNumber || '5491126718294';

  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [claimCode, setClaimCode] = useState<string | null>(null);

  useEffect(() => {
    if (!activeModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeModal, onClose]);

  useEffect(() => {
    if (!activeModal) {
      setClaimCode(null);
      setIsSubmitting(false);
    }
  }, [activeModal]);

  const handleSubmitRevocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !contact.trim()) {
      addToast('Completá tu nombre y un medio de contacto (email o WhatsApp)', 'warning');
      return;
    }

    const code = createClaimCode();
    setIsSubmitting(true);
    try {
      await saveContactMessageToFirestore({
        name: fullName.trim(),
        email: contact.trim(),
        message:
          `[BOTÓN DE ARREPENTIMIENTO] Código: ${code}\n` +
          `N° de Orden: ${orderNumber.trim() || 'No especificado'}\n` +
          `Motivo: ${reason.trim() || 'Sin motivo declarado'}`,
      });
    } catch (err) {
      console.warn('No se pudo registrar el arrepentimiento en la base de datos:', err);
    } finally {
      setIsSubmitting(false);
    }

    setClaimCode(code);
    addToast(`Solicitud registrada con código #${code}`, 'success');
  };

  const whatsappRevocationUrl = claimCode
    ? `https://wa.me/${phone}?text=${encodeURIComponent(
        `¡Hola Thunder 3D! Envío mi solicitud desde el Botón de Arrepentimiento.\n\n` +
          `Código de trámite: #${claimCode}\n` +
          `Nombre: ${fullName.trim()}\n` +
          `Contacto: ${contact.trim()}\n` +
          `${orderNumber.trim() ? `N° de Orden: ${orderNumber.trim()}\n` : ''}` +
          `${reason.trim() ? `Motivo: ${reason.trim()}\n` : ''}`
      )}`
    : '';

  const headerConfig = {
    arrepentimiento: {
      title: 'Botón de arrepentimiento',
      subtitle: 'Ley 24.240 · Resolución 424/2020 (Defensa del Consumidor)',
      icon: RotateCcw,
      badgeClass: 'bg-orange-50 text-[#FF6B2B] border-orange-200',
    },
    terminos: {
      title: 'Términos y condiciones',
      subtitle: 'Thunder 3D Impresiones · República de Mataderos, CABA',
      icon: FileText,
      badgeClass: 'bg-neutral-100 text-[#111111] border-[#E5E3D8]',
    },
    privacidad: {
      title: 'Política de privacidad',
      subtitle: 'Protección de datos personales · Ley 25.326',
      icon: ShieldCheck,
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
  };

  const current = activeModal ? headerConfig[activeModal] : null;
  const Icon = current?.icon;

  return (
    <AnimatePresence>
      {activeModal && current && Icon && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-2xl max-h-[90dvh] bg-[#FDFCF0] rounded-3xl border border-[#E5E3D8] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="shrink-0 px-5 py-4 bg-white border-b border-[#EAE7DC] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 ${current.badgeClass}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-black font-['Outfit'] text-[#111111] leading-tight truncate">
                    {current.title}
                  </h2>
                  <p className="text-[11px] text-neutral-500 font-medium truncate">
                    {current.subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana"
                className="w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 text-[#111111] border border-[#E5E3D8] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4 text-xs sm:text-sm text-neutral-700 leading-relaxed">
              {activeModal === 'arrepentimiento' && (
                <div className="space-y-5 text-xs sm:text-[13px] leading-relaxed text-[#111111]">
                  <div className="bg-[#EAF7F2] border border-[#BDE5D8] rounded-2xl p-4 sm:p-5 space-y-2">
                    <h3 className="text-sm sm:text-base font-black font-['Outfit'] text-[#0B6E5B]">
                      Tenés 10 días para arrepentirte.
                    </h3>
                    <p className="text-neutral-800">
                      Si compraste y cambiaste de opinión, podés cancelar dentro de los 10 días corridos desde que recibiste el producto o desde que hiciste la compra, lo que pase después. No tenés que dar explicaciones y no te cobramos nada por eso.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="text-sm font-black font-['Outfit'] text-[#111111]">
                      Cómo lo hacés
                    </h4>
                    <p className="text-neutral-600">
                      Completá el formulario con tus datos indicando qué compraste:
                    </p>

                    {claimCode ? (
                      <div className="bg-white rounded-2xl border border-emerald-200 p-5 text-center space-y-3">
                        <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h5 className="text-base sm:text-lg font-black font-['Outfit'] text-[#111111]">
                          Solicitud registrada
                        </h5>
                        <div className="inline-block px-3 py-1 rounded-xl bg-[#FDFCF0] border border-[#E5E3D8] font-mono text-xs font-black text-[#FF6B2B]">
                          Código de gestión: #{claimCode}
                        </div>
                        <p className="text-xs text-neutral-600 max-w-md mx-auto">
                          Guardamos tu solicitud. Para agilizar la atención, también podés enviarnos el código por WhatsApp o por correo electrónico.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
                          <a
                            href={whatsappRevocationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black inline-flex items-center justify-center gap-2 transition-colors"
                          >
                            <WhatsAppIcon className="w-4 h-4 fill-white shrink-0" />
                            <span>Confirmar por WhatsApp</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2.5 rounded-xl bg-[#111111] hover:bg-[#FF6B2B] text-white text-xs font-black transition-colors cursor-pointer"
                          >
                            Volver a la tienda
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitRevocation} className="bg-white rounded-2xl border border-[#E5E3D8] p-4 sm:p-5 space-y-3.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="legal-rev-name" className="block text-xs font-bold text-[#111111] mb-1">
                              Nombre y apellido *
                            </label>
                            <input
                              id="legal-rev-name"
                              type="text"
                              required
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder="Tu nombre completo"
                              className="w-full rounded-xl border border-[#E5E3D8] bg-[#FDFCF0] px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#FF6B2B]"
                            />
                          </div>
                          <div>
                            <label htmlFor="legal-rev-contact" className="block text-xs font-bold text-[#111111] mb-1">
                              Email o WhatsApp *
                            </label>
                            <input
                              id="legal-rev-contact"
                              type="text"
                              required
                              value={contact}
                              onChange={(e) => setContact(e.target.value)}
                              placeholder="tu@email.com o 11..."
                              className="w-full rounded-xl border border-[#E5E3D8] bg-[#FDFCF0] px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#FF6B2B]"
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="legal-rev-order" className="block text-xs font-bold text-[#111111] mb-1">
                            Número de orden (opcional)
                          </label>
                          <input
                            id="legal-rev-order"
                            type="text"
                            value={orderNumber}
                            onChange={(e) => setOrderNumber(e.target.value)}
                            placeholder="Ej: #TH-123456"
                            className="w-full rounded-xl border border-[#E5E3D8] bg-[#FDFCF0] px-3 py-2 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#FF6B2B]"
                          />
                        </div>

                        <div>
                          <label htmlFor="legal-rev-reason" className="block text-xs font-bold text-[#111111] mb-1">
                            Motivo o comentario (opcional)
                          </label>
                          <textarea
                            id="legal-rev-reason"
                            rows={2}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Contanos brevemente el motivo de tu solicitud..."
                            className="w-full rounded-xl border border-[#E5E3D8] bg-[#FDFCF0] px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#FF6B2B] resize-none"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                          <a
                            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold text-neutral-500 hover:text-[#FF6B2B] inline-flex items-center gap-1.5"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>{CONTACT_EMAIL}</span>
                          </a>

                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#FF6B2B] disabled:opacity-60 text-white text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            <span>Enviar solicitud</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-black font-['Outfit'] text-[#111111]">
                      Qué pasa después
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-neutral-600">
                      <li>Te devolvemos el dinero por el mismo medio en que pagaste.</li>
                      <li>Si ya recibiste el producto, coordinamos el retiro sin costo para vos.</li>
                      <li>El producto tiene que estar sin usar y en las condiciones en que lo recibiste.</li>
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-sm font-black font-['Outfit'] text-[#111111]">
                      Cuándo no aplica
                    </h4>
                    <p className="text-neutral-600">
                      Por ley, el arrepentimiento no aplica a productos hechos a tu medida o personalizados según tus indicaciones, ni a archivos digitales que ya descargaste. Si tenés dudas sobre tu caso, escribinos igual y lo vemos.
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-[#E5E3D8] text-[11px] text-neutral-500">
                    Este derecho está previsto en el artículo 34 de la Ley 24.240 de Defensa del Consumidor.
                  </div>
                </div>
              )}

              {activeModal === 'terminos' && (
                <div className="space-y-4 text-xs sm:text-[13px] leading-relaxed text-neutral-700">
                  <div className="bg-[#FDFCF0] rounded-2xl border border-[#E5E3D8] p-4 space-y-1 text-xs text-neutral-600">
                    <p className="font-bold text-[#111111]">
                      Última actualización: Diciembre de 2026.
                    </p>
                    <p>
                      Este texto cubre las condiciones reales en las que operamos hoy — lo vamos a revisar con un profesional y a confirmar la denominación formal y la condición fiscal antes de darlo por definitivo.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                      Quiénes somos
                    </h3>
                    <p>
                      <strong>Thunder 3D</strong> es un taller de impresión 3D en CABA, ubicado en Mataderos. Podés contactarnos por WhatsApp al <strong>+{phone}</strong> o por email a{' '}
                      <a
                        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#FF6B2B] hover:underline"
                      >
                        {CONTACT_EMAIL}
                      </a>.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                      Productos y precios
                    </h3>
                    <p>
                      Los precios se muestran en pesos argentinos (ARS) e incluyen impuestos donde corresponda. Al ser piezas impresas bajo pedido, el color o acabado final puede variar levemente respecto a la foto de referencia. Antes de confirmar un pedido siempre coordinamos disponibilidad y precio final por WhatsApp.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                      Medios de pago
                    </h3>
                    <p>
                      Para productos e insumos aceptamos transferencia bancaria; te confirmamos los datos al cerrar el pedido por WhatsApp. El pedido se confirma una vez que acreditamos el pago.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                      Envíos
                    </h3>
                    <p>
                      El costo y el tiempo de envío dependen del destino y se confirman por WhatsApp antes de pagar — no publicamos una tarifa fija porque varía según la zona.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                      Excepciones al derecho de arrepentimiento
                    </h3>
                    <p>
                      La ley exceptúa algunos casos (Código Civil y Comercial, art. 1116), entre ellos los productos confeccionados con las especificaciones del consumidor o claramente personalizados, y las compras para reventa o para usar como insumo de una actividad productiva. Si pedís una pieza hecha a tu medida, te lo aclaramos antes de confirmar el pedido.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                      Diseños, imágenes y propiedad intelectual
                    </h3>
                    <p>
                      Los textos, fotos, videos y la marca de este sitio son de <strong>Thunder 3D</strong>. Si nos pedís imprimir un diseño tuyo o de un tercero, declarás tener derecho a usarlo y reproducirlo; no imprimimos diseños protegidos sin autorización de quien los creó ni objetos prohibidos por la ley.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                      Cambios en el servicio y en estos términos
                    </h3>
                    <p>
                      Podemos actualizar el catálogo, los precios y estos términos. Cada pedido se rige por las condiciones vigentes al momento de confirmarlo por WhatsApp.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                      Ley aplicable y reclamos
                    </h3>
                    <p>
                      Estos términos se rigen por las leyes de la República Argentina y respetan los derechos que la Ley 24.240 de Defensa del Consumidor reconoce a las personas consumidoras, que no se pueden renunciar. Si tenés un problema con una compra, escribinos primero: lo resolvemos por el mismo medio. También podés reclamar ante la autoridad de Defensa del Consumidor desde{' '}
                      <a
                        href="https://www.argentina.gob.ar/produccion/defensadelconsumidor"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#FF6B2B] hover:underline"
                      >
                        argentina.gob.ar
                      </a>. Para cualquier controversia, la persona consumidora puede optar por los tribunales de su domicilio real.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                      Tus datos personales
                    </h3>
                    <p>
                      Usamos tus datos de contacto solo para gestionar tu pedido. Mirá el detalle en nuestra{' '}
                      <button
                        type="button"
                        onClick={() => onSwitchModal?.('privacidad')}
                        className="font-bold text-[#FF6B2B] hover:underline cursor-pointer"
                      >
                        política de privacidad
                      </button>.
                    </p>
                  </div>
                </div>
              )}

              {activeModal === 'privacidad' && (
                <div className="space-y-4 text-xs sm:text-[13px] leading-relaxed text-neutral-700">
                  <div className="bg-[#FDFCF0] rounded-2xl border border-[#E5E3D8] px-4 py-2.5 text-xs font-bold text-neutral-600">
                    Última actualización: diciembre de 2026
                  </div>

                  <div className="bg-[#F0F7FF] rounded-2xl border border-[#CFE3FA] p-4 space-y-2">
                    <h3 className="font-black font-['Outfit'] text-[#1D4ED8] text-sm">
                      Qué datos guardamos
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-neutral-700">
                      <li><strong>Si comprás:</strong> tu nombre, WhatsApp, email y dirección de entrega.</li>
                      <li><strong>Si usás las herramientas:</strong> lo que cargues en tu stock, presupuestos y productos.</li>
                      <li><strong>Si subís un archivo 3D:</strong> el archivo, hasta que terminemos el trabajo.</li>
                    </ul>
                  </div>

                  <div className="bg-[#EAF7F2] rounded-2xl border border-[#BDE5D8] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#0B6E5B] text-sm">
                      Para qué los usamos
                    </h3>
                    <p className="text-neutral-700">
                      Solamente para atenderte: preparar tu pedido, coordinar la entrega, responder tus consultas y avisarte si algo cambia. Si tenés membresía, para darte los beneficios que corresponden.
                    </p>
                  </div>

                  <div className="bg-[#FEF2F2] rounded-2xl border border-[#F6CFCF] p-4 space-y-2">
                    <h3 className="font-black font-['Outfit'] text-[#B91C1C] text-sm">
                      Qué NO hacemos
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-neutral-700">
                      <li>No vendemos ni cedemos tus datos a nadie.</li>
                      <li>No te mandamos publicidad si no la pediste.</li>
                      <li>No guardamos datos de tu tarjeta: los pagos los procesa Mercado Pago, nosotros nunca los vemos.</li>
                    </ul>
                  </div>

                  <div className="bg-[#FFF6EE] rounded-2xl border border-[#F5D6BC] p-4 space-y-2">
                    <h3 className="font-black font-['Outfit'] text-[#C2410C] text-sm">
                      Con quién los compartimos
                    </h3>
                    <p className="text-neutral-700">
                      Solo con quienes hacen falta para que el servicio funcione:
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-neutral-700">
                      <li><strong>Mercado Pago:</strong> para procesar los cobros.</li>
                      <li><strong>Google Firebase:</strong> donde está alojada la base de datos.</li>
                      <li><strong>Correo:</strong> para mandarte confirmaciones y avisos.</li>
                      <li><strong>El socio que fabrica:</strong> si comprás un producto de la red, recibe lo necesario para prepararlo.</li>
                    </ul>
                  </div>

                  <div className="bg-[#F5F3FF] rounded-2xl border border-[#DDD6FE] p-4 space-y-1.5">
                    <h3 className="font-black font-['Outfit'] text-[#5B21B6] text-sm">
                      Cuánto tiempo los guardamos
                    </h3>
                    <p className="text-neutral-700">
                      Mientras tengas cuenta o relación comercial con nosotros. Los datos de compras los conservamos el tiempo que exijan las obligaciones fiscales. Los archivos 3D que subís para el servicio de impresión los borramos una vez entregado el trabajo.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E5E3D8] p-4 sm:p-5 space-y-3">
                    <div className="space-y-1.5">
                      <h3 className="font-black font-['Outfit'] text-[#111111] text-sm">
                        Tus derechos
                      </h3>
                      <p className="text-neutral-700">
                        Podés pedirnos en cualquier momento que te mostremos qué datos tenemos tuyos, que los corrijamos o que los borremos. Escribinos y lo resolvemos.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <a
                        href={`https://wa.me/${phone}?text=${encodeURIComponent(
                          'Hola Thunder 3D, quiero hacer una consulta sobre mis datos personales.'
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-2.5 rounded-full bg-[#1C8D7E] hover:bg-[#167367] text-white text-xs font-bold transition-colors"
                      >
                        Consultar por WhatsApp
                      </a>
                      <a
                        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}&su=${encodeURIComponent(
                          'Consulta de privacidad - Thunder 3D'
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-2.5 rounded-full bg-white hover:bg-[#FDFCF0] text-[#111111] border border-[#D8D6CC] text-xs font-bold transition-colors"
                      >
                        Consultar por email
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
