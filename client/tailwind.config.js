/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Màn hình thấp (điện thoại nằm ngang, laptop dưới 800px chiều cao): thu gọn phần đầu trang chủ
      screens: {
        short: { raw: '(max-height: 800px)' },
      },
      fontFamily: {
        // Thân chữ: Be Vietnam Pro (thiết kế cho tiếng Việt). Tiêu đề: Chakra Petch (vát góc, kiểu kỹ thuật).
        // Số điểm / mã phòng: Oxanium (vuông vức, kiểu bảng điện tử), rơi về Chakra Petch với dấu tiếng Việt.
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Chakra Petch"', '"Be Vietnam Pro"', 'sans-serif'],
        display: ['"Chakra Petch"', '"Be Vietnam Pro"', 'sans-serif'],
        mono: ['"Oxanium"', '"Chakra Petch"', 'monospace'],
        digital: ['"Oxanium"', '"Chakra Petch"', 'sans-serif'],
      },
      colors: {
        // ===== Galaxy tokens =====
        space: {
          void: '#05060F',
          deep: '#080B1E',
          surface: '#0A0D22',
          elevated: '#11163A',
          line: '#262E66',
        },
        star: {
          gold: '#F7C873',
          pale: '#FBE0A8',
          ice: '#7CB4FF',
          violet: '#9B7BFF',
          rose: '#FF5D8F',
          mint: '#43E6B5',
        },
        dark: {
          bg: '#05060F',
          surface: '#0A0D22',
          elevated: '#11163A',
          border: '#262E66',
          card: '#0A0D22',
        },
        accent: {
          yellow: '#F7C873',
          cyan: '#7CB4FF',
          purple: '#9B7BFF',
          danger: '#FF5D8F',
          success: '#43E6B5',
        },
        arenaText: {
          primary: '#EEF0FF',
          secondary: '#A6ACDB',
          muted: '#6D75AD',
        },
        arena: {
          white: '#EEF0FF',
          bg: '#05060F',
          surface: '#0A0D22',
          elevated: '#11163A',
          border: '#262E66',
          yellow: '#F7C873',
          black: '#05060F',
          pink: '#FF5D8F',
          coral: '#FF5D8F',
          mint: '#43E6B5',
          purple: '#9B7BFF',
          blue: '#7CB4FF',
          textPrimary: '#EEF0FF',
          textSecondary: '#A6ACDB',
          textMuted: '#6D75AD',
        },
        answer: {
          a: '#FF5D8F',
          b: '#7CB4FF',
          c: '#F7C873',
          d: '#43E6B5',
        },
        olympia: {
          gold: '#F7C873',
          blue: '#7CB4FF',
          darkBlue: '#05060F',
          red: '#FF5D8F',
          green: '#43E6B5',
        }
      },
      boxShadow: {
        // Không quầng sáng màu: "glow-*" chỉ còn là một viền mảnh cùng màu, độ sâu đến từ bậc nền
        'glow-yellow': '0 0 0 1px rgba(247, 200, 115, 0.35)',
        'glow-yellow-lg': '0 0 0 1px rgba(247, 200, 115, 0.5)',
        'glow-cyan': '0 0 0 1px rgba(124, 180, 255, 0.35)',
        'glow-cyan-lg': '0 0 0 1px rgba(124, 180, 255, 0.5)',
        'glow-purple': '0 0 0 1px rgba(155, 123, 255, 0.35)',
        'glow-danger': '0 0 0 1px rgba(255, 93, 143, 0.35)',
        'glow-danger-lg': '0 0 0 1px rgba(255, 93, 143, 0.5)',
        'glow-success': '0 0 0 1px rgba(67, 230, 181, 0.35)',
        'dark-card': '0 8px 24px -12px rgba(0, 0, 0, 0.6)',
        'dark-elevated': '0 12px 32px -16px rgba(0, 0, 0, 0.7)',
        'neo-sm': 'none',
        'neo': '0 4px 12px rgba(0, 0, 0, 0.35)',
        'neo-lg': '0 8px 24px rgba(0, 0, 0, 0.5)',
      },
      borderWidth: {
        '1': '1px',
        '2': '2px',
        '3': '3px',
      },
      // Góc bo nhỏ và gọn hơn: bớt vẻ "viên thuốc / app mẫu", hợp tinh thần khoang điều khiển
      // Bo góc theo tầng: nút 8, thẻ 12, khối lớn 16, bảng 20
      borderRadius: {
        'sm': '4px',
        'md': '6px',
        'lg': '8px',
        'xl': '12px',
        '2xl': '16px',
        '3xl': '20px',
      }
    },
  },
  plugins: [],
}
