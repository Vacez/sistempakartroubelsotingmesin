import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  X, 
  Sparkles, 
  RotateCcw, 
  Paperclip,
  Image as ImageIcon,
  FileText,
  Maximize2,
  Minimize2,
  Eye,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';

const QUICK_QUESTIONS = [
  '🔧 Baut macet di jalur feeder mesin ASM',
  '🟡 Lampu kuning menyala di AGM (Conveyor tersendat)',
  '🔴 Tekanan Press 3 in 1 di atas 418 & alarm bunyi',
  '💧 Lem meluber / nozzle tersumbat di AGM',
  '🔋 Kamera barcode baterai tidak terbaca di Coldpress',
  '⚡ Kapan operator tangani mandiri vs panggil teknisi?',
  '📋 Cara terbitkan tiket antrean perbaikan di sistem',
  '📄 Prosedur pengisian tindakan teknisi & cetak SPK'
];

export default function AiChatbot({ isOpen, setIsOpen, currentUser }) {
  const roleTitle = currentUser?.role === 'Teknisi' 
    ? 'Teknisi Maintenance' 
    : currentUser?.role === 'Admin' 
    ? 'Admin Sistem' 
    : 'Operator Produksi';

  const [messages, setMessages] = useState(() => {
    return [
      {
        id: 'welcome',
        role: 'assistant',
        text: `Halo **${currentUser?.nama || 'Rekan Pabrik'}** (${roleTitle})! 👋\n\nSaya **Asisten AI Troubleshooting Mesin PT Vivo Mobile Indonesia**.\n\nAda kendala operasional atau alarm indikator pada mesin di lini produksi? Ceritakan masalah yang terjadi, atau **unggah foto mesin / berkas kendala**, misalnya:\n- Baut macet atau torsi NG pada Mesin ASM\n- Lampu kuning menyala / conveyor macet pada Mesin AGM\n- Tekanan melebihi batas 418 bar pada Mesin Press 3 in 1\n- Lem tidak keluar atau nozzle meluber pada Mesin AGM\n- Kebocoran selang pneumatik / uji AirTightness selalu NG\n- Kamera pemindai barcode baterai gagal baca di Coldpress\n\nSaya siap membantu mendampingi Anda:\n- 🔍 **Analisa Kerusakan**: Deteksi penyebab fisik & tingkat keparahan (Ringan/Sedang/Parah).\n- 🛠️ **Solusi Lapangan**: Langkah mandiri Operator (SOP Stop-Reset-Run) atau tindakan perbaikan Teknisi.\n- 🎫 **Alur Sistem Web**: Panduan penerbitan tiket antrean perbaikan dan pencetakan dokumen SPK resmi.`,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState(null); // { name, type, size, dataUrl, base64, isImage }
  const [previewImage, setPreviewImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages, attachment]);

  // Handle file & photo selection
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert('Ukuran berkas maksimal 15 MB.');
      return;
    }

    const isImage = file.type.startsWith('image/');
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;
      setAttachment({
        name: file.name,
        type: file.type || (isImage ? 'image/jpeg' : 'application/octet-stream'),
        size: file.size < 1024 * 1024 
          ? (file.size / 1024).toFixed(1) + ' KB' 
          : (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        dataUrl: result,
        base64: result,
        isImage
      });
    };

    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSend = async (textToSend) => {
    const query = (textToSend || input).trim();
    if ((!query && !attachment) || isLoading) return;

    const currentAttachment = attachment ? { ...attachment } : null;
    const displayText = query || (currentAttachment ? `Mengunggah ${currentAttachment.name}` : '');

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: displayText,
      attachment: currentAttachment,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setAttachment(null);
    setIsLoading(true);

    try {
      // Siapkan riwayat singkat untuk konteks API
      const history = messages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({
          role: m.role,
          text: m.text
        }));

      const res = await api.chatWithAi(query, history, currentAttachment);
      
      const botMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: res.reply || 'Maaf, tidak ada tanggapan yang diterima.',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error('[AiChatbot] Error:', err);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: `⚠️ Maaf, terjadi kendala koneksi ke server AI: ${err.message}. Pastikan server backend sedang aktif atau gunakan pertanyaan rekomendasi di bawah.`,
        isError: true,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: `Percakapan telah direset. Silakan ceritakan kendala operasional mesin di lini produksi, atau unggah foto/berkas kendala mesin untuk dianalisa.`,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setAttachment(null);
  };

  // Render teks markdown sederhana (bold, list, bullet, numbers)
  const renderFormattedText = (text, isUser = false) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) {
        return <div key={idx} className="h-1.5" />;
      }

      const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
      const rawContent = isBullet ? trimmed.replace(/^[-*]\s+/, '') : line;

      // Format bold text **text**
      const parts = rawContent.split(/(\*\*.*?\*\*)/g);
      const formattedParts = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong 
              key={pIdx} 
              className={isUser ? "font-bold text-white" : "font-semibold text-slate-900"}
            >
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={pIdx} className={isUser ? "text-white font-normal" : ""}>{part}</span>;
      });

      if (isBullet) {
        return (
          <div key={idx} className="flex items-start gap-2 my-1 pl-1">
            <span className={`${isUser ? 'text-blue-100 font-bold' : 'text-blue-500 font-bold'} leading-none mt-1 shrink-0`}>•</span>
            <span className={`flex-1 leading-relaxed ${isUser ? 'text-white' : 'text-slate-800'}`}>{formattedParts}</span>
          </div>
        );
      }

      if (/^\d+\.\s/.test(trimmed)) {
        return (
          <div key={idx} className={`my-1 pl-1 ${isUser ? 'text-white font-medium' : 'text-slate-800 font-medium'} leading-relaxed`}>
            {formattedParts}
          </div>
        );
      }

      return (
        <p key={idx} className={`my-0.5 leading-relaxed ${isUser ? 'text-white' : 'text-slate-800'}`}>
          {formattedParts}
        </p>
      );
    });
  };

  return (
    <>
      {/* Hidden File Input for Image/File Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.txt,.log,.csv"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Floating Trigger Button (Always visible when chat is closed) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-slate-900 hover:bg-slate-800 text-white p-3.5 rounded-full shadow-2xl flex items-center gap-2.5 transition-all duration-300 hover:scale-105 group border-2 border-blue-400/40 cursor-pointer"
          title="Tanya Asisten AI Pakar Mesin"
        >
          <div className="relative">
            <Bot className="w-6 h-6 text-blue-400 group-hover:rotate-12 transition-transform duration-300" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-900 animate-ping"></span>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-900"></span>
          </div>
          <div className="hidden sm:flex flex-col text-left pr-1">
            <span className="text-xs font-bold leading-tight flex items-center gap-1">
              <span>Tanya AI Pakar</span>
              <Sparkles className="w-3 h-3 text-amber-400" />
            </span>
            <span className="text-[10px] text-slate-300 font-mono">Troubleshooting • Plant Maintenance</span>
          </div>
        </button>
      )}

      {/* Floating Chat Window Modal */}
      {isOpen && (
        <div 
          className={`fixed bottom-5 right-5 z-50 bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden transition-all duration-300 ${
            isExpanded 
              ? 'w-[95vw] sm:w-[680px] h-[85vh] max-h-[820px]' 
              : 'w-[92vw] sm:w-[430px] h-[580px] max-h-[90vh]'
          }`}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-blue-950 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-700 select-none">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300 shadow-inner">
                <Bot className="w-5 h-5 text-blue-300" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm tracking-tight text-white flex items-center gap-1">
                    <span>Asisten AI Pakar Mesin</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  </h3>
                  <span className="text-[9px] font-mono bg-blue-500/20 text-blue-300 border border-blue-400/30 px-1.5 py-0.2 rounded font-semibold">
                    Plant AI
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>PT Vivo Mobile Indonesia • AI Troubleshooting</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={resetChat}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition text-xs cursor-pointer"
                title="Bersihkan Percakapan"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition text-xs cursor-pointer hidden sm:block"
                title={isExpanded ? 'Kecilkan Tampilan' : 'Perbesar Tampilan'}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition text-xs cursor-pointer"
                title="Tutup Chatbot"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Subheader Notice */}
          <div className="bg-slate-50 border-b border-slate-200 px-3.5 py-1.5 flex items-center justify-between text-[11px] text-slate-600">
            <span className="flex items-center gap-1.5 truncate">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span className="truncate">Fokus: <strong>Troubleshooting Lini Perakitan</strong> & <strong>SOP Mesin PT Vivo</strong></span>
            </span>
            <span className="text-[10px] font-mono font-medium text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded shrink-0">
              SOP Lapangan
            </span>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50 text-xs">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      isUser
                        ? 'bg-slate-900 text-white'
                        : 'bg-blue-600 text-white shadow-sm'
                    }`}
                  >
                    {isUser ? (
                      (currentUser?.nama || 'U').slice(0, 1).toUpperCase()
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>

                  <div className={`max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl shadow-sm text-xs leading-relaxed ${
                        isUser
                          ? 'bg-blue-600 text-white rounded-tr-none shadow-sm font-normal'
                          : msg.isError
                          ? 'bg-rose-50 text-rose-800 border border-rose-200 rounded-tl-none'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                      }`}
                    >
                      {/* Attachment preview in message bubble */}
                      {msg.attachment && (
                        <div className="mb-2">
                          {msg.attachment.isImage ? (
                            <div 
                              onClick={() => setPreviewImage(msg.attachment.dataUrl)}
                              className="relative rounded-lg overflow-hidden border border-slate-200/40 max-w-[220px] max-h-[170px] cursor-pointer group bg-black/5"
                              title="Klik untuk memperbesar foto"
                            >
                              <img 
                                src={msg.attachment.dataUrl} 
                                alt={msg.attachment.name} 
                                className="w-full h-auto object-cover group-hover:scale-105 transition duration-200" 
                              />
                              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[11px] font-medium gap-1">
                                <Eye className="w-3.5 h-3.5" />
                                <span>Perbesar Foto</span>
                              </div>
                            </div>
                          ) : (
                            <div className={`flex items-center gap-2 p-2 rounded-lg text-[11px] font-mono ${
                              isUser 
                                ? 'bg-white/15 text-white border border-white/20' 
                                : 'bg-slate-100 text-slate-800 border border-slate-200'
                            }`}>
                              <FileText className={`w-4 h-4 shrink-0 ${isUser ? 'text-blue-100' : 'text-blue-600'}`} />
                              <span className={`truncate max-w-[160px] font-semibold ${isUser ? 'text-white' : 'text-slate-800'}`}>{msg.attachment.name}</span>
                              <span className={`text-[9px] shrink-0 ${isUser ? 'text-blue-100' : 'text-slate-400'}`}>({msg.attachment.size})</span>
                            </div>
                          )}
                        </div>
                      )}

                      {renderFormattedText(msg.text, isUser)}
                    </div>
                    <span className="text-[9px] text-slate-400 mt-1 font-mono px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center text-[11px] font-bold shrink-0 shadow-sm animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center gap-2">
                  <div className="flex space-x-1">
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Sedang menganalisis kendala & SOP mesin...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="bg-white px-3 pt-2 pb-1 border-t border-slate-100 overflow-x-auto scrollbar-none flex gap-1.5">
            {QUICK_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q.replace(/^[^\w]+/, ''))}
                disabled={isLoading}
                className="text-[11px] font-medium bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-200 hover:border-blue-200 transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Attachment Preview Chip Above Input */}
          {attachment && (
            <div className="px-3 pt-2 pb-1.5 bg-blue-50/70 border-t border-blue-100 flex items-center justify-between text-xs animate-fadeIn">
              <div className="flex items-center gap-2.5 truncate">
                {attachment.isImage ? (
                  <img 
                    src={attachment.dataUrl} 
                    alt="Thumbnail" 
                    className="w-8 h-8 rounded object-cover border border-blue-200 shrink-0" 
                  />
                ) : (
                  <div className="w-8 h-8 rounded bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                )}
                <div className="truncate">
                  <div className="text-[11px] font-semibold text-slate-800 truncate max-w-[220px]">
                    {attachment.name}
                  </div>
                  <div className="text-[9px] text-blue-600 font-mono">
                    {attachment.size} • {attachment.isImage ? 'Foto Siap Dianalisa' : 'Berkas Siap Dianalisa'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                className="p-1 rounded-full text-slate-400 hover:text-rose-600 hover:bg-white transition cursor-pointer"
                title="Hapus lampiran"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Input Box */}
          <div className="p-3 bg-white border-t border-slate-200">
            <div className="relative flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition shrink-0 cursor-pointer border border-transparent hover:border-slate-200"
                title="Unggah Foto Kendala Mesin / Berkas Dokumen"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <div className="relative flex-1 flex items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ceritakan kendala mesin atau unggah foto/berkas..."
                  disabled={isLoading}
                  className="w-full text-xs pl-3 pr-10 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50/50 disabled:bg-slate-100"
                />
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={(!input.trim() && !attachment) || isLoading}
                  className="absolute right-1.5 p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:bg-slate-200 disabled:text-slate-400 transition cursor-pointer"
                  title="Kirim Pesan"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5 px-1">
              <span>Tekan <strong>Enter</strong> kirim • Klik 📎 lampirkan foto/file</span>
              <span className="font-mono text-[9px]">PT Vivo Mobile Indonesia</span>
            </div>
          </div>
        </div>
      )}

      {/* Full Image Zoom Modal */}
      {previewImage && (
        <div 
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
        >
          <div className="relative max-w-3xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl p-2 border border-slate-700">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-white transition cursor-pointer"
              title="Tutup Preview"
            >
              <X className="w-4 h-4" />
            </button>
            <img 
              src={previewImage} 
              alt="Preview Zoom" 
              className="max-w-full max-h-[85vh] object-contain rounded-xl mx-auto" 
            />
          </div>
        </div>
      )}
    </>
  );
}
