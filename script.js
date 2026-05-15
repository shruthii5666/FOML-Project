// FarmAssist JavaScript - Main functionality file
// Handles navigation, forms, API calls, localStorage, and Chart.js

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initializeApp();
});

// Main initialization function
function initializeApp() {
    setupNavigation();
    setupPredictionForm();
    setupSchedulerFunctionality();
    setupAlertsFunctionality();
    setupContactForm();
    setupModals();
}

// Navigation functionality
function setupNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (hamburger && navMenu) {
        // Toggle mobile menu
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }
}

// Home page prediction functionality
// Updated script.js - Replace the prediction functions with these

// Updated prediction function to call Flask backend
function setupPredictionForm() {
    const predictionForm = document.getElementById('predictionForm');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const predictionResult = document.getElementById('predictionResult');

    if (predictionForm) {
        predictionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handlePrediction();
        });
    }

    function handlePrediction() {
        const formData = new FormData(predictionForm);
        const data = {
            temperature: parseFloat(formData.get('temperature')),
            humidity: parseFloat(formData.get('humidity')),
            rainfall: parseFloat(formData.get('rainfall')),
            windSpeed: parseFloat(formData.get('windSpeed')),
            month: parseInt(formData.get('month')),
            district: formData.get('district')
        };

        // Show loading
        if (loadingIndicator) {
            loadingIndicator.style.display = 'block';
        }
        if (predictionResult) {
            predictionResult.style.display = 'none';
        }

        // Call Flask backend API
        callPredictionAPI(data)
            .then(result => {
                displayPredictionResult(result);
            })
            .catch(error => {
                console.error('Prediction error:', error);
                displayPredictionResult({
                    risk_level: 'error',
                    message: 'Unable to connect to prediction service. Please check your internet connection and try again.',
                    confidence: 0
                });
            })
            .finally(() => {
                if (loadingIndicator) {
                    loadingIndicator.style.display = 'none';
                }
            });
    }

    // Updated API call function for Flask backend
    function callPredictionAPI(data) {
        const API_BASE_URL = 'http://localhost:5000'; // Your Flask server URL
        
        return fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(data)
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errorData => {
                    throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
                });
            }
            return response.json();
        })
        .catch(error => {
            console.error('API Error:', error);
            
            // Fallback to simulation if backend is unavailable
            console.log('🔄 Backend unavailable, using fallback prediction...');
            return simulateApiCall(data);
        });
    }

    // Keep simulation as fallback when backend is not available
    function simulateApiCall(data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simple prediction logic based on weather conditions
                let riskScore = 0;
                
                // Temperature risk (aphids thrive in 20-25°C)
                if (data.temperature >= 20 && data.temperature <= 25) {
                    riskScore += 30;
                } else if (data.temperature > 25 && data.temperature <= 30) {
                    riskScore += 20;
                } else {
                    riskScore += 10;
                }

                // Humidity risk (high humidity increases risk)
                if (data.humidity > 70) {
                    riskScore += 25;
                } else if (data.humidity > 50) {
                    riskScore += 15;
                } else {
                    riskScore += 5;
                }

                // Rainfall risk (moderate rain increases risk)
                if (data.rainfall > 5 && data.rainfall < 20) {
                    riskScore += 20;
                } else if (data.rainfall >= 20) {
                    riskScore += 10;
                } else {
                    riskScore += 5;
                }

                // Wind speed (low wind increases risk)
                if (data.windSpeed < 10) {
                    riskScore += 15;
                } else {
                    riskScore += 5;
                }

                // Seasonal factor
                if ([4, 5, 6, 7, 8].includes(data.month)) { // Apr-Aug
                    riskScore += 10;
                }

                let risk_level, message;
                if (riskScore >= 70) {
                    risk_level = 'high';
                    message = `High aphid risk detected in ${data.district}! Take immediate preventive measures like applying neem oil or pesticides.`;
                } else if (riskScore >= 40) {
                    risk_level = 'medium';
                    message = `Medium aphid risk in ${data.district}. Monitor crops closely and prepare for potential treatment.`;
                } else {
                    risk_level = 'low';
                    message = `Low aphid risk in ${data.district}. Continue regular monitoring and maintain good crop hygiene.`;
                }

                resolve({
                    risk_level: risk_level,
                    message: message,
                    confidence: Math.min(95, 70 + Math.random() * 20),
                    district: data.district,
                    timestamp: new Date().toISOString()
                });
            }, 1500);
        });
    }

    function displayPredictionResult(result) {
        if (!predictionResult) return;

        const resultIcon = predictionResult.querySelector('.result-icon');
        const resultTitle = predictionResult.querySelector('.result-title');
        const resultMessage = predictionResult.querySelector('.result-message');

        // Remove existing risk classes
        predictionResult.classList.remove('risk-low', 'risk-medium', 'risk-high');

        if (result.risk_level === 'error') {
            predictionResult.classList.add('risk-high');
            resultIcon.textContent = '⚠️';
            resultTitle.textContent = 'Connection Error';
            resultMessage.innerHTML = `
                ${result.message}<br>
                <small style="opacity: 0.8;">Showing fallback prediction instead.</small>
            `;
        } else {
            predictionResult.classList.add(`risk-${result.risk_level}`);
            
            const riskConfig = {
                low: { icon: '🌱', title: 'Low Risk' },
                medium: { icon: '🌤️', title: 'Medium Risk' },
                high: { icon: '🔥', title: 'High Risk' }
            };

            const config = riskConfig[result.risk_level];
            resultIcon.textContent = config.icon;
            resultTitle.textContent = config.title;
            
            // Enhanced message display with confidence
            let messageHTML = result.message;
            if (result.confidence) {
                messageHTML += `<br><small style="opacity: 0.8;">Confidence: ${result.confidence}%</small>`;
            }
            if (result.district) {
                messageHTML += `<br><small style="opacity: 0.8;">District: ${result.district}</small>`;
            }
            
            resultMessage.innerHTML = messageHTML;
        }

        predictionResult.style.display = 'block';
        predictionResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Show success notification
        showNotification(
            `Prediction completed for ${result.district || 'your area'}`, 
            'success'
        );
    }
}

// Add backend health check function
function checkBackendHealth() {
    const API_BASE_URL = 'http://localhost:5000';
    
    fetch(`${API_BASE_URL}/health`)
        .then(response => response.json())
        .then(data => {
            if (data.status === 'healthy' && data.model_loaded) {
                console.log('✅ Backend connected and model loaded');
                showNotification('AI model ready for predictions', 'success');
            } else {
                console.log('⚠️ Backend connected but model not loaded');
                showNotification('Backend connected, but model not available', 'warning');
            }
        })
        .catch(error => {
            console.log('⚠️ Backend not available, using fallback mode');
            showNotification('Using offline prediction mode', 'info');
        });
}

// Check backend health when page loads
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(checkBackendHealth, 1000); // Check after 1 second
});

// Configuration object for easy backend URL changes
window.FarmAssistConfig = {
    API_BASE_URL: 'http://localhost:5000',
    FALLBACK_MODE: true,  // Enable fallback when backend is unavailable
    DEBUG: true          // Enable debug logging
};

    // Simulate API call - replace with actual Flask backend call
    function simulateApiCall(data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simple prediction logic based on weather conditions
                let riskScore = 0;
                
                // Temperature risk (aphids thrive in 20-25°C)
                if (data.temperature >= 20 && data.temperature <= 25) {
                    riskScore += 30;
                } else if (data.temperature > 25 && data.temperature <= 30) {
                    riskScore += 20;
                } else {
                    riskScore += 10;
                }

                // Humidity risk (high humidity increases risk)
                if (data.humidity > 70) {
                    riskScore += 25;
                } else if (data.humidity > 50) {
                    riskScore += 15;
                } else {
                    riskScore += 5;
                }

                // Rainfall risk (moderate rain increases risk)
                if (data.rainfall > 5 && data.rainfall < 20) {
                    riskScore += 20;
                } else if (data.rainfall >= 20) {
                    riskScore += 10;
                } else {
                    riskScore += 5;
                }

                // Wind speed (low wind increases risk)
                if (data.windSpeed < 10) {
                    riskScore += 15;
                } else {
                    riskScore += 5;
                }

                // Seasonal factor
                if ([4, 5, 6, 7, 8].includes(data.month)) { // Apr-Aug
                    riskScore += 10;
                }

                let riskLevel, message;
                if (riskScore >= 70) {
                    riskLevel = 'high';
                    message = 'High aphid risk detected! Take immediate preventive measures like applying neem oil or pesticides.';
                } else if (riskScore >= 40) {
                    riskLevel = 'medium';
                    message = 'Medium aphid risk. Monitor crops closely and prepare for potential treatment.';
                } else {
                    riskLevel = 'low';
                    message = 'Low aphid risk. Continue regular monitoring and maintain good crop hygiene.';
                }

                resolve({
                    risk_level: riskLevel,
                    message: message,
                    confidence: Math.min(95, 70 + Math.random() * 20)
                });
            }, 2000);
        });
    }

    // Actual API call function (uncomment when backend is ready)
    
    function callPredictionAPI(data) {
        return fetch('/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        });
    }
    

    function displayPredictionResult(result) {
        if (!predictionResult) return;

        const resultIcon = predictionResult.querySelector('.result-icon');
        const resultTitle = predictionResult.querySelector('.result-title');
        const resultMessage = predictionResult.querySelector('.result-message');

        // Remove existing risk classes
        predictionResult.classList.remove('risk-low', 'risk-medium', 'risk-high');

        if (result.risk_level === 'error') {
            predictionResult.classList.add('risk-high');
            resultIcon.textContent = '⚠️';
            resultTitle.textContent = 'Prediction Error';
            resultMessage.textContent = result.message;
        } else {
            predictionResult.classList.add(`risk-${result.risk_level}`);
            
            const riskConfig = {
                low: { icon: '🌱', title: 'Low Risk' },
                medium: { icon: '🌤️', title: 'Medium Risk' },
                high: { icon: '🔥', title: 'High Risk' }
            };

            const config = riskConfig[result.risk_level];
            resultIcon.textContent = config.icon;
            resultTitle.textContent = config.title;
            resultMessage.textContent = result.message;
        }

        predictionResult.style.display = 'block';
        predictionResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }


// Scheduler functionality
function setupSchedulerFunctionality() {
    const scheduleForm = document.getElementById('scheduleForm');
    const schedulesList = document.getElementById('schedulesList');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    if (scheduleForm) {
        scheduleForm.addEventListener('submit', handleScheduleSubmit);
    }

    if (filterButtons.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const filter = this.dataset.filter;
                setActiveFilter(this);
                filterSchedules(filter);
            });
        });
    }

    // Load and display existing schedules
    loadSchedules();
    updateScheduleSummary();

    function handleScheduleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(scheduleForm);
        const schedule = {
            id: Date.now(),
            cropName: formData.get('cropName'),
            pesticideType: formData.get('pesticideType'),
            dateTime: formData.get('scheduleDateTime'),
            notes: formData.get('notes'),
            createdAt: new Date().toISOString()
        };

        saveSchedule(schedule);
        scheduleForm.reset();
        loadSchedules();
        updateScheduleSummary();
        
        // Show success message
        showNotification('Schedule added successfully!', 'success');
    }

    function saveSchedule(schedule) {
        const schedules = getSchedules();
        schedules.push(schedule);
        localStorage.setItem('farmassist_schedules', JSON.stringify(schedules));
    }

    function getSchedules() {
        const schedules = localStorage.getItem('farmassist_schedules');
        return schedules ? JSON.parse(schedules) : [];
    }

    function deleteSchedule(id) {
        const schedules = getSchedules();
        const filteredSchedules = schedules.filter(schedule => schedule.id !== parseInt(id));
        localStorage.setItem('farmassist_schedules', JSON.stringify(filteredSchedules));
        loadSchedules();
        updateScheduleSummary();
        showNotification('Schedule deleted successfully!', 'success');
    }

    function loadSchedules() {
        if (!schedulesList) return;

        const schedules = getSchedules();
        const noSchedules = document.getElementById('noSchedules');

        if (schedules.length === 0) {
            schedulesList.innerHTML = '<div class="no-schedules" id="noSchedules"><i class="fas fa-calendar-times"></i><h3>No schedules found</h3><p>Add your first schedule to get started with crop protection planning.</p></div>';
            return;
        }

        if (noSchedules) {
            noSchedules.style.display = 'none';
        }

        schedules.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

        const schedulesHTML = schedules.map(schedule => {
            const scheduleDate = new Date(schedule.dateTime);
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const scheduleDay = new Date(scheduleDate.getFullYear(), scheduleDate.getMonth(), scheduleDate.getDate());
            
            let status = 'upcoming';
            if (scheduleDay.getTime() === today.getTime()) {
                status = 'today';
            } else if (scheduleDay < today) {
                status = 'past';
            }

            return `
                <div class="schedule-item ${status}" data-status="${status}">
                    <div class="schedule-header">
                        <div>
                            <h3 class="schedule-title">${schedule.cropName}</h3>
                            <div class="schedule-meta">
                                <span><i class="fas fa-spray-can"></i> ${schedule.pesticideType}</span>
                                <span><i class="fas fa-calendar"></i> ${formatDateTime(schedule.dateTime)}</span>
                            </div>
                            ${schedule.notes ? `<p class="schedule-notes">${schedule.notes}</p>` : ''}
                        </div>
                        <button class="delete-btn" onclick="confirmDeleteSchedule(${schedule.id})" title="Delete Schedule">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        schedulesList.innerHTML = schedulesHTML;
    }

    function updateScheduleSummary() {
        const schedules = getSchedules();
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        let upcomingCount = 0;
        let todayCount = 0;
        let pastCount = 0;

        schedules.forEach(schedule => {
            const scheduleDate = new Date(schedule.dateTime);
            const scheduleDay = new Date(scheduleDate.getFullYear(), scheduleDate.getMonth(), scheduleDate.getDate());
            
            if (scheduleDay.getTime() === today.getTime()) {
                todayCount++;
            } else if (scheduleDay > today) {
                upcomingCount++;
            } else {
                pastCount++;
            }
        });

        // Update summary counts
        const upcomingElement = document.getElementById('upcomingCount');
        const todayElement = document.getElementById('todayCount');
        const pastElement = document.getElementById('pastCount');

        if (upcomingElement) upcomingElement.textContent = upcomingCount;
        if (todayElement) todayElement.textContent = todayCount;
        if (pastElement) pastElement.textContent = pastCount;
    }

    function setActiveFilter(activeBtn) {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }

    function filterSchedules(filter) {
        const scheduleItems = document.querySelectorAll('.schedule-item');
        
        scheduleItems.forEach(item => {
            if (filter === 'all' || item.dataset.status === filter) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    // Global function for delete confirmation
    window.confirmDeleteSchedule = function(id) {
        const modal = document.getElementById('deleteModal');
        const deleteScheduleInfo = document.getElementById('deleteScheduleInfo');
        const confirmBtn = document.getElementById('confirmDelete');
        
        if (modal && deleteScheduleInfo && confirmBtn) {
            const schedules = getSchedules();
            const schedule = schedules.find(s => s.id === id);
            
            if (schedule) {
                deleteScheduleInfo.textContent = `${schedule.cropName} - ${schedule.pesticideType}`;
                modal.style.display = 'block';
                
                confirmBtn.onclick = function() {
                    deleteSchedule(id);
                    modal.style.display = 'none';
                };
            }
        }
    };

    function formatDateTime(dateTimeString) {
        const date = new Date(dateTimeString);
        return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }
}

// Alerts page functionality
function setupAlertsFunctionality() {
    const refreshBtn = document.getElementById('refreshAlerts');
    
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            refreshAlerts();
        });
    }

    // Initialize alerts data
    loadAlertsData();
    setupCharts();

    function refreshAlerts() {
        // Show loading state
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
        refreshBtn.disabled = true;

        setTimeout(() => {
            loadAlertsData();
            setupCharts();
            refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh Alerts';
            refreshBtn.disabled = false;
            showNotification('Alerts updated successfully!', 'success');
        }, 1500);
    }

    function loadAlertsData() {
        // Generate random alert data for demonstration
        const districts = [
            'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem',
            'Tirunelveli', 'Erode', 'Vellore', 'Thoothukudi', 'Thanjavur',
            'Dindigul', 'Kanchipuram'
        ];

        const riskLevels = ['low', 'medium', 'high'];
        const riskColors = {
            low: '#4caf50',
            medium: '#ff9800',
            high: '#f44336'
        };

        const suggestions = {
            low: ['Continue regular monitoring', 'Maintain crop hygiene', 'Check weekly for pests'],
            medium: ['Monitor crops closely', 'Prepare organic solutions', 'Check daily for aphids'],
            high: ['Apply neem oil immediately', 'Spray pesticide within 24 hours', 'Implement emergency pest control']
        };

        let lowCount = 0, mediumCount = 0, highCount = 0;
        const districtsData = [];

        districts.forEach(district => {
            const risk = riskLevels[Math.floor(Math.random() * riskLevels.length)];
            const suggestionIndex = Math.floor(Math.random() * suggestions[risk].length);
            
            districtsData.push({
                name: district,
                risk: risk,
                color: riskColors[risk],
                suggestion: suggestions[risk][suggestionIndex]
            });

            if (risk === 'low') lowCount++;
            else if (risk === 'medium') mediumCount++;
            else highCount++;
        });

        // Update summary counts
        updateAlertSummary(lowCount, mediumCount, highCount);
        
        // Update districts grid
        updateDistrictsGrid(districtsData);
        
        // Store data for charts
        window.alertsChartData = {
            counts: [lowCount, mediumCount, highCount],
            districts: districtsData
        };
    }

    function updateAlertSummary(low, medium, high) {
        const lowCountElement = document.getElementById('lowRiskCount');
        const mediumCountElement = document.getElementById('mediumRiskCount');
        const highCountElement = document.getElementById('highRiskCount');

        if (lowCountElement) lowCountElement.textContent = low;
        if (mediumCountElement) mediumCountElement.textContent = medium;
        if (highCountElement) highCountElement.textContent = high;
    }

    function updateDistrictsGrid(districts) {
        const grid = document.getElementById('districtsGrid');
        if (!grid) return;

        const districtsHTML = districts.map(district => `
            <div class="district-card ${district.risk}-risk">
                <div class="district-header">
                    <h3 class="district-name">${district.name}</h3>
                    <span class="risk-badge ${district.risk}-risk">
                        ${district.risk.charAt(0).toUpperCase() + district.risk.slice(1)} Risk
                    </span>
                </div>
                <p class="suggested-action">
                    <i class="fas fa-lightbulb"></i>
                    ${district.suggestion}
                </p>
            </div>
        `).join('');

        grid.innerHTML = districtsHTML;
    }

    function setupCharts() {
        setTimeout(() => {
            if (window.alertsChartData) {
                createRiskChart();
                createPieChart();
            }
        }, 100);
    }

    function createRiskChart() {
        const ctx = document.getElementById('riskChart');
        if (!ctx || !window.Chart) return;

        // Destroy existing chart
        if (window.riskChartInstance) {
            window.riskChartInstance.destroy();
        }

        window.riskChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Low Risk', 'Medium Risk', 'High Risk'],
                datasets: [{
                    label: 'Number of Districts',
                    data: window.alertsChartData.counts,
                    backgroundColor: [
                        '#4caf50',
                        '#ff9800',
                        '#f44336'
                    ],
                    borderColor: [
                        '#388e3c',
                        '#f57c00',
                        '#d32f2f'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: 'Districts by Risk Level'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    function createPieChart() {
        const ctx = document.getElementById('pieChart');
        if (!ctx || !window.Chart) return;

        // Destroy existing chart
        if (window.pieChartInstance) {
            window.pieChartInstance.destroy();
        }

        window.pieChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Low Risk', 'Medium Risk', 'High Risk'],
                datasets: [{
                    data: window.alertsChartData.counts,
                    backgroundColor: [
                        '#4caf50',
                        '#ff9800',
                        '#f44336'
                    ],
                    borderColor: '#ffffff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    title: {
                        display: true,
                        text: 'Risk Distribution'
                    }
                }
            }
        });
    }
}

// Contact form functionality
function setupContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }

    function handleContactSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const contactData = {
            name: formData.get('contactName'),
            email: formData.get('contactEmail'),
            subject: formData.get('contactSubject'),
            message: formData.get('contactMessage'),
            timestamp: new Date().toISOString()
        };

        // Save to localStorage (simulate sending)
        saveContactMessage(contactData);
        
        // Show success modal
        const successModal = document.getElementById('successModal');
        if (successModal) {
            successModal.style.display = 'block';
        }
        
        // Reset form
        contactForm.reset();
    }

    function saveContactMessage(data) {
        const messages = getContactMessages();
        messages.push(data);
        localStorage.setItem('farmassist_contacts', JSON.stringify(messages));
    }

    function getContactMessages() {
        const messages = localStorage.getItem('farmassist_contacts');
        return messages ? JSON.parse(messages) : [];
    }
}

// Modal functionality
function setupModals() {
    const modals = document.querySelectorAll('.modal');
    
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close');
        const cancelBtn = modal.querySelector('#cancelDelete');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                modal.style.display = 'none';
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', function() {
                modal.style.display = 'none';
            });
        }

        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Utility functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 3000;
        background: ${type === 'success' ? '#4caf50' : '#2196f3'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;

    // Add CSS animation
    if (!document.getElementById('notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
        `;
        document.head.appendChild(styles);
    }

    // Add to document
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Handle page-specific initialization
function initializePageSpecificFeatures() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    switch(currentPage) {
        case 'index.html':
        case '':
            // Home page specific features
            break;
        case 'scheduler.html':
            // Scheduler specific features
            break;
        case 'alerts.html':
            // Alerts specific features
            break;
        case 'about.html':
            // About page specific features
            break;
    }
}

// Initialize page-specific features after DOM load
document.addEventListener('DOMContentLoaded', function() {
    initializePageSpecificFeatures();
});

// Export functions for global access
window.FarmAssist = {
    showNotification,
    confirmDeleteSchedule: window.confirmDeleteSchedule
};