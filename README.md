# FarmAssist - AI-Powered Crop Protection System

A fully responsive, multipage website designed to help farmers predict and prevent pest outbreaks using AI technology and weather data analysis.

## 🌟 Features

### 🏠 Home Dashboard (`index.html`)
- **Aphid Risk Prediction**: Input weather data (temperature, humidity, rainfall, wind speed, month, district) to get color-coded risk assessments
- **Real-time API Integration**: Ready to connect to Flask backend `/predict` endpoint
- **Weather Widget**: Current weather conditions display
- **Smart Farming Tips**: Educational content for farmers

### 📅 Pesticide Scheduler (`scheduler.html`)
- **Task Management**: Add, view, and delete pesticide/farming schedules
- **Local Storage**: All schedules saved locally with persistent data
- **Smart Filtering**: Filter schedules by status (upcoming, today, past, all)
- **Color-coded Status**: Visual indicators for different schedule states
- **Schedule Summary**: Real-time statistics dashboard

### 🚨 Regional Alerts (`alerts.html`)
- **District Risk Mapping**: Visual grid showing pest risk levels across regions
- **Interactive Charts**: Bar charts and pie charts using Chart.js
- **Live Data Refresh**: Button to regenerate alert data
- **Emergency Contacts**: Quick access to agricultural support numbers
- **Risk Distribution Analytics**: Visual representation of regional threats

### ℹ️ About & Contact (`about.html`)
- **Mission & Features**: Comprehensive information about the platform
- **How It Works**: Step-by-step guide for farmers
- **Contact Form**: Local storage-based message system with success notifications
- **Social Media Integration**: Links to Facebook, WhatsApp, and email

## 🎨 Design Features

### Color Scheme (Nature-Inspired)
- **Primary Green**: `#2e7d32` - Trust and growth
- **Light Green**: `#81c784` - Freshness and nature
- **Accent Yellow**: `#ffeb3b` - Energy and optimism
- **Clean Backgrounds**: White and light gray for readability

### Typography
- **Google Fonts**: Poppins (300, 400, 600 weights)
- **Readable hierarchy**: Clear headings and body text
- **Mobile-optimized**: Scalable text for all devices

### Responsive Design
- **Mobile-first approach**: Works from 320px screens up
- **Breakpoints**: 768px (tablet), 1024px (desktop)
- **Hamburger navigation**: Collapsible menu for mobile
- **Grid layouts**: Adaptive content organization

## 🛠️ Technical Stack

- **Frontend**: Pure HTML5, CSS3, JavaScript (ES6+)
- **Charts**: Chart.js for data visualization
- **Icons**: Font Awesome 6.0
- **Storage**: Local Storage for persistence (no backend required)
- **API Ready**: Fetch API integration for Flask backend

## 📁 File Structure

```
FarmAssist/
├── index.html          # Home dashboard with prediction form
├── scheduler.html      # Pesticide scheduling system
├── alerts.html        # Regional pest alerts with charts
├── about.html         # About page with contact form
├── styles.css         # Complete responsive stylesheet
├── script.js          # All JavaScript functionality
└── README.md          # This documentation
```

## 🚀 Getting Started

### 1. Basic Setup
1. Download all files to a folder
2. Open `index.html` in a web browser
3. Navigate between pages using the top navigation

### 2. Flask Backend Integration (Optional)
To connect the prediction form to your Flask backend:

```javascript
// Replace the simulateApiCall function in script.js with:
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
```

Expected API response format:
```json
{
    "risk_level": "low|medium|high",
    "message": "Detailed risk assessment message",
    "confidence": 85.5
}
```

### 3. Customization

#### Adding New Districts
Edit the `districts` array in `script.js` (setupAlertsFunctionality function):
```javascript
const districts = [
    'Your District 1',
    'Your District 2',
    // Add more districts
];
```

#### Modifying Pesticide Types
Update the dropdown options in `scheduler.html` and the array in `script.js`.

#### Changing Colors
Modify CSS variables in `styles.css`:
```css
:root {
    --primary-color: #your-color;
    --secondary-color: #your-color;
    /* etc. */
}
```

## 📱 Mobile Features

- **Touch-friendly**: Large tap targets and buttons
- **Swipe navigation**: Smooth transitions and animations
- **Optimized forms**: Easy input on mobile keyboards
- **Readable text**: Proper font sizes for mobile screens
- **Fast loading**: Optimized assets and minimal dependencies

## 🔧 Key JavaScript Functions

### Prediction System
- `handlePrediction()`: Processes weather data and shows risk assessment
- `simulateApiCall()`: Mock API call with intelligent risk calculation
- `displayPredictionResult()`: Shows color-coded results with animations

### Scheduler System
- `saveSchedule()`: Stores schedules in localStorage
- `loadSchedules()`: Retrieves and displays all schedules
- `filterSchedules()`: Filters schedules by status
- `updateScheduleSummary()`: Updates dashboard statistics

### Alerts System
- `loadAlertsData()`: Generates regional alert data
- `setupCharts()`: Creates Chart.js visualizations
- `refreshAlerts()`: Updates all alert information

## 🌐 Browser Compatibility

- **Modern browsers**: Chrome, Firefox, Safari, Edge (latest versions)
- **Mobile browsers**: iOS Safari, Chrome Mobile, Samsung Internet
- **JavaScript**: ES6+ features used (requires modern browser)
- **CSS**: Grid and Flexbox (IE11 not supported)

## 🔒 Data Storage

- **Local Storage**: All user data stored in browser
- **No backend required**: Fully functional without server
- **Privacy-focused**: No data sent to external servers
- **Persistent**: Data survives browser refresh/restart

## 🎯 Farmer-Friendly Design

- **Simple language**: Clear, non-technical instructions
- **Visual feedback**: Color-coded alerts and status indicators
- **Large buttons**: Easy interaction on mobile devices
- **Minimal clicks**: Essential information accessible quickly
- **Offline-ready**: Core functionality works without internet

## 📞 Support & Contact

The contact form saves messages locally and shows success confirmations. In a production environment, integrate with your email service or backend.

## 🌾 Agricultural Focus

Specifically designed for:
- **Crop protection**: Pest prediction and management
- **Scheduling**: Pesticide and farming task planning
- **Regional awareness**: District-level pest monitoring
- **Sustainable farming**: Organic and eco-friendly recommendations

---

**FarmAssist** - Empowering farmers with smart technology for sustainable agriculture. 🌱

Built with ❤️ for the farming community.