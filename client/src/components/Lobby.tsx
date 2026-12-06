import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { GAME_CONFIG } from '@olympia/shared';
import { ANTI_CHEAT_RULE } from '../utils/antiCheatRules';
import { InviteLink } from './InviteLink';
import { AvatarPicker } from './AvatarPicker';
import { PlayerAvatar } from './PlayerAvatar';
import { SummitRoute } from './SummitRoute';
import { loadMyAvatar, saveMyAvatar } from '../utils/avatar';
import { ShieldAlert, Upload, Play, Copy, Check, X, Download, Info } from 'lucide-react';

/*
 * Bảng màu sảnh chờ (dải trung tính ánh mực, một màu nhấn vàng):
 *   nền #05060F · thẻ #0A0D22 · nổi #141A44 · viền rgba(238,240,245,0.08)
 *   chữ #EEF0FF / #A6ACDB / #7C84BC · nhấn #F7C873 · lỗi #E5484D · tốt #4CC38A
 */
/** Màu riêng của từng ghế thí sinh 1 đến 5, dùng cho dải đèn bục, số ghế và viền ảnh. */
export const SEAT_COLORS = ['#FF7A9C', '#5AA9FF', '#F7C873', '#4FD8A0', '#B79BFF'] as const;

const card = 'bg-[#0A0D22]/90 border border-[#EEF0FF]/[0.08]';
const label = 'block text-sm font-medium text-[#A6ACDB] mb-2';
const input =
  'w-full h-11 px-4 bg-[#05060F] border border-[#EEF0FF]/10 rounded-lg text-[#EEF0FF] placeholder-[#7C84BC] focus:outline-none focus:border-[#F7C873]/70 focus-visible:ring-2 focus-visible:ring-[#F7C873]/25 transition-colors duration-150';
const btnPrimary =
  'h-11 px-5 rounded-lg bg-[#F7C873] hover:bg-[#FBD796] text-[#05060F] font-medium text-[15px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-[background-color,transform] duration-150 disabled:opacity-60 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C873]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0D22]';
const btnSecondary =
  'h-11 px-5 rounded-lg bg-[#141A44] hover:bg-[#1B2255] text-[#EEF0FF] border border-[#EEF0FF]/10 font-medium text-[15px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-[background-color,transform] duration-150 disabled:opacity-60 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C873]/40';
const btnSmall =
  'h-8 px-3 rounded-lg bg-[#141A44] hover:bg-[#1B2255] text-[#EEF0FF] border border-[#EEF0FF]/10 text-[13px] font-medium flex items-center gap-2 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C873]/40';

export const Lobby: React.FC = () => {
  const room = useGameStore((s) => s.room);
  const myPlayer = useGameStore((s) => s.player);
  const createRoom = useGameStore((s) => s.createRoom);
  const joinRoom = useGameStore((s) => s.joinRoom);
  const switchSeat = useGameStore((s) => s.switchSeat);
  const startGame = useGameStore((s) => s.startGame);
  const kickPlayer = useGameStore((s) => s.kickPlayer);
  const setMyAvatar = useGameStore((s) => s.setAvatar);
  const [avatar, setAvatar] = useState(loadMyAvatar);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const chooseAvatar = (seed: string) => {
    setAvatar(seed);
    saveMyAvatar(seed);
  };
  const myToken = useGameStore((s) => s.myToken);

  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem('olympia_last_name') || '';
    } catch {
      return '';
    }
  });
  // Mở bằng link mời (?room=ABC123): hiện màn vào phòng nhanh, chỉ cần nhập tên
  const [invitedCode] = useState(() => {
    const pathMatch = window.location.pathname.match(/\/r\/([A-Za-z0-9]{6})/);
    const code = (pathMatch ? pathMatch[1] : new URLSearchParams(window.location.search).get('room') || '').toUpperCase();
    return /^[A-Z0-9]{6}$/.test(code) ? code : '';
  });
  const [showFullForm, setShowFullForm] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState(() => {
    const pathMatch = window.location.pathname.match(/\/r\/([A-Za-z0-9]{6})/);
    const searchParams = new URLSearchParams(window.location.search);
    const fromUrl = pathMatch ? pathMatch[1] : searchParams.get('room');
    return (fromUrl || localStorage.getItem('olympia_room_code') || '').toUpperCase();
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [seatNotice, setSeatNotice] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [uploadOk, setUploadOk] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  // If not joined yet:
  if (!room || !myPlayer) {
    const handleCreate = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!name.trim()) return setErrorMsg('Nhập tên người chơi');
      setIsCreating(true);
      setErrorMsg('');
      const res = await createRoom(name.trim());
      setIsCreating(false);
      if (!res.ok) setErrorMsg(res.error || 'Tạo phòng thất bại.');
      else rememberAfterEntering();
    };

    // Nhớ tên cho lần sau và bỏ ?room khỏi thanh địa chỉ (để rời phòng không bị mời lại phòng cũ)
    const rememberAfterEntering = () => {
      try {
        localStorage.setItem('olympia_last_name', name.trim());
      } catch {
        /* bộ nhớ trình duyệt bị chặn: bỏ qua */
      }
      if (window.location.search || /\/r\//.test(window.location.pathname)) {
        window.history.replaceState(null, '', '/');
      }
    };

    const handleJoin = async (e: React.FormEvent, code?: string) => {
      e.preventDefault();
      if (!name.trim()) return setErrorMsg('Nhập tên người chơi');
      if (!roomCodeInput.trim()) return setErrorMsg('Nhập mã phòng gồm 6 ký tự');
      setIsJoining(true);
      setErrorMsg('');
      const res = await joinRoom(name.trim(), (code || roomCodeInput).trim().toUpperCase());
      setIsJoining(false);
      if (!res.ok) setErrorMsg(res.error || 'Vào phòng thất bại.');
      else rememberAfterEntering();
    };

    const handleInvitedJoin = (e: React.FormEvent) => handleJoin(e, invitedCode);

    const errorBox = errorMsg && (
      <div className="mb-5 px-4 py-3 bg-[#E5484D]/10 border border-[#E5484D]/30 rounded-lg text-[#F2A3A5] text-sm" role="alert">
        {errorMsg}
      </div>
    );

    if (invitedCode && !showFullForm) {
      return (
        <div className="w-full h-full overflow-y-auto flex flex-col items-center p-4">
          <form onSubmit={handleInvitedJoin} className={`rx-fade-up my-auto w-full max-w-[420px] ${card} rounded-2xl p-6 sm:p-8 text-[#EEF0FF]`}>
            <p className="text-sm text-[#A6ACDB]">Bạn được mời vào phòng</p>
            <div className="mt-1 mb-6 font-digital text-[40px] leading-none font-medium tracking-[0.12em] text-[#F7C873] tabular-nums">
              {invitedCode}
            </div>

            {errorBox}

            <label className={label} htmlFor="invite-name">
              Tên hiển thị
            </label>
            <input
              id="invite-name"
              type="text"
              autoFocus
              placeholder="Ví dụ: Nguyễn Văn A"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              className={`${input} text-base`}
            />
            <div className="mt-5">
              <span className={label}>Ảnh đại diện</span>
              <AvatarPicker value={avatar} onChange={chooseAvatar} />
            </div>
            <button type="submit" disabled={isJoining} className={`${btnPrimary} mt-6 w-full`}>
              {isJoining ? 'Đang vào phòng…' : 'Vào phòng'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowFullForm(true);
                setErrorMsg('');
              }}
              className="mt-4 w-full text-sm text-[#A6ACDB] hover:text-[#EEF0FF] underline underline-offset-4 decoration-[#EEF0FF]/20 cursor-pointer transition-colors duration-150"
            >
              Không phải phòng này? Tạo phòng mới hoặc nhập mã khác
            </button>
          </form>
        </div>
      );
    }

    return (
      <div className="w-full h-full overflow-y-auto flex px-2 py-4 sm:px-4">
        <div className="rx-fade-up my-auto w-full grid lg:grid-cols-[400px_minmax(0,1fr)] xl:grid-cols-[420px_minmax(0,1fr)] gap-10 xl:gap-16 items-center">
          {/* Cột trái: tiêu đề + biểu mẫu */}
          <div className="w-full max-w-[420px] mx-auto lg:mx-0">
            <h1 className="font-display text-[44px] sm:text-[56px] xl:text-[64px] short:text-[40px] leading-[1.02] font-bold tracking-[-0.01em] text-[#EEF0FF]">
              Đấu trường <span className="block text-[#F7C873]">trí tuệ</span>
            </h1>
            <p className="mt-3 text-[15px] leading-[22px] text-[#A6ACDB]">
              Phòng thi theo format Đường lên đỉnh Olympia: bốn vòng, năm thí sinh, khán giả xem trực tiếp.
            </p>

            <div className={`mt-8 short:mt-5 ${card} rounded-2xl p-6 short:py-5 text-[#EEF0FF]`}>
              {errorBox}

              <label className={label} htmlFor="lobby-name">
                Tên hiển thị
              </label>
              <input
                id="lobby-name"
                type="text"
                placeholder="Ví dụ: Nguyễn Văn A"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                className={`${input} text-[15px]`}
              />

              <div className="mt-5">
                <span className={label}>Ảnh đại diện</span>
                <AvatarPicker value={avatar} onChange={chooseAvatar} />
              </div>

              <button onClick={handleCreate} disabled={isCreating} className={`${btnPrimary} mt-6 w-full`}>
                {isCreating ? 'Đang tạo phòng…' : 'Tạo phòng mới'}
              </button>

              <div className="my-5 flex items-center gap-3 text-[13px] text-[#7C84BC]">
                <span className="h-px flex-1 bg-[#EEF0FF]/[0.08]" />
                hoặc vào phòng có sẵn
                <span className="h-px flex-1 bg-[#EEF0FF]/[0.08]" />
              </div>

              <form onSubmit={(e) => handleJoin(e)} className="flex gap-2">
                <label htmlFor="lobby-code" className="sr-only">
                  Mã phòng
                </label>
                <input
                  id="lobby-code"
                  type="text"
                  placeholder="Mã phòng, ví dụ ABC123"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  maxLength={6}
                  className={`${input} flex-1 min-w-0 font-digital text-base tracking-[0.12em] tabular-nums placeholder:font-sans placeholder:text-sm placeholder:tracking-normal`}
                />
                <button type="submit" disabled={isJoining} className={`${btnSecondary} shrink-0`}>
                  {isJoining ? 'Đang vào…' : 'Vào phòng'}
                </button>
              </form>
            </div>
          </div>

          {/* Cột phải: lộ trình bốn vòng lên đỉnh */}
          <SummitRoute className="hidden lg:block" />
        </div>
      </div>
    );
  }

  // Inside Lobby (Waiting Room)
  const isHost = room.hostId === myPlayer.id;
  const myRole = myPlayer.role || 'player';
  const contestants = room.players.filter((p) => (p.role || 'player') === 'player');
  const viewers = room.players.filter((p) => p.role === 'viewer');
  const connectedContestants = contestants.filter((p) => p.connected);
  const canStart = isHost && connectedContestants.length >= GAME_CONFIG.MIN_PLAYERS_FOR_TEST;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSeatClick = async (targetRole: 'player' | 'viewer', targetSeat: number) => {
    if (myPlayer.seat === targetSeat && myRole === targetRole) {
      return;
    }

    const isTaken = room.players.some(
      (p) => (p.role || 'player') === targetRole && p.seat === targetSeat && p.id !== myPlayer.id
    );
    if (isTaken) {
      setSeatNotice('Ghế này đã có người ngồi, hãy chọn một ghế trống khác.');
      setTimeout(() => setSeatNotice(''), 3000);
      return;
    }

    setSeatNotice('');
    // Instant optimistic role/seat switch
    const res = await switchSeat(targetRole, targetSeat);
    if (!res.ok && res.error) {
      setSeatNotice(res.error);
      setTimeout(() => setSeatNotice(''), 3000);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileInput = e.target;
    const file = fileInput.files?.[0];
    // Đặt lại ô chọn file để chọn lại đúng file đó (sau khi sửa trong Excel) vẫn có tác dụng
    fileInput.value = '';
    if (!file) return;

    setUploadOk(null);
    setUploadStatus('Đang tải và xử lý bộ đề…');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('roomCode', room.code);
    formData.append('hostToken', myToken || '');

    try {
      const res = await fetch('/api/upload-questions', {
        method: 'POST',
        body: formData,
      });
      // Lỗi từ máy chủ / proxy có thể không phải JSON
      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (data?.ok) {
        setUploadOk(true);
        const filled: string[] = data.filled || [];
        setUploadStatus(
          `Đã nạp bộ đề "${data.questionSet.title}".` +
            (filled.length ? ` Phần file chưa có (${filled.join(', ')}) được lấy ngẫu nhiên từ kho câu hỏi.` : '')
        );
      } else {
        setUploadOk(false);
        setUploadStatus(
          data?.errors?.length
            ? `Bộ đề chưa hợp lệ:\n- ${data.errors.join('\n- ')}`
            : data?.error ||
              (res.status === 413
                ? 'File quá lớn (tối đa 25MB).'
                : `Không nạp được bộ đề (mã lỗi ${res.status}). Vui lòng thử lại.`)
        );
      }
    } catch (err: any) {
      setUploadOk(false);
      setUploadStatus(`Không kết nối được máy chủ: ${err.message}`);
    }
  };

  const kickButton = (playerId: string, playerName: string, small = false) => (
    <button
      onClick={(e) => {
        e.stopPropagation();
        kickPlayer(playerId);
      }}
      title={`Mời ${playerName} ra khỏi phòng`}
      aria-label={`Mời ${playerName} ra khỏi phòng`}
      className={`absolute z-10 flex items-center justify-center rounded-md bg-[#141A44] border border-[#EEF0FF]/10 text-[#7C84BC] hover:text-[#E5484D] hover:border-[#E5484D]/40 transition-colors duration-150 cursor-pointer ${
        small ? '-top-2 -right-2 w-5 h-5' : 'top-2 right-2 w-6 h-6'
      }`}
    >
      <X size={small ? 12 : 14} strokeWidth={1.75} />
    </button>
  );

  return (
    <div className="w-full h-full flex flex-col gap-4 py-3 px-2 sm:px-3 max-w-6xl xl:max-w-7xl mx-auto overflow-hidden text-[#EEF0FF]">
      {/* Đầu trang: tên trang, mã phòng, vai trò */}
      <div className="w-full flex flex-wrap items-end justify-between gap-x-6 gap-y-3 shrink-0">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <div>
            <p className="text-[13px] text-[#7C84BC]">Sảnh chờ</p>
            <h2 className="font-sans text-xl sm:text-2xl font-medium leading-tight">Chuẩn bị trận đấu</h2>
          </div>
          <div className="flex items-end gap-3">
            <div>
              <p className="text-[13px] text-[#7C84BC]">Mã phòng</p>
              <span className="block font-digital text-[28px] sm:text-[32px] leading-none font-medium tracking-[0.12em] text-[#F7C873] tabular-nums">
                {room.code}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleCopyCode} className={`${btnSmall} w-8 !px-0 justify-center`} title="Sao chép mã phòng" aria-label="Sao chép mã phòng">
                {copied ? <Check size={16} strokeWidth={1.75} className="text-[#4CC38A]" /> : <Copy size={16} strokeWidth={1.75} className="text-[#A6ACDB]" />}
              </button>
              <InviteLink roomCode={room.code} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 text-[13px] text-[#A6ACDB]">
          <span className="hidden md:flex items-center gap-2">
            <Info size={16} strokeWidth={1.5} className="text-[#7C84BC]" />
            Bấm ô trống để đổi ghế
          </span>
          <span className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${myRole === 'viewer' ? 'bg-[#A6ACDB]' : 'bg-[#F7C873]'}`} />
            {myRole === 'viewer' ? `Bạn là khán giả${isHost ? ', chủ phòng' : ''}` : `Bạn là thí sinh${isHost ? ', chủ phòng' : ''}`}
          </span>
        </div>
      </div>

      {seatNotice && (
        <div className="w-full px-4 py-2 bg-[#E5484D]/10 border border-[#E5484D]/30 rounded-lg text-[#F2A3A5] text-sm flex items-center justify-between gap-3 shrink-0">
          <span>{seatNotice}</span>
          <button onClick={() => setSeatNotice('')} className="text-[#F2A3A5] hover:text-[#EEF0FF] cursor-pointer" aria-label="Đóng thông báo">
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Luật chống gian lận: nhắc trước khi trận đấu bắt đầu */}
      {GAME_CONFIG.ANTI_CHEAT.ENABLED && (
        <div role="note" className={`w-full px-4 py-3 ${card} rounded-xl text-[13px] leading-5 text-[#A6ACDB] flex items-start gap-3 shrink-0`}>
          <ShieldAlert size={16} strokeWidth={1.5} className="text-[#7C84BC] shrink-0 mt-0.5" />
          <span>
            <span className="text-[#EEF0FF] font-medium">Luật chống gian lận. </span>
            {ANTI_CHEAT_RULE} Cả phòng sẽ được thông báo mỗi lần vi phạm.
          </span>
        </div>
      )}

      {/* Khu ghế ngồi */}
      <div className="flex-1 min-h-0 flex flex-col justify-center gap-8 w-full">
        {/* Bục thí sinh */}
        <section className="w-full">
          <div className="flex items-baseline justify-between mb-3 px-1">
            <h3 className="font-sans text-[15px] font-medium flex items-baseline gap-2">
              Thí sinh
              <span className="font-digital text-[13px] text-[#7C84BC] tabular-nums">{contestants.length}/5</span>
            </h3>
            <span className="text-[13px] text-[#7C84BC]">Thi đấu và tính điểm</span>
          </div>
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {([1, 2, 3, 4, 5] as const).map((seatNum) => {
              const player = room.players.find((p) => (p.role || 'player') === 'player' && p.seat === seatNum);
              const isMe = !!player && player.id === myPlayer.id;
              const isEmpty = !player;

              const c = SEAT_COLORS[seatNum - 1];

              return (
                <div
                  key={`player-${seatNum}`}
                  onClick={() => isEmpty && handleSeatClick('player', seatNum)}
                  onKeyDown={(e) => isEmpty && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), handleSeatClick('player', seatNum))}
                  role={isEmpty ? 'button' : undefined}
                  tabIndex={isEmpty ? 0 : undefined}
                  style={
                    {
                      '--seat': c,
                      background: isEmpty ? `${c}12` : `linear-gradient(180deg, ${c}4D 0%, ${c}1F 100%)`,
                      borderColor: isEmpty ? `${c}66` : isMe ? c : `${c}80`,
                    } as React.CSSProperties
                  }
                  className={`group relative rounded-xl overflow-hidden flex flex-col transition-[border-color,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--seat)] ${
                    isEmpty ? 'border border-dashed hover:brightness-125 cursor-pointer' : isMe ? 'border-2' : 'border'
                  }`}
                  title={player ? (isMe ? 'Vị trí của bạn' : player.name) : 'Bấm để ngồi vào ghế này'}
                >
                  {/* Dải màu của ghế ở mép trên, như đèn bục trong trường quay */}
                  {isHost && player && !isMe && kickButton(player.id, player.name)}

                  {/* Thân bục: ảnh và tên */}
                  <div className="flex flex-col items-center justify-center gap-2 px-2 h-[96px] sm:h-[120px] lg:h-[148px]">
                    {player ? (
                      <SeatAvatar player={player} color={c} isMe={isMe} onEdit={() => setAvatarModalOpen(true)} />
                    ) : (
                      <span className="w-11 h-11 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full border border-dashed" style={{ borderColor: `${c}80`, background: `${c}14` }} />
                    )}
                    <span
                      className={`text-[13px] sm:text-sm text-center truncate max-w-full px-1 ${
                        player ? (player.connected ? 'text-[#EEF0FF] font-medium' : 'text-[#A6ACDB]') : 'text-[#A6ACDB] group-hover:text-[#EEF0FF]'
                      }`}
                    >
                      {player ? player.name : <span className="group-hover:hidden">Ghế trống</span>}
                      {!player && <span className="hidden group-hover:inline">Ngồi vào đây</span>}
                    </span>
                  </div>

                  {/* Mặt trước bục: số ghế trên nền màu của ghế */}
                  <div
                    className={`h-9 sm:h-10 flex items-center justify-between px-3 ${isEmpty ? 'border-t border-dashed' : ''}`}
                    style={isEmpty ? { borderColor: `${c}66` } : { background: c }}
                  >
                    <span className="font-digital text-base sm:text-lg font-medium leading-none tabular-nums" style={{ color: isEmpty ? c : '#05060F' }}>
                      {String(seatNum).padStart(2, '0')}
                    </span>
                    {player && (
                      <span className="hidden sm:block text-xs font-medium text-right truncate text-[#05060F]">
                        {!player.connected ? 'Mất kết nối' : isMe ? 'Bạn' : room.hostId === player.id ? 'Chủ phòng' : null}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Ghế khán giả: nhỏ hơn, kém nổi bật hơn bục thí sinh */}
        <section className="w-full">
          <div className="flex items-baseline justify-between mb-3 px-1">
            <h3 className="font-sans text-sm font-medium text-[#A6ACDB] flex items-baseline gap-2">
              Khán giả
              <span className="font-digital text-[13px] text-[#7C84BC] tabular-nums">
                {viewers.length}/{GAME_CONFIG.MAX_VIEWERS}
              </span>
            </h3>
            <span className="text-[13px] text-[#7C84BC]">Xem trực tiếp, thả cảm xúc, dự đoán</span>
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {Array.from({ length: GAME_CONFIG.MAX_VIEWERS }, (_, i) => i + 1).map((seatNum) => {
              const player = room.players.find((p) => p.role === 'viewer' && p.seat === seatNum);
              const isMe = !!player && player.id === myPlayer.id;
              const isEmpty = !player;

              return (
                <div
                  key={`viewer-${seatNum}`}
                  onClick={() => isEmpty && handleSeatClick('viewer', seatNum)}
                  onKeyDown={(e) => isEmpty && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), handleSeatClick('viewer', seatNum))}
                  role={isEmpty ? 'button' : undefined}
                  tabIndex={isEmpty ? 0 : undefined}
                  className={`group relative rounded-lg flex flex-col items-center justify-center gap-1 h-14 sm:h-[60px] px-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C873]/50 ${
                    isEmpty
                      ? 'border border-dashed border-[#EEF0FF]/[0.14] hover:border-[#F7C873]/40 cursor-pointer'
                      : isMe
                      ? 'bg-[#161C4A] border border-[#F7C873]/50'
                      : 'bg-[#0A0D22]/90 border border-[#EEF0FF]/[0.08]'
                  }`}
                  title={player ? (isMe ? 'Vị trí của bạn (khán giả)' : `${player.name} (khán giả)`) : `Ghế khán giả ${seatNum}: bấm để chuyển sang`}
                >
                  {isHost && player && !isMe && kickButton(player.id, player.name, true)}

                  {player ? (
                    <>
                      <button
                        type="button"
                        disabled={!isMe}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isMe) setAvatarModalOpen(true);
                        }}
                        title={isMe ? 'Đổi ảnh đại diện' : undefined}
                        className={isMe ? 'cursor-pointer rounded-full' : 'cursor-default'}
                      >
                        <PlayerAvatar player={player} size={24} dimmed={!player.connected} className="sm:!w-7 sm:!h-7" />
                      </button>
                      <span className={`w-full text-center truncate text-[11px] leading-tight ${isMe ? 'text-[#F7C873]' : player.connected ? 'text-[#A6ACDB]' : 'text-[#7C84BC]'}`}>
                        {player.name}
                      </span>
                    </>
                  ) : (
                    <span className="font-digital text-[13px] text-[#7C84BC] group-hover:text-[#A6ACDB] tabular-nums">
                      {String(seatNum).padStart(2, '0')}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Kết quả nạp bộ đề: hiện đầy đủ (nhiều dòng), không bị cắt */}
      {isHost && uploadStatus && (
        <div
          role="status"
          className={`w-full px-4 py-3 rounded-lg border text-[13px] leading-5 whitespace-pre-line max-h-32 overflow-y-auto shrink-0 flex items-start justify-between gap-3 ${
            uploadOk === false
              ? 'bg-[#E5484D]/10 border-[#E5484D]/30 text-[#F2A3A5]'
              : uploadOk
              ? 'bg-[#4CC38A]/10 border-[#4CC38A]/30 text-[#8FDCB5]'
              : 'bg-[#0A0D22]/90 border-[#EEF0FF]/[0.08] text-[#A6ACDB]'
          }`}
        >
          <span className="min-w-0 break-words">{uploadStatus}</span>
          <button onClick={() => setUploadStatus('')} className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer" aria-label="Đóng thông báo">
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Thanh điều khiển cuối trang */}
      {isHost ? (
        <div className={`w-full ${card} rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0`}>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[13px] text-[#A6ACDB] mr-1">Bộ đề</span>
            <a href="/api/question-template" download="olympia_bo_de_mau.xlsx" className={btnSmall} title="Tải file Excel mẫu">
              <Download size={16} strokeWidth={1.5} className="text-[#A6ACDB]" />
              File mẫu
            </a>
            <label className={btnSmall}>
              <Upload size={16} strokeWidth={1.5} className="text-[#A6ACDB]" />
              Nạp file .xlsx hoặc .json
              <input type="file" accept=".xlsx,.xls,.json" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[13px] text-[#7C84BC]">
              Thí sinh trực tuyến{' '}
              <span className={`font-digital tabular-nums ${connectedContestants.length >= GAME_CONFIG.MIN_PLAYERS_FOR_TEST ? 'text-[#EEF0FF]' : 'text-[#A6ACDB]'}`}>
                {connectedContestants.length}/{GAME_CONFIG.MIN_PLAYERS_FOR_TEST}
              </span>
            </span>
            <button onClick={startGame} disabled={!canStart} className={canStart ? btnPrimary : `${btnSecondary} !cursor-not-allowed text-[#7C84BC]`}>
              <Play size={16} strokeWidth={1.75} />
              Bắt đầu trận đấu
            </button>
          </div>
        </div>
      ) : (
        <div className={`w-full ${card} rounded-xl px-4 h-12 text-[13px] text-[#A6ACDB] shrink-0 flex items-center justify-center gap-2`}>
          Đang chờ chủ phòng bắt đầu trận đấu
          {myRole === 'viewer' && <span className="text-[#7C84BC]">· bạn đang xem với tư cách khán giả</span>}
        </div>
      )}

      {avatarModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#05060F]/80 flex items-center justify-center p-4" onClick={() => setAvatarModalOpen(false)}>
          <div
            role="dialog"
            aria-label="Đổi ảnh đại diện"
            className={`rx-fade-up w-full max-w-sm ${card} rounded-2xl p-5 text-[#EEF0FF]`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-sans font-medium text-[15px]">Đổi ảnh đại diện</h3>
              <button
                type="button"
                onClick={() => setAvatarModalOpen(false)}
                aria-label="Đóng"
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#A6ACDB] hover:bg-[#141A44] hover:text-[#EEF0FF] cursor-pointer transition-colors duration-150"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>
            <AvatarPicker
              value={myPlayer.avatar || avatar}
              onChange={(seed) => {
                setAvatar(seed);
                setMyAvatar(seed);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

/** Ảnh đại diện trên bục thí sinh, viền theo màu ghế; ảnh của chính mình bấm được để đổi. */
const SeatAvatar: React.FC<{
  player: { avatar?: string; name: string; connected: boolean };
  color: string;
  isMe: boolean;
  onEdit: () => void;
}> = ({ player, color, isMe, onEdit }) => {
  const img = (
    <span className="inline-flex rounded-full p-[3px]" style={{ background: player.connected ? color : '#7C84BC' }}>
      <PlayerAvatar player={player} size={44} dimmed={!player.connected} className="block bg-[#05060F] sm:!w-12 sm:!h-12 lg:!w-14 lg:!h-14" />
    </span>
  );
  if (!isMe) return img;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onEdit();
      }}
      title="Đổi ảnh đại diện"
      className="rounded-full cursor-pointer active:scale-[0.97] transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C873]/50"
    >
      {img}
    </button>
  );
};
