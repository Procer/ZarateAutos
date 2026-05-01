/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/frontend/**/*.{html,js}"
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "main-bg": "#0f1117",
                "card-bg": "#1a1d26",
                "brand-coral": "#ff5f56",
                "text-sec": "#94a3b8",
                "success": "#10b981",
                "danger": "#f87171"
            }
        }
    },
    plugins: [
        require('@tailwindcss/forms'),
        require('@tailwindcss/container-queries'),
    ],
}
