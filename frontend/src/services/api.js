import axios from 'axios';

const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ||
        'http://localhost:5000/api',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const getErrorMessage = (error) => {
    const response = error.response?.data;

    if (response?.errors?.length) {
        return response.errors
            .map((item) => `${item.field}: ${item.message}`)
            .join('; ');
    }

    return (
        response?.message ||
        error.message ||
        'Something went wrong'
    );
};

export default api;