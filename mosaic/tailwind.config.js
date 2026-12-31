/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{html,jsx,tsx,vue,js,ts}"],
  theme: {
    extend: {
      // frappe-ui palette (MIT), same as the POS theme
      colors: {
        gray: { 50: '#F8F8F8', 100: '#F3F3F3', 200: '#EDEDED', 300: '#E2E2E2', 400: '#C7C7C7', 500: '#737373', 600: '#5F5F5F', 700: '#525252', 800: '#383838', 900: '#171717' },
        blue: { 50: '#F2F9FF', 100: '#E6F4FF', 200: '#C8E6FF', 300: '#A7D7FD', 400: '#73BBF6', 500: '#0289F7', 600: '#007BE0', 700: '#0070CC', 800: '#005CA3', 900: '#004880' },
        green: { 50: '#F2FDF4', 100: '#E4FAEB', 200: '#C3F9D3', 300: '#A6EFC0', 400: '#86E0A8', 500: '#46B37E', 600: '#278F5E', 700: '#137949', 800: '#075E35', 900: '#173B2C' },
        red: { 50: '#FFF7F7', 100: '#FFE7E7', 200: '#FFD8D8', 300: '#FDC2C2', 400: '#F79596', 500: '#E03636', 600: '#CC2929', 700: '#B52A2A', 800: '#941F1F', 900: '#6B1515' },
        amber: { 50: '#FDFAED', 100: '#FFF7D3', 200: '#FEEDA9', 300: '#FBDB73', 400: '#FBCC55', 500: '#E79913', 600: '#DB7706', 700: '#B35309', 800: '#91400D', 900: '#763813' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        '28': '28px', // Define a custom margin-top value
      },
    },
  },
  plugins: [],
}

