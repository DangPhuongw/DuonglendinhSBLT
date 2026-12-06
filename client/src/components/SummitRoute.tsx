import React from 'react';
import { GAME_CONFIG } from '@olympia/shared';

/**
 * Lộ trình một trận: bốn vòng thi là bốn chặng leo lên đỉnh núi.
 * Số liệu lấy từ GAME_CONFIG để luôn khớp với luật thật của trò chơi.
 */
const STAGES = [
  {
    name: 'Khởi động',
    color: '#4FD8A0',
    fact: `${GAME_CONFIG.KHOI_DONG.RIENG_QUESTIONS_PER_PLAYER} câu riêng mỗi ghế, ${GAME_CONFIG.KHOI_DONG.CHUNG_QUESTIONS} câu chung`,
    at: [130, 312],
  },
  {
    name: 'Vượt chướng ngại vật',
    color: '#5AA9FF',
    fact: `${GAME_CONFIG.VCNV.ROW_COUNT} hàng ngang, một từ khóa`,
    at: [270, 258],
  },
  {
    name: 'Tăng tốc',
    color: '#FF7A9C',
    fact: `${GAME_CONFIG.TANG_TOC.QUESTION_COUNT} câu, ${GAME_CONFIG.TANG_TOC.TIME_SECONDS} giây mỗi câu`,
    at: [400, 198],
  },
  {
    name: 'Về đích',
    color: '#F7C873',
    fact: `Gói ${Object.keys(GAME_CONFIG.VE_DICH.PACKAGES).join(', ').replace(/, (\d+)$/, ' hoặc $1')} điểm`,
    at: [560, 58],
  },
] as const;

// Mỗi đoạn đường mòn mang màu của chặng nó dẫn tới
const SEGMENTS = ['M40 346 L130 312', 'M130 312 L200 300 L270 258', 'M270 258 L330 248 L400 198', 'M400 198 L460 160 L520 104 L560 58'];

export const SummitRoute: React.FC<{ className?: string }> = ({ className = '' }) => (
  <figure className={className}>

    {/* Núi là bóng tối đứng trước dải ngân hà thật phía sau: phần trời của hình để trong suốt */}
    <svg viewBox="0 0 700 360" className="block w-full h-auto" role="img" aria-label="Bốn vòng thi xếp thành đường leo lên đỉnh núi dưới bầu trời sao">
      <defs>
        <linearGradient id="sr-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E1336" />
          <stop offset="1" stopColor="#070A1C" />
        </linearGradient>
        <linearGradient id="sr-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#151B48" stopOpacity="0.9" />
          <stop offset="1" stopColor="#0A0D22" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Dãy núi xa */}
      <path d="M0 360 L0 236 L90 206 L160 228 L240 170 L310 198 L372 160 L440 186 L620 124 L700 150 L700 360 Z" fill="url(#sr-far)" />
      {/* Ngọn núi chính */}
      <path
        d="M0 360 L0 330 L60 318 L130 296 L200 280 L270 240 L330 228 L400 180 L455 150 L520 92 L560 58 L590 80 L640 116 L700 134 L700 360 Z"
        fill="url(#sr-near)"
      />
      {/* Ánh sao viền sống núi */}
      <path
        d="M0 330 L60 318 L130 296 L200 280 L270 240 L330 228 L400 180 L455 150 L520 92 L560 58 L590 80 L640 116 L700 134"
        fill="none"
        stroke="#EEF0FF"
        strokeOpacity="0.18"
        strokeWidth="1"
      />

      {/* Đường mòn */}
      {SEGMENTS.map((d, i) => (
        <path key={d} d={d} fill="none" stroke={STAGES[i].color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.5 8" />
      ))}

      {/* Các chặng */}
      {STAGES.map((s, i) => {
        const last = i === STAGES.length - 1;
        return (
          <g key={s.name} transform={`translate(${s.at[0]} ${s.at[1]})`}>
            <circle r={last ? 17 : 14} fill={s.color} stroke="#070A1C" strokeWidth="3" />
            <text y="4.5" textAnchor="middle" fontFamily="Oxanium, 'Chakra Petch', monospace" fontSize="13" fontWeight="500" fill="#05060F">
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>

    <ol className="grid grid-cols-4 bg-[#0A0D22]/90 border border-[#EEF0FF]/[0.08] rounded-2xl overflow-hidden">
      {STAGES.map((s, i) => (
        <li key={s.name} className={`px-5 py-4 ${i > 0 ? 'border-l border-[#EEF0FF]/[0.08]' : ''}`}>
          <span className="flex items-center gap-2 font-digital text-[13px] tabular-nums" style={{ color: s.color }}>
            <span className="w-2 h-2 rounded-full" style={{ background: s.color }} aria-hidden="true" />
            0{i + 1}
          </span>
          <p className="mt-2 text-sm font-medium text-[#EEF0FF] leading-5">{s.name}</p>
          <p className="mt-1 text-[13px] text-[#A6ACDB] leading-5">{s.fact}</p>
        </li>
      ))}
    </ol>
  </figure>
);
