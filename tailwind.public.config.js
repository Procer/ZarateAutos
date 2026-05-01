/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/public-site/**/*.{html,js}"
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                brand: "#0f1117",
                accent: "#ff5f56"
            }
        }
    },
    plugins: [
        require('@tailwindcss/forms'),
        require('@tailwindcss/container-queries'),
    ],
}
