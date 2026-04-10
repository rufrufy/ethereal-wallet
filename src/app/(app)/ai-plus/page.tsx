'use client';

import { useState, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

type Mode = 'chat' | 'photo' | 'voice';

export default function AIPlusPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialMode = (searchParams.get('mode') as Mode) || 'chat';
  const [mode, setMode] = useState<Mode>(initialMode);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleChatSubmit() {
    if (!message.trim()) return;
    setLoading(true);
    setAiResponse(null);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (data.draft) {
        const params = new URLSearchParams();
        params.set('draft', JSON.stringify(data.draft));
        params.set('source', 'chat');
        router.push(`/ai-review?${params.toString()}`);
      } else {
        setAiResponse(data.error || 'Maaf, gagal memproses. Coba lagi.');
      }
    } catch {
      setAiResponse('Terjadi kesalahan. Pastikan koneksi internet stabil.');
    }
    setLoading(false);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setAiResponse(null);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const res = await fetch('/api/ai/photo', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.draft) {
        const params = new URLSearchParams();
        params.set('draft', JSON.stringify(data.draft));
        params.set('source', 'photo');
        router.push(`/ai-review?${params.toString()}`);
      } else {
        setAiResponse(data.error || 'Gagal membaca struk.');
      }
    } catch {
      setAiResponse('Terjadi kesalahan saat memproses foto.');
    }
    setLoading(false);
  }

  function handleVoiceToggle() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setAiResponse('Browser tidak mendukung pengenalan suara. Gunakan Chrome.');
      return;
    }
    if (isRecording) { setIsRecording(false); return; }
    setIsRecording(true);
    setAiResponse(null);

    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) return;
    const recognition = new SpeechRecognitionClass();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsRecording(false);
      setMessage(transcript);
      setLoading(true);
      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: transcript }),
        });
        const data = await res.json();
        if (data.draft) {
          const params = new URLSearchParams();
          params.set('draft', JSON.stringify(data.draft));
          params.set('source', 'voice');
          router.push(`/ai-review?${params.toString()}`);
        } else {
          setAiResponse(data.error || 'Gagal memproses suara.');
        }
      } catch { setAiResponse('Terjadi kesalahan.'); }
      setLoading(false);
    };

    recognition.onerror = () => {
      setIsRecording(false);
      setAiResponse('Gagal menangkap suara. Coba lagi.');
    };

    recognition.start();
  }

  const modes = [
    { key: 'chat' as Mode, label: 'Chat', icon: 'chat_bubble' },
    { key: 'photo' as Mode, label: 'Foto Struk', icon: 'photo_camera' },
    { key: 'voice' as Mode, label: 'Suara', icon: 'mic' },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Mode Selector */}
      <div className="flex bg-[var(--color-surface-container)] p-1 rounded-xl">
        {modes.map((m) => (
          <button key={m.key} onClick={() => { setMode(m.key); setAiResponse(null); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${
              mode === m.key ? 'bg-[var(--color-surface-container-lowest)] text-[var(--color-primary)] shadow-sm' : 'text-[var(--color-on-surface-variant)]'
            }`}>
            <span className="material-symbols-outlined text-lg">{m.icon}</span>
            {m.label}
          </button>
        ))}
      </div>

      {/* AI Avatar */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-container)] flex items-center justify-center text-[var(--color-on-primary-container)] shrink-0 shadow-lg">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
        </div>
        <div className="bg-[var(--color-surface-container-low)] p-4 rounded-2xl rounded-tl-none max-w-[85%]">
          <p className="text-[var(--color-on-surface-variant)] font-medium leading-relaxed">
            {mode === 'chat' && 'Ketik transaksimu dengan bahasa sehari-hari. Contoh: "beli kopi 35rb tadi pagi"'}
            {mode === 'photo' && 'Ambil foto struk belanjamu, dan AI akan mengekstrak informasinya.'}
            {mode === 'voice' && 'Tekan tombol mikrofon dan sebutkan transaksimu.'}
          </p>
        </div>
      </div>

      {/* Chat Mode */}
      {mode === 'chat' && (
        <div className="space-y-4">
          <textarea value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder='Contoh: "makan siang 50rb di warteg"' rows={3}
            className="w-full bg-[var(--color-surface-container-lowest)] border-none rounded-xl py-4 px-4 text-[var(--color-on-surface)] placeholder:text-[var(--color-outline)] shadow-sm resize-none"
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleChatSubmit(); }}} />
          <button onClick={handleChatSubmit} disabled={loading || !message.trim()}
            className="w-full py-4 bg-[var(--color-primary)] text-white rounded-xl font-bold text-lg shadow-ethereal-sm flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50">
            {loading ? <><span className="material-symbols-outlined animate-spin">progress_activity</span>Menganalisis...</> : <><span className="material-symbols-outlined">send</span>Kirim ke AI</>}
          </button>
        </div>
      )}

      {/* Photo Mode */}
      {mode === 'photo' && (
        <div className="space-y-4">
          <div onClick={() => fileInputRef.current?.click()}
            className="bg-[var(--color-surface-container-lowest)] p-8 rounded-3xl shadow-sm flex flex-col items-center gap-4 cursor-pointer hover:bg-[var(--color-surface-container-high)] transition-all border-2 border-dashed border-[var(--color-outline-variant)]">
            <div className="relative">
              <div className="absolute inset-0 bg-[var(--color-primary)]/10 rounded-full blur-xl animate-pulse" />
              <div className="relative bg-white w-16 h-16 rounded-full flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined text-[var(--color-primary)] text-3xl">receipt_long</span>
              </div>
            </div>
            <div className="text-center">
              <h2 className="font-bold" style={{ fontFamily: 'var(--font-headline)' }}>{loading ? 'Memproses Struk...' : 'Unggah Foto Struk'}</h2>
              <p className="text-sm text-[var(--color-on-surface-variant)]">Ketuk untuk memilih foto</p>
            </div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} className="hidden" />
        </div>
      )}

      {/* Voice Mode */}
      {mode === 'voice' && (
        <div className="flex flex-col items-center gap-6 py-8">
          <button onClick={handleVoiceToggle} disabled={loading}
            className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95 ${isRecording ? 'bg-[var(--color-error)] text-white animate-pulse' : 'bg-[var(--color-primary)] text-white'}`}>
            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>{isRecording ? 'stop' : 'mic'}</span>
          </button>
          <p className="text-sm text-[var(--color-on-surface-variant)]">{isRecording ? 'Mendengarkan... Ketuk untuk berhenti' : loading ? 'Memproses audio...' : 'Ketuk untuk mulai merekam'}</p>
          {message && (
            <div className="bg-[var(--color-surface-container-low)] p-4 rounded-2xl w-full">
              <p className="text-xs text-[var(--color-on-surface-variant)] mb-1 font-bold uppercase tracking-widest">Hasil Transkripsi:</p>
              <p>{message}</p>
            </div>
          )}
        </div>
      )}

      {aiResponse && (
        <div className="bg-[var(--color-error-container)] text-[var(--color-on-error-container)] p-4 rounded-xl text-sm font-medium animate-slide-up">{aiResponse}</div>
      )}
    </div>
  );
}
