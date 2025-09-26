# API Keys Setup Guide

This project requires API keys for full functionality. Follow these steps to set up your API keys securely.

## 🔐 Required API Keys

### 1. OpenAI API Key
- **Purpose**: AI chatbot and trip planner functionality
- **Get it from**: [OpenAI Platform](https://platform.openai.com/api-keys)
- **Cost**: Pay-per-use (very affordable for small projects)

### 2. Mappls API Key
- **Purpose**: Interactive maps and navigation
- **Get it from**: [Mappls Developer Console](https://developer.mappls.com/)
- **Cost**: Free tier available

## 🚀 Quick Setup

### Step 1: Copy Example Files
```bash
# Copy the example files to create your config files
cp src/config/openai.example.ts src/config/openai.ts
cp src/config/mappls.example.ts src/config/mappls.ts
cp src/config/secure-mappls.example.ts src/config/secure-mappls.ts
```

### Step 2: Add Your API Keys

#### OpenAI Setup:
1. Edit `src/config/openai.ts`
2. Replace `YOUR_OPENAI_API_KEY_HERE` with your actual API key
3. Your API key should start with `sk-`

#### Mappls Setup:
1. Edit `src/config/mappls.ts` or `src/config/secure-mappls.ts`
2. Replace `YOUR_MAPPLS_API_KEY_HERE` with your actual API key
3. Replace `YOUR_MAPPLS_AUTH_TOKEN_HERE` with your auth token (if using auth flow)

### Step 3: Verify Setup
```bash
# Test the configuration
npm run dev
```

## 🔒 Security Notes

- **Never commit your actual API keys to Git**
- The `.gitignore` file is configured to exclude these files
- Only the `.example.ts` files are tracked in Git
- Your actual config files with real API keys will be ignored

## 🛠️ Development vs Production

### Development:
- Use the config files in `src/config/`
- API keys are loaded at build time

### Production (Vercel):
- Set environment variables in Vercel dashboard
- Update config files to use `process.env` variables
- Example: `apiKey: process.env.OPENAI_API_KEY || "your-fallback-key"`

## 🆘 Troubleshooting

### Common Issues:
1. **"API credentials not configured"** - Make sure you copied the example files and added your keys
2. **"Invalid API key"** - Check that your API key is correct and active
3. **CORS errors** - Make sure your API keys allow requests from your domain

### Getting Help:
- Check the console for detailed error messages
- Verify your API keys are active and have sufficient credits
- Ensure you're using the correct API endpoints

## 📝 Environment Variables (Optional)

For production deployment, you can also use environment variables:

```bash
# In your .env file (not tracked by Git)
OPENAI_API_KEY=your_openai_key_here
MAPPLS_API_KEY=your_mappls_key_here
MAPPLS_AUTH_TOKEN=your_mappls_token_here
```

Then update your config files to use:
```typescript
apiKey: process.env.OPENAI_API_KEY || "YOUR_OPENAI_API_KEY_HERE"
```
