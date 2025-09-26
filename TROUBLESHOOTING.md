# Monastery 360 - Troubleshooting Guide

## Quick Start

1. **Run the development environment:**
   - Double-click `start-dev.bat` (Windows)
   - Or manually run the commands below

2. **Manual startup:**
   ```bash
   # Install dependencies (if not already done)
   npm install
   cd backend && npm install && cd ..
   
   # Start backend server
   cd backend && npm start
   
   # In another terminal, start frontend
   npm run dev
   ```

## Access URLs

- **Frontend:** https://localhost:8080
- **Backend API:** http://localhost:5000
- **Backend Health Check:** http://localhost:5000/health

## Common Issues & Solutions

### 1. "Can't reach this page" Error

**Problem:** Browser shows "This site can't be reached"

**Solutions:**
- Make sure both servers are running (check the terminal windows)
- For frontend: Use `https://localhost:8080` (not http)
- Accept the security warning for the self-signed certificate
- Try refreshing the page

### 2. PowerShell Execution Policy Error

**Problem:** `npm` commands fail with execution policy error

**Solution:** Use the provided `start-dev.bat` file or run:
```cmd
cmd /c "npm install"
cmd /c "npm run dev"
```

### 3. PostCSS Configuration Error

**Problem:** `Failed to load PostCSS config: Cannot find module 'postcss-scss'`

**Solution:** This has been fixed by removing the unnecessary parser from `postcss.config.js`

### 4. Missing Configuration Files Error

**Problem:** `Failed to resolve import "@/config/openai"` or `Failed to resolve import "@/config/secure-mappls"`

**Solution:** The missing configuration files have been created:
- `src/config/openai.ts` - Contains OpenAI API configuration
- `src/config/secure-mappls.ts` - Contains Mappls Maps API configuration

These files are now properly configured with environment variable support.

### 5. Database Connection Issues

**Problem:** Backend fails to start due to database connection

**Solution:** The backend is configured to start without a database in development mode. For full functionality, you'll need to:
- Install PostgreSQL
- Create a database named `monastery360`
- Update the database credentials in `backend/.env`

### 6. Port Already in Use

**Problem:** Port 5000 or 8080 is already in use

**Solutions:**
- Kill existing processes: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
- Or change ports in the configuration files

### 7. CORS Issues

**Problem:** Frontend can't connect to backend API

**Solution:** The CORS configuration has been updated to allow `https://localhost:8080`

### 8. Mappls Map Not Loading

**Problem:** Map section shows "Map Key Missing" or map doesn't load

**Solution:** The Mappls API key has been configured:
- API Key: `tipncloeapqnzllkrorsuyebcgtzgrkxzgra`
- The map should now load automatically when you visit the map section
- If you still see issues, check the browser console for any error messages

## Development Notes

- The frontend uses HTTPS with self-signed certificates (mkcert)
- The backend runs on HTTP (port 5000)
- Both servers need to be running for full functionality
- The application will work without a database for basic frontend functionality

## Getting Help

If you continue to have issues:
1. Check that both servers are running
2. Verify the URLs are correct
3. Check the browser console for any JavaScript errors
4. Check the terminal output for server errors
