import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { voiceReader } from '../utils/voiceReader';
import { bgmManager } from '../utils/bgmManager';
import { LogOut, Headphones, Maximize, Minimize, Music, AlertTriangle, X } from 'lucide-react';
import { VolumeSlider } from './VolumeSlider';

export const Navbar: React.FC = () => {
  const room = useGameStore((s) => s.room);
  const leaveRoom = useGameStore((s) => s.leaveRoom);

  const [ttsEnabled, setTtsEnabled] = useState(voiceReader.isEnabled);
  const [bgmEnabled, setBgmEnabled] = useState(bgmManager.isEnabled);
  const [voiceStatus, setVoiceStatus] = useState(voiceReader.voiceStatus);
  const [showVoiceHelp, setShowVoiceHelp] = useState(false);
  const [ttsVolume, setTtsVolume] = useState(voiceReader.volume);
  const [bgmVolume, setBgmVolume] = useState(bgmManager.volume);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));

  // Theo dõi việc máy có giọng đọc tiếng Việt hay không
  useEffect(() => {
    setVoiceStatus(voiceReader.voiceStatus);
    return voiceReader.subscribeStatus(setVoiceStatus);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Âm lượng 0% nghe như tắt: thanh trượt bị ẩn trên màn hình hẹp nên nút phải tự báo và bấm là bật lại tiếng
  const UNMUTE_PERCENT = 50;
  const bgmAudible = bgmEnabled && bgmVolume > 0;
  const ttsAudible = ttsEnabled && ttsVolume > 0;

  const toggleBgm = () => {
    if (bgmEnabled && bgmVolume === 0) {
      changeBgmVolume(UNMUTE_PERCENT);
      return;
    }
    const next = bgmManager.toggle();
    setBgmEnabled(next);
    if (next && bgmVolume === 0) changeBgmVolume(UNMUTE_PERCENT);
  };

  const toggleTts = () => {
    if (ttsEnabled && ttsVolume === 0) {
      changeTtsVolume(UNMUTE_PERCENT);
      return;
    }
    const next = voiceReader.toggle();
    setTtsEnabled(next);
    if (next && ttsVolume === 0) changeTtsVolume(UNMUTE_PERCENT);
  };

  const changeTtsVolume = (value: number) => {
    voiceReader.volume = value;
    setTtsVolume(value);
  };

  const changeBgmVolume = (value: number) => {
    bgmManager.volume = value;
    setBgmVolume(value);
  };

  // Thả thanh trượt giọng đọc: đọc thử một câu ngắn để nghe mức âm lượng (không ngắt khi đang đọc câu hỏi)
  const previewVoice = () => {
    if (voiceReader.isEnabled && !voiceReader.isSpeaking) {
      voiceReader.speak('Kiểm tra âm lượng giọng đọc');
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn('Lỗi khi chuyển chế độ toàn màn hình:', err);
    }
  };

  const ctrl =
    'h-8 px-3 rounded-lg flex items-center gap-2 text-[13px] font-medium border border-transparent cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C873]/40';
  const stateDot = (on: boolean) => (
    <span className={`w-1.5 h-1.5 rounded-full ${on ? 'bg-[#F7C873]' : 'border border-[#7C84BC]'}`} aria-hidden="true" />
  );

  return (
    <header className="relative w-full h-14 shrink-0 bg-[#05060F]/70 border-b border-[#EEF0FF]/[0.08] px-3 sm:px-6 flex items-center justify-between z-50">
      {/* Logo: đỉnh núi với chấm vàng ở đỉnh, cạnh tên sản phẩm */}
      <div className="flex items-center gap-2.5">
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true">
          <path d="M2 20 L9.5 9 L13 13.5 L16 9.5 L22 20 Z" fill="#EEF0FF" fillOpacity="0.9" />
          <circle cx="16" cy="5" r="2" fill="#F7C873" />
        </svg>
        <span className="hidden min-[430px]:block font-sans font-medium text-[15px] text-[#EEF0FF] whitespace-nowrap">
          Đấu trường trí tuệ
        </span>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        {/* Voice reading toggle + volume */}
        <button
          onClick={toggleTts}
          aria-pressed={ttsAudible}
          className={`${ctrl} ${ttsAudible ? 'text-[#EEF0FF] bg-[#141A44] border-[#EEF0FF]/[0.08]' : 'text-[#A6ACDB] hover:text-[#EEF0FF] hover:bg-[#141A44]'}`}
          title={ttsEnabled && ttsVolume === 0 ? 'Giọng đọc đang ở 0%: bấm để bật lại tiếng' : ttsEnabled ? 'Tắt đọc câu hỏi (Tiếng Việt)' : 'Bật đọc câu hỏi (Tiếng Việt)'}
        >
          <Headphones size={16} strokeWidth={1.5} className="text-[#A6ACDB]" />
          <span className="hidden sm:inline">Giọng đọc</span>
          {stateDot(ttsAudible)}
        </button>
        {/* Thiết bị không có giọng tiếng Việt: giọng đọc bị tắt để khỏi đọc nhầm bằng tiếng Anh */}
        {voiceStatus === 'missing' && (
          <div className="relative">
            <button
              onClick={() => setShowVoiceHelp((v) => !v)}
              className={`${ctrl} text-[#E0A458] hover:bg-[#141A44]`}
              title="Máy chưa có giọng đọc tiếng Việt: bấm để xem cách cài"
              aria-label="Máy chưa có giọng đọc tiếng Việt"
              aria-expanded={showVoiceHelp}
            >
              <AlertTriangle size={16} strokeWidth={1.5} />
              <span className="hidden lg:inline">Chưa có giọng Việt</span>
            </button>
            {showVoiceHelp && (
              <div
                role="dialog"
                className="rx-fade-up absolute right-0 top-full mt-2 w-[min(22rem,90vw)] z-[60] rounded-xl bg-[#0A0D22]/90 border border-[#EEF0FF]/10 shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-4 text-left"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-sans font-medium text-sm text-[#EEF0FF]">Thiết bị chưa có giọng đọc tiếng Việt</p>
                  <button onClick={() => setShowVoiceHelp(false)} className="text-[#A6ACDB] hover:text-[#EEF0FF] cursor-pointer" aria-label="Đóng">
                    <X size={16} strokeWidth={1.75} />
                  </button>
                </div>
                <p className="text-[13px] leading-5 text-[#A6ACDB] mb-2">
                  Giọng đọc câu hỏi đã được tạm tắt trên máy này để không đọc nhầm bằng tiếng Anh. Cài giọng tiếng Việt rồi tải lại trang:
                </p>
                <ul className="space-y-1.5 text-[13px] leading-5 text-[#EEF0FF] list-disc pl-4">
                  <li><span className="font-medium">Windows:</span> Cài đặt → Thời gian &amp; ngôn ngữ → Giọng nói → Thêm giọng nói → Tiếng Việt. Hoặc dùng trình duyệt Microsoft Edge (có sẵn giọng Hoài My, Nam Minh).</li>
                  <li><span className="font-medium">Android:</span> Cài đặt → Chuyển văn bản thành giọng nói → Google → cài dữ liệu giọng nói Tiếng Việt.</li>
                  <li><span className="font-medium">iPhone, iPad, Mac:</span> Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt (Linh).</li>
                </ul>
              </div>
            )}
          </div>
        )}
        <VolumeSlider
          className="hidden xl:flex mr-2"
          label="Âm lượng giọng đọc"
          value={ttsVolume}
          onChange={changeTtsVolume}
          onCommit={previewVoice}
          dimmed={!ttsEnabled}
        />

        {/* BGM Music toggle */}
        <button
          onClick={toggleBgm}
          aria-pressed={bgmAudible}
          className={`${ctrl} ${bgmAudible ? 'text-[#EEF0FF] bg-[#141A44] border-[#EEF0FF]/[0.08]' : 'text-[#A6ACDB] hover:text-[#EEF0FF] hover:bg-[#141A44]'}`}
          title={bgmEnabled && bgmVolume === 0 ? 'Nhạc nền đang ở 0%: bấm để bật lại tiếng' : bgmEnabled ? 'Nhạc nền đang bật (bấm để tắt)' : 'Nhạc nền đang tắt (bấm để bật)'}
        >
          <Music size={16} strokeWidth={1.5} className="text-[#A6ACDB]" />
          <span className="hidden md:inline">Nhạc nền</span>
          {stateDot(bgmAudible)}
        </button>
        <VolumeSlider
          className="hidden xl:flex mr-2"
          label="Âm lượng nhạc nền"
          value={bgmVolume}
          onChange={changeBgmVolume}
          dimmed={!bgmEnabled}
        />

        {/* Fullscreen toggle */}
        <button
          onClick={toggleFullscreen}
          aria-pressed={isFullscreen}
          className={`${ctrl} w-8 !px-0 justify-center ${isFullscreen ? 'text-[#EEF0FF] bg-[#141A44] border-[#EEF0FF]/[0.08]' : 'text-[#A6ACDB] hover:text-[#EEF0FF] hover:bg-[#141A44]'}`}
          title={isFullscreen ? 'Thu nhỏ màn hình (Esc)' : 'Mở toàn màn hình (F11)'}
          aria-label={isFullscreen ? 'Thu nhỏ màn hình' : 'Mở toàn màn hình'}
        >
          {isFullscreen ? <Minimize size={16} strokeWidth={1.5} /> : <Maximize size={16} strokeWidth={1.5} />}
        </button>

        {/* Leave room button */}
        {room && (
          <button
            onClick={leaveRoom}
            className={`${ctrl} ml-1 text-[#A6ACDB] border-[#EEF0FF]/10 hover:text-[#F2A3A5] hover:border-[#E5484D]/40`}
            title="Rời phòng"
          >
            <LogOut size={16} strokeWidth={1.5} />
            <span className="hidden sm:inline">Rời phòng</span>
          </button>
        )}
      </div>
    </header>
  );
};
