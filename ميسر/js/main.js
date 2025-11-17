// Main JavaScript file
// This file contains utility functions and initialization code

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Website loaded successfully');
    
    // Set active nav link based on current page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
});

// Utility function to format numbers
function formatNumber(num) {
    return new Intl.NumberFormat('ar-SA').format(num);
}

// Utility function to save to localStorage
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error('Error saving to storage:', e);
    }
}

// Utility function to load from localStorage
function loadFromStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Error loading from storage:', e);
        return null;
    }
}

// Export for use in other files
if (typeof window !== 'undefined') {
    window.utils = {
        formatNumber,
        saveToStorage,
        loadFromStorage
    };
}

