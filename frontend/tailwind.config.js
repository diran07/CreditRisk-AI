/** @type {import("tailwindcss").Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        fintech: {
          50: "#eef3ff",
          100: "#d7e2ff",
          500: "#2d5bff",
          700: "#1639b8",
          900: "#0b1437"
        }
      }
    }
  },
  plugins: [],
};
