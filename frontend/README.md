# VELOCE — Luxury Cars Platform

A full-stack web application for a luxury car showroom featuring an interactive car browsing experience, order management system, and user authentication.

## 🚀 Features

- **Interactive Showroom** - Browse luxury cars with 3D visualization
- **Order System** - Place orders for vehicles with customization options
- **User Authentication** - Login/logout with profile management
- **Order History** - Track and view past orders
- **Custom Cursor** - Enhanced interactive cursor experience
- **Responsive Design** - Mobile-friendly interface
- **Real-time Data** - MongoDB integration for persistent storage

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM (Object Data Modeling)
- **CORS** - Cross-Origin Resource Sharing
- **dotenv** - Environment variable management

### Frontend
- **HTML5** - Markup structure
- **CSS3** - Styling and animations
- **Vanilla JavaScript** - Client-side interactivity
- **Three.js** - 3D car visualization (optional)
- **Google Fonts** - Bebas Neue, Rajdhani, Montserrat

## 📁 Project Structure

```
full-stack/
├── backend/
│   ├── package.json          # Backend dependencies
│   ├── server.js             # Express server & API
│   └── .env                  # Environment variables
├── frontend/
│   ├── index.html            # Homepage
│   ├── showroom.html         # Car showroom page
│   ├── order.html            # Order placement page
│   ├── history.html          # Order history page
│   ├── login.html            # Login page
│   ├── style.css             # Main stylesheet
│   ├── script.js             # Global JavaScript utilities
│   ├── auth.js               # Authentication management
│   ├── order.js              # Order functionality
│   ├── history.js            # Order history management
│   ├── three-cars.js         # 3D car visualization
│   └── showroom.html         # Showroom display
└── README.md                 # This file
```

## 🚦 Getting Started

### Prerequisites
- **Node.js** (v14 or higher)
- **MongoDB** (local or cloud instance)

### Installation

1. **Clone/Setup the project directory**
   ```bash
   cd full-stack
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the `backend` directory:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/veloceDB
   PORT=5000
   ```

4. **Start the Backend Server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

5. **Frontend Setup**
   - Open `frontend/index.html` in a local web server (e.g., Live Server extension)
   - Or use Python: `python -m http.server 8000` (then visit `http://localhost:8000`)

## 📊 Database Schema

### Order Schema
The MongoDB database stores orders with the following structure:

```javascript
{
  orderId:      String (unique),
  userId:       String (required),
  userName:     String,
  userEmail:    String,
  carKey:       String (required),
  carName:      String (required),
  brand:        String,
  color:        String,
  colorName:    String,
  price:        Number (required),
  fullName:     String (required, trimmed),
  // ... additional customer details
}
```

## 🔌 API Endpoints

### Base URL
```
http://localhost:5000
```

### GET Endpoints
- `GET /all-orders` - Fetch all orders
- `GET /user/orders/:userId` - Fetch orders for a specific user
- `GET /order/:orderId` - Fetch a single order by ID

### POST Endpoints
- `POST /order` - Create a new order
- `POST /login` - User login endpoint

### PUT Endpoints
- `PUT /order/:orderId` - Update an existing order

### DELETE Endpoints
- `DELETE /order/:orderId` - Delete an order

## 🔐 Authentication

Users are authenticated through localStorage:
- Login credentials stored client-side
- User profile includes: name, email, avatar
- Session persists across page refreshes
- Logout clears stored credentials

## 🌈 Features Breakdown

### Homepage (`index.html`)
- Hero section with custom cursor
- Stats counter animation
- Particle effects in background
- Navigation to other sections

### Showroom (`showroom.html`)
- Browse available luxury cars
- 3D visualization using Three.js
- Filter and search functionality
- Detailed car information

### Order Page (`order.html`)
- Order placement form
- Car selection and customization
- User validation

### History Page (`history.html`)
- View all user orders
- Order details and tracking
- Order management options

### Login Page (`login.html`)
- User authentication form
- Profile management
- Secure session handling

## 📝 Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start with auto-reload (requires nodemon)

### Frontend
- No build step required
- Serve files via local web server

## 🎨 Styling

- Modern gradient backgrounds
- Smooth animations and transitions
- Custom fonts for luxury aesthetic
- Responsive grid layouts
- Interactive hover effects

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally or connection string is correct
- Check `.env` file for correct `MONGO_URI`

### CORS Errors
- Confirm backend is running on expected port
- Verify frontend API calls use correct base URL

### Frontend Not Loading
- Use a local web server (not `file://` protocol)
- Check browser console for errors

## 📄 Environment Variables

Create `.env` in the backend folder:

```
MONGO_URI=mongodb://127.0.0.1:27017/veloceDB
PORT=5000
NODE_ENV=development
```

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit for review

## 📧 Support

For issues or questions, please check the codebase comments and logging output in the browser console and server terminal.

---

**VELOCE** — Where Luxury Meets Innovation 🏎️
