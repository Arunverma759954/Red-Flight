/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'brand-red': '#D91019',
                'brand-dark': '#1a1a1a',
            },
            fontFamily: {
                sans: ['Arial', 'Helvetica', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
