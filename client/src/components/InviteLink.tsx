import React, { useEffect, useRef, useState } from 'react';
import { Link2, Check, QrCode, X } from 'lucide-react';

/** Link mời: mở link là tới thẳng màn "Vào phòng" với mã phòng điền sẵn. */
export function buildInviteUrl(roomCode: string): string {
  return `${window.location.origin}/?room=${encodeURIComponent(roomCode)}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Trình duyệt chặn clipboard (http, iframe...): dùng cách cũ
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

/** Hai nút nhỏ cạnh mã phòng: sao chép link mời và hiện mã QR nhỏ. */
export const InviteLink: React.FC<{ roomCode: string }> = ({ roomCode }) => {
  const url = buildInviteUrl(roomCode);
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrSrc, setQrSrc] = useState('');
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    // Thư viện QR chỉ được tải khi người dùng mở ô QR lần đầu
    if (!qrOpen || qrSrc) return;
    import('qrcode')
      .then(({ default: QRCode }) => QRCode.toDataURL(url, { width: 176, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#05060F', light: '#FFFFFF' } }))
      .then((src) => alive && setQrSrc(src))
      .catch(() => alive && setQrSrc(''));
    return () => {
      alive = false;
    };
  }, [url, qrOpen, qrSrc]);

  // Bấm ra ngoài hoặc Esc thì đóng QR
  useEffect(() => {
    if (!qrOpen) return;
    const onDown = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setQrOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setQrOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [qrOpen]);

  const handleCopy = async () => {
    if (await copyText(url)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const btn =
    'h-8 px-3 rounded-lg bg-[#141A44] hover:bg-[#1B2255] text-[#EEF0FF] border border-[#EEF0FF]/10 transition-colors duration-150 cursor-pointer flex items-center gap-2 text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C873]/40';

  return (
    <div className="relative flex items-center gap-1.5" ref={popRef}>
      <button onClick={handleCopy} className={btn} title={`Sao chép link mời: ${url}`}>
        {copied ? <Check size={16} strokeWidth={1.75} className="text-[#4CC38A]" /> : <Link2 size={16} strokeWidth={1.5} className="text-[#A6ACDB]" />}
        <span className="hidden sm:inline">{copied ? 'Đã chép link' : 'Link mời'}</span>
      </button>
      <button
        onClick={() => setQrOpen((v) => !v)}
        className={`${btn} ${qrOpen ? 'border-[#EEF0FF]/25' : ''}`}
        title="Hiện mã QR để quét bằng điện thoại"
        aria-expanded={qrOpen}
      >
        <QrCode size={16} strokeWidth={1.5} className="text-[#A6ACDB]" />
        <span className="hidden sm:inline">QR</span>
      </button>

      {qrOpen && (
        <div className="fixed inset-x-0 top-24 mx-auto sm:absolute sm:inset-x-auto sm:mx-0 sm:right-0 sm:top-11 z-50 w-[200px] bg-[#0A0D22]/90 border border-[#EEF0FF]/10 rounded-xl p-3 shadow-[0_12px_32px_rgba(0,0,0,0.5)] rx-fade-up">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] text-[#A6ACDB]">Quét để vào phòng</span>
            <button onClick={() => setQrOpen(false)} className="text-[#7C84BC] hover:text-[#EEF0FF] cursor-pointer" aria-label="Đóng mã QR">
              <X size={16} strokeWidth={1.75} />
            </button>
          </div>
          {qrSrc ? (
            <img src={qrSrc} alt={`Mã QR vào phòng ${roomCode}`} width={176} height={176} className="rounded w-[176px] h-[176px]" />
          ) : (
            <div className="w-[176px] h-[176px] rounded bg-[#141A44] flex items-center justify-center text-xs text-[#7C84BC]">Đang tạo mã…</div>
          )}
          <div className="mt-2 text-center font-digital font-medium tracking-[0.12em] text-[#F7C873] tabular-nums">{roomCode}</div>
        </div>
      )}
    </div>
  );
};
