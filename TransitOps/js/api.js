/**
 * API Client for TransitOps Frontend
 * Handles authentication, base URLs, and common fetch operations.
 */

const API_BASE_URL = 'http://localhost:5000/api/v1';

const ApiService = {
    // Helper to get headers with authentication token
    getHeaders(isFormData = false) {
        const token = localStorage.getItem('token');
        const headers = {};
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        // Don't set Content-Type for FormData, the browser will set it with the boundary
        if (!isFormData) {
            headers['Content-Type'] = 'application/json';
        }
        
        return headers;
    },

    // Global response handler
    async handleResponse(response) {
        if (response.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
            throw new Error('Session expired. Please log in again.');
        }

        const data = await response.json().catch(() => ({}));
        
        if (!response.ok) {
            const errorMessage = data.message || data.error || 'An unexpected error occurred';
            throw new Error(errorMessage);
        }
        
        return data;
    },

    // GET Request
    async get(endpoint) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'GET',
                headers: this.getHeaders(),
            });
            return await this.handleResponse(response);
        } catch (error) {
            console.error(`API GET ${endpoint} Error:`, error);
            throw error;
        }
    },

    // POST Request
    async post(endpoint, payload, isFormData = false) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: this.getHeaders(isFormData),
                body: isFormData ? payload : JSON.stringify(payload),
            });
            return await this.handleResponse(response);
        } catch (error) {
            console.error(`API POST ${endpoint} Error:`, error);
            throw error;
        }
    },

    // PUT Request
    async put(endpoint, payload, isFormData = false) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'PUT',
                headers: this.getHeaders(isFormData),
                body: isFormData ? payload : JSON.stringify(payload),
            });
            return await this.handleResponse(response);
        } catch (error) {
            console.error(`API PUT ${endpoint} Error:`, error);
            throw error;
        }
    },

    // DELETE Request
    async delete(endpoint) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'DELETE',
                headers: this.getHeaders(),
            });
            return await this.handleResponse(response);
        } catch (error) {
            console.error(`API DELETE ${endpoint} Error:`, error);
            throw error;
        }
    }
};

// Check Auth Status on Page Load (excluding login page)
document.addEventListener('DOMContentLoaded', () => {
    const isLoginPage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
    const token = localStorage.getItem('token');
    
    if (!isLoginPage && !token) {
        // Redirect to login if accessing protected page without token
        window.location.href = 'index.html';
    } else if (isLoginPage && token) {
        // Redirect to dashboard if accessing login while already authenticated
        window.location.href = 'dashboard.html';
    }
});
