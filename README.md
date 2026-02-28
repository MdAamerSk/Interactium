# Interactive Periodic Table with Smart Filters, Learning Mode, and Data Visualization

A full-stack MERN web application for exploring the periodic table of elements with interactive features, learning tools, and data visualizations.

## Features

- **Interactive Periodic Table**: Explore elements with detailed information, hover tooltips, and modal views
- **Smart Filters**: Filter elements by phase, group, period, category, and more
- **Search Functionality**: Search elements by name, symbol, or atomic number with autocomplete
- **Learning Mode**: Study elements with interactive flashcards
- **Quiz Mode**: Test your knowledge with multiple-choice questions
- **Data Visualization**: Explore element properties through interactive charts
- **Multilingual Support**: Available in English, Hindi, Marathi, and Urdu
- **Dark/Light Mode**: Toggle between light and dark themes
- **User Authentication**: Create an account to save preferences and track quiz scores
- **Responsive Design**: Works on desktop and mobile devices
- **Animations**: Engaging animations and micro-interactions throughout the application

## Tech Stack

### Frontend
- React.js
- React Router for navigation
- GSAP for animations
- Chart.js for data visualization
- i18next for internationalization
- Tailwind CSS for styling

### Backend
- Node.js
- Express.js
- MongoDB for database
- JWT for authentication
- bcrypt for password hashing

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Installation

1. Clone the repository:
```
git clone https://github.com/yourusername/interactive-periodic-table.git
cd interactive-periodic-table
```

2. Install server dependencies:
```
cd server
npm install
```

3. Install client dependencies:
```
cd ../client
npm install
```

4. Create a `.env` file in the server directory with the following variables:
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

5. Seed the database with element data:
```
cd ../server
npm run data:import
```

### Running the Application

1. Start the server:
```
cd server
npm run dev
```

2. Start the client:
```
cd client
npm start
```

3. Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
Periodic_tbl/
├── client/                 # Frontend React application
│   ├── public/             # Static files
│   └── src/                # React source code
│       ├── components/     # Reusable components
│       ├── pages/          # Page components
│       ├── hooks/          # Custom React hooks
│       ├── context/        # Context providers
│       ├── animations/     # Animation configurations
│       ├── api/            # API service functions
│       ├── utils/          # Utility functions
│       ├── i18n/           # Internationalization files
│       ├── assets/         # Images, fonts, etc.
│       └── styles/         # Global styles
├── server/                 # Backend Node.js/Express application
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── utils/              # Utility functions
│   └── data/               # Seed data (JSON)
└── README.md               # Project documentation
```

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Periodic table data sourced from [Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON)
- Icons from [Heroicons](https://heroicons.com/)
