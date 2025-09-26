# 🏔️ Monastery 360 - Sikkim Digital Heritage Platform

A comprehensive digital platform showcasing Sikkim's rich monastic heritage through interactive maps, AI-powered assistance, and immersive cultural experiences.

## 🌟 Features

### 🗺️ Interactive Maps & Navigation
- **Mappls Integration**: Real-time maps with monastery locations
- **Route Planning**: AI-powered trip planning and navigation
- **360° Views**: Immersive monastery exploration
- **Cultural Sites**: Comprehensive database of heritage locations

### 🤖 AI-Powered Assistance
- **Smart Chatbot**: Instant answers about monasteries and culture
- **Trip Planner**: Personalized itineraries based on preferences
- **Cultural Guide**: Detailed information about traditions and history
- **Multi-language Support**: English and local languages

### 🎨 Modern UI/UX
- **Responsive Design**: Works on all devices
- **Dark/Light Mode**: Adaptive theming
- **Smooth Animations**: Cinematic user experience
- **Accessibility**: WCAG compliant design

### 📱 Additional Features
- **Digital Archives**: Historical documents and photos
- **Event Calendar**: Festival and cultural event listings
- **Weather Alerts**: Real-time weather information
- **Tourist Reviews**: Community-driven recommendations
- **Marketplace**: Local handicrafts and souvenirs

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Hrishikeshmind/monestry3601.git
   cd monestry3601
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up API keys** (See [API Setup Guide](./API_SETUP.md))
   ```bash
   # Copy example files
   cp src/config/openai.example.ts src/config/openai.ts
   cp src/config/mappls.example.ts src/config/mappls.ts
   cp src/config/secure-mappls.example.ts src/config/secure-mappls.ts
   
   # Add your API keys to the copied files
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:8080
   ```

## 🔧 Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling framework
- **Radix UI** - Accessible components
- **React Router** - Navigation
- **React Query** - Data fetching

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database (optional)
- **JWT** - Authentication

### APIs & Services
- **OpenAI GPT-4** - AI chatbot and trip planning
- **Mappls Maps** - Interactive mapping
- **Vercel** - Deployment platform

## 📁 Project Structure

```
monestry3601/
├── src/
│   ├── components/          # Reusable UI components
│   ├── pages/              # Page components
│   ├── config/             # API configurations
│   ├── services/           # API services
│   ├── hooks/              # Custom React hooks
│   └── lib/                # Utility functions
├── backend/                # Node.js backend
├── public/                 # Static assets
└── docs/                   # Documentation
```

## 🔐 API Keys Setup

This project requires API keys for full functionality:

1. **OpenAI API Key** - For AI features
2. **Mappls API Key** - For maps and navigation

See [API_SETUP.md](./API_SETUP.md) for detailed setup instructions.

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect to Vercel**
   ```bash
   npm install -g vercel
   vercel login
   vercel --prod
   ```

2. **Set environment variables** in Vercel dashboard:
   - `OPENAI_API_KEY`
   - `MAPPLS_API_KEY`

### Manual Deployment

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder** to your hosting provider

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run lint:css     # Run Stylelint
```

### Code Style

- **ESLint** - JavaScript/TypeScript linting
- **Stylelint** - CSS linting
- **Prettier** - Code formatting
- **TypeScript** - Type checking

## 📚 Documentation

- [API Setup Guide](./API_SETUP.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [AI Integration Guide](./AI_INTEGRATION_GUIDE.md)
- [Mappls Setup Guide](./MAPPLS_SETUP.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Sikkim Tourism** - For cultural information and support
- **Monastery Communities** - For sharing their heritage
- **Open Source Community** - For amazing tools and libraries

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/Hrishikeshmind/monestry3601/issues)
- **Discussions**: [GitHub Discussions](https://github.com/Hrishikeshmind/monestry3601/discussions)
- **Email**: [Your Contact Email]

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=Hrishikeshmind/monestry3601&type=Date)](https://star-history.com/#Hrishikeshmind/monestry3601&Date)

---

**Made with ❤️ for Sikkim's Cultural Heritage**