// Where the backend API lives.
// Running locally without Docker, the API is on port 5000.
// On Day 2, nginx will forward /api to the backend, and this becomes just '/api'.
window.API_URL = 'http://localhost:5000/api';
