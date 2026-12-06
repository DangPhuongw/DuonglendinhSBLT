import React, { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { PlayerAvatar } from './PlayerAvatar';
import { randomAvatarSeed } from '../utils/avatar';

const OPTION_COUNT = 10;
const makeOptions = () => Array.from({ length: OPTION_COUNT }, randomAvatarSeed);

interface Props {
  value: string;
  onChange: (seed: string) => void;
}

/** Ảnh đang chọn + một lưới ảnh ngẫu nhiên để chọn, có nút đổi bộ ảnh khác. */
export const AvatarPicker: React.FC<Props> = ({ value, onChange }) => {
  const [options, setOptions] = useState(makeOptions);

  return (
    <div className="flex items-center gap-4">
      <PlayerAvatar seed={value} size={64} className="ring-1 ring-[#F7C873]/70 bg-[#05060F]" />
      <div className="flex-1 min-w-0">
        <div className="grid grid-cols-5 gap-2">
          {options.map((seed) => (
            <button
              key={seed}
              type="button"
              onClick={() => onChange(seed)}
              aria-label="Chọn ảnh đại diện này"
              aria-pressed={seed === value}
              className={`justify-self-center w-10 h-10 flex items-center justify-center rounded-full cursor-pointer active:scale-[0.97] transition-[box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C873]/50 ${
                seed === value ? 'ring-1 ring-[#F7C873]' : 'ring-1 ring-[#EEF0FF]/10 hover:ring-[#EEF0FF]/30'
              }`}
            >
              <PlayerAvatar seed={seed} size={34} />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOptions(makeOptions())}
          className="mt-2 inline-flex items-center gap-2 text-[13px] text-[#A6ACDB] hover:text-[#EEF0FF] cursor-pointer transition-colors duration-150"
        >
          <Shuffle size={16} strokeWidth={1.5} /> Bộ ảnh khác
        </button>
      </div>
    </div>
  );
};
