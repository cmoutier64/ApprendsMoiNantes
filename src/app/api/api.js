import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000/api", // base URL de tes routes Next.js
    headers: {
        "Content-Type": "application/json",
    },
});

export default api;