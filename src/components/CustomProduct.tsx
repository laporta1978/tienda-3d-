import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  MessageCircle,
  Upload,
  Cpu,
  CheckCircle2,
  ArrowRight,
  X,
  FileText,
  ExternalLink,
  Download,
  Share2,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { saveCustomQuoteToFirestore, fetchCustomQuoteById, CustomQuoteData } from '../services/db';
import { uploadCustomAttachmentToFirebaseStorage, CustomAttachmentResult } from '../services/storage';

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const CustomProduct: React.FC = () => {
  const { addToast, whatsappNumber } = useCart();

  const activeWhatsApp =
    whatsappNumber && whatsappNumber !== '5491123456789' && whatsappNumber !== '5491100000000'
      ? whatsappNumber
      : '5491126718294';

  const [projectType, setProjectType] = useState('Prototipo / Pieza a medida');
  const [material, setMaterial] = useState('PLA+');
  const [selectedColor, setSelectedColor] = useState('Negro Mate');

  // Attachment state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [filePreviewUrl, setFilePreviewUrl] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState('');
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSending, setIsSending] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadPromiseRef = useRef<Promise<CustomAttachmentResult> | null>(null);

  // Viewer modal for ?archivo=<quoteId> links shared via WhatsApp
  const [sharedQuoteModal, setSharedQuoteModal] = useState<(CustomQuoteData & { id: string }) | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const quoteId = params.get('archivo');
    if (quoteId) {
      fetchCustomQuoteById(quoteId).then((quote) => {
        if (quote && (quote.fileUrl || quote.fileDataUrl)) {
          setSharedQuoteModal(quote);
        }
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    };
  }, [filePreviewUrl]);

  const materials = [
    { name: 'PLA+', desc: 'Alta rigidez, ecológico, ideal para decoración y soportes' },
    { name: 'PETG', desc: 'Resistente a impactos, intemperie y calor moderado' },
    { name: 'TPU Flexible', desc: 'Piezas gomosas con amortiguación y elasticidad' }
  ];

  const colors = [
    { name: 'Negro Mate', hex: '#18181B' },
    { name: 'Naranja Thunder', hex: '#EA580C' },
    { name: 'Blanco Nieve', hex: '#FFFFFF' },
    { name: 'Gris Plata', hex: '#9CA3AF' },
    { name: 'Azul Eléctrico', hex: '#2563EB' },
    { name: 'Verde Militar', hex: '#15803D' }
  ];

  const handleClearFile = () => {
    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    setSelectedFile(null);
    setFileName('');
    setFileSize(0);
    setFilePreviewUrl('');
    setFileUrl('');
    setFileDataUrl('');
    setIsUploadingFile(false);
    setUploadProgress(0);
    uploadPromiseRef.current = null;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      addToast('El archivo supera los 25 MB permitidos.', 'warning');
      return;
    }

    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);

    setSelectedFile(file);
    setFileName(file.name);
    setFileSize(file.size);
    setFileUrl('');
    setFileDataUrl('');
    setIsUploadingFile(true);
    setUploadProgress(10);

    if (file.type.startsWith('image/')) {
      setFilePreviewUrl(URL.createObjectURL(file));
    } else {
      setFilePreviewUrl('');
    }

    const promise = uploadCustomAttachmentToFirebaseStorage(file, (pct) => {
      setUploadProgress(pct);
    });
    uploadPromiseRef.current = promise;

    const result = await promise;
    // Ignore result if user already cleared/replaced file
    if (uploadPromiseRef.current !== promise) return;

    setIsUploadingFile(false);
    setUploadProgress(100);
    setFileUrl(result.url);
    setFileDataUrl(result.fallbackDataUrl || '');

    if (result.url) {
      addToast(`Archivo "${file.name}" subido con enlace listo para WhatsApp`, 'success');
    } else if (result.fallbackDataUrl) {
      addToast(`Archivo "${file.name}" preparado con enlace para WhatsApp`, 'success');
    } else {
      addToast(`"${file.name}" cargado. Al abrir WhatsApp recordá adjuntarlo en el chat.`, 'info');
    }
  };

  const buildMessageText = (attachmentLink: string) => {
    const lines = [
      `¡Hola Thunder 3D Impresiones! 👋`,
      ``,
      `Tengo una idea y me gustaría cotizar una impresión 3D:`,
      ``,
      `📌 *Tipo de proyecto:* ${projectType}`,
      `🧪 *Material recomendado:* ${material}`,
      `🎨 *Color preferido:* ${selectedColor}`,
    ];

    if (selectedFile) {
      lines.push(`📁 *Archivo / Boceto:* ${fileName} (${formatFileSize(fileSize)})`);
      if (attachmentLink) {
        lines.push(`🔗 *Ver / Descargar archivo:* ${attachmentLink}`);
      } else {
        lines.push(`📎 *Nota:* Te adjunto el archivo "${fileName}" a continuación en este chat.`);
      }
    } else {
      lines.push(`📁 *Archivo:* Aún no tengo archivo, necesito asesoramiento de diseño`);
    }

    lines.push(``, `¿Podrían darme más detalles sobre costos y tiempos de entrega en CABA? ¡Gracias!`);
    return lines.join('\n');
  };

  const handleWhatsAppConsult = async () => {
    setIsSending(true);
    try {
      let resolvedUrl = fileUrl;
      let resolvedDataUrl = fileDataUrl;

      if (isUploadingFile && uploadPromiseRef.current) {
        const pendingResult = await uploadPromiseRef.current;
        resolvedUrl = pendingResult.url;
        resolvedDataUrl = pendingResult.fallbackDataUrl || '';
      }

      const quoteId = await saveCustomQuoteToFirestore({
        clientName: 'Cliente Web Simulación',
        projectName: projectType,
        material,
        color: selectedColor,
        quantity: 1,
        fileName: selectedFile ? fileName : undefined,
        fileUrl: resolvedUrl || undefined,
        fileDataUrl: !resolvedUrl && resolvedDataUrl ? resolvedDataUrl : undefined,
        fileSize: selectedFile ? fileSize : undefined,
        fileType: selectedFile ? selectedFile.type || 'application/octet-stream' : undefined
      });

      const attachmentLink =
        resolvedUrl ||
        (quoteId && resolvedDataUrl ? `${window.location.origin}/?archivo=${quoteId}` : '');

      const message = encodeURIComponent(buildMessageText(attachmentLink));
      window.open(`https://wa.me/${activeWhatsApp}?text=${message}`, '_blank');

      if (selectedFile && !attachmentLink) {
        addToast('Se abrió WhatsApp. Adjuntá el archivo directamente en el chat si no se generó enlace.', 'info');
      }
    } finally {
      setIsSending(false);
    }
  };

  const canShareFileNatively =
    Boolean(selectedFile) &&
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    Boolean(selectedFile && navigator.canShare({ files: [selectedFile] }));

  const handleNativeShareFile = async () => {
    if (!selectedFile) return;
    try {
      await navigator.share({
        title: 'Cotización 3D - Thunder 3D',
        text: buildMessageText(fileUrl),
        files: [selectedFile]
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const closeSharedViewer = () => {
    setSharedQuoteModal(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('archivo');
    window.history.replaceState({}, '', url.pathname + url.search);
  };

  return (
    <section id="personalizados" className="py-12 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="relative rounded-[36px] sm:rounded-[44px] bg-white border border-[#E5E3D8] p-6 sm:p-10 lg:p-12 overflow-hidden shadow-sm">
          
          {/* Bento ambient glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#FF6B2B]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Information & Text */}
            <div className="lg:col-span-6 flex flex-col items-start text-left">
              
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FDFCF0] border border-[#E5E3D8] text-[11px] font-black text-[#FF6B2B] uppercase tracking-wider mb-4 shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                Servicio a Medida
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Outfit'] tracking-tight text-[#111111] leading-tight mb-4">
                ¿Tenés una idea?
              </h2>

              <p className="text-lg sm:text-xl font-black text-[#FF6B2B] font-['Outfit'] mb-4">
                Podemos convertir tu diseño en una impresión 3D.
              </p>

              <p className="text-neutral-600 text-xs sm:text-sm font-normal leading-relaxed mb-6">
                Desde repuestos descontinuados y maquetas de arquitectura, hasta regalos empresariales con logo, litofanías y coleccionables únicos. Te asesoramos sin costo en el archivo y material.
              </p>

              {/* Feature Points */}
              <div className="space-y-3 mb-8 w-full">
                <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-neutral-800">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B2B] shrink-0" />
                  <span>Aceptamos archivos STL, OBJ, STEP o simples fotos con medidas.</span>
                </div>
                <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-neutral-800">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B2B] shrink-0" />
                  <span>Modelado y optimización  incluido si no tenés el archivo 3D.</span>
                </div>
                <div className="flex items-center gap-3 text-xs sm:text-sm font-bold text-neutral-800">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B2B] shrink-0" />
                  <span>Muestras previas y cotización instantánea en menos de 4 horas.</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full">
                <button
                  id="custom-btn-whatsapp"
                  onClick={handleWhatsAppConsult}
                  disabled={isSending}
                  className="px-7 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-md active:scale-98 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  Consultar por WhatsApp
                </button>
              </div>

            </div>

            {/* Right Column: Interactive Quick Simulator Card */}
            <div className="lg:col-span-6">
              <div className="bg-[#FDFCF0] rounded-3xl border border-[#E5E3D8] p-6 sm:p-8 shadow-xs">
                
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#EAE7DC]">
                  <span className="text-xs font-black text-neutral-800 uppercase tracking-wider flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-[#FF6B2B]" />
                    Simulador  de Cotización
                  </span>
                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full uppercase">
                    Presupuesto Sin Cargo
                  </span>
                </div>

                {/* Step 1: Project Type */}
                <div className="mb-4">
                  <label className="text-xs font-bold text-neutral-700 block mb-1.5">
                    1. ¿Qué tipo de pieza necesitás?
                  </label>
                  <select
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full bg-white border border-[#E5E3D8] rounded-xl px-3 py-2 text-xs font-bold text-neutral-800 focus:outline-none focus:border-[#FF6B2B]"
                  >
                    <option value="Prototipo / Pieza a medida">Prototipo / Pieza funcional a medida</option>
                    <option value="Repuesto mecánico / Soporte específico">Repuesto de máquina / Soporte específico</option>
                    <option value="Figura / Escultura / Coleccionable">Figura / Escultura / Coleccionable</option>
                    <option value="Llaveros / Merchandising con logo">Llaveros / Merchandising con logo de empresa</option>
                    <option value="Lámpara Litofanía con foto">Lámpara Litofanía con foto personalizada</option>
                  </select>
                </div>

                {/* Step 2: Material */}
                <div className="mb-4">
                  <label className="text-xs font-bold text-neutral-700 block mb-1.5">
                    2. Filamento / Material:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {materials.map(m => (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => setMaterial(m.name)}
                        className={`p-2.5 rounded-2xl text-left border transition-all cursor-pointer ${
                          material === m.name
                            ? 'border-[#FF6B2B] bg-white text-[#FF6B2B] font-bold shadow-xs'
                            : 'border-[#E5E3D8] bg-white hover:border-[#FF6B2B]/40 text-neutral-700'
                        }`}
                      >
                        <div className="text-xs font-bold">{m.name}</div>
                        <div className="text-[10px] text-neutral-500 line-clamp-1">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 3: Color */}
                <div className="mb-5">
                  <label className="text-xs font-bold text-neutral-700 block mb-1.5">
                    3. Color principal: <span className="text-[#FF6B2B] font-normal">{selectedColor}</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {colors.map(c => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`w-7 h-7 rounded-full border transition-all flex items-center justify-center cursor-pointer ${
                          selectedColor === c.name ? 'ring-2 ring-[#FF6B2B] scale-110 border-white' : 'border-[#E5E3D8]'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Step 4: Real File Upload for WhatsApp */}
                <div className="mb-6">
                  <label className="text-xs font-bold text-neutral-700 block mb-1.5">
                    4. Adjuntar archivo o boceto (Opcional):
                  </label>

                  {!selectedFile ? (
                    <label className="border-2 border-dashed border-[#E5E3D8] hover:border-[#FF6B2B] rounded-2xl p-3 flex items-center justify-center gap-3 cursor-pointer bg-white hover:bg-[#FF6B2B]/5 transition-all text-xs text-neutral-600">
                      <Upload className="w-4 h-4 text-[#FF6B2B] shrink-0" />
                      <span>Subir archivo .STL / .OBJ / .STEP / Foto (.jpg, .png, .pdf)</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".stl,.obj,.step,.stp,.3mf,.jpg,.jpeg,.png,.webp,.pdf"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  ) : (
                    <div className="rounded-2xl border border-[#E5E3D8] bg-white p-3 space-y-2">
                      <div className="flex items-center gap-3">
                        {filePreviewUrl ? (
                          <img
                            src={filePreviewUrl}
                            alt={fileName}
                            className="w-11 h-11 rounded-xl object-cover border border-[#E5E3D8] shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-[#FF6B2B]/10 text-[#FF6B2B] flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-[#111111] truncate">{fileName}</div>
                          <div className="text-[11px] text-neutral-500 flex items-center gap-1.5 flex-wrap">
                            <span>{formatFileSize(fileSize)}</span>
                            <span>•</span>
                            {isUploadingFile ? (
                              <span className="text-[#FF6B2B] font-bold flex items-center gap-1">
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Preparando enlace ({uploadProgress}%)
                              </span>
                            ) : fileUrl || fileDataUrl ? (
                              <span className="text-emerald-700 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Enlace listo para WhatsApp
                              </span>
                            ) : (
                              <span className="text-amber-700 font-bold flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                Adjuntalo también en el chat
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {fileUrl && (
                            <a
                              href={fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="Ver archivo subido"
                              className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={handleClearFile}
                            title="Quitar archivo"
                            className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-500 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isUploadingFile && (
                        <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#FF6B2B] transition-all duration-200"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Action summary trigger */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleWhatsAppConsult}
                    disabled={isSending}
                    className="w-full py-3.5 rounded-2xl bg-[#111111] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#FF6B2B] transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {isSending || isUploadingFile ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#25D366]" />
                        <span>{isUploadingFile ? 'Subiendo archivo...' : 'Abriendo WhatsApp...'}</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4 text-[#25D366]" />
                        <span>Enviar configuración por WhatsApp</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  {canShareFileNatively && (
                    <button
                      type="button"
                      onClick={handleNativeShareFile}
                      className="w-full py-2.5 rounded-xl border border-[#E5E3D8] bg-white hover:border-[#25D366] text-[#111111] font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>Compartir archivo directo desde el celular</span>
                    </button>
                  )}
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Viewer modal when opening a ?archivo=<quoteId> link from WhatsApp */}
      {sharedQuoteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          onClick={closeSharedViewer}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-[#E5E3D8] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAE7DC] pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#FF6B2B] block">
                  Archivo de Cotización 3D
                </span>
                <h3 className="text-base font-black font-['Outfit'] text-[#111111] truncate max-w-[280px]">
                  {sharedQuoteModal.fileName || 'Archivo adjunto'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeSharedViewer}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-neutral-600 space-y-1 bg-[#FDFCF0] p-3.5 rounded-2xl border border-[#E5E3D8]">
              <div><strong>Proyecto:</strong> {sharedQuoteModal.projectName}</div>
              <div><strong>Material:</strong> {sharedQuoteModal.material}</div>
              {sharedQuoteModal.color && <div><strong>Color:</strong> {sharedQuoteModal.color}</div>}
            </div>

            {(sharedQuoteModal.fileUrl || sharedQuoteModal.fileDataUrl)?.startsWith('data:image/') ||
            sharedQuoteModal.fileType?.startsWith('image/') ? (
              <div className="rounded-2xl overflow-hidden border border-[#E5E3D8] bg-neutral-50 max-h-64 flex items-center justify-center">
                <img
                  src={sharedQuoteModal.fileUrl || sharedQuoteModal.fileDataUrl}
                  alt={sharedQuoteModal.fileName || 'Boceto'}
                  className="max-h-64 w-auto object-contain"
                />
              </div>
            ) : null}

            <a
              href={sharedQuoteModal.fileUrl || sharedQuoteModal.fileDataUrl}
              download={sharedQuoteModal.fileName || 'archivo-3d'}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 rounded-2xl bg-[#FF6B2B] hover:bg-[#F25A1B] text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Descargar archivo adjunto</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
};
