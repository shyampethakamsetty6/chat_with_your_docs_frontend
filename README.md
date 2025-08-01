# Chat with Your Docs - Frontend

React frontend for the Chat with Your Docs application. This frontend can be deployed separately from the backend API.

## Features

- **Modern React 18** with Vite for fast development
- **Tailwind CSS** for beautiful, responsive styling
- **File Upload** with drag-and-drop support
- **Real-time Chat** interface with AI responses
- **Document Management** with selection and deletion
- **Responsive Design** that works on all devices

## Quick Start

### Prerequisites
- Node.js 16+
- Backend API running (see [backend README](../backend/README.md))

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure API URL**
   ```bash
   cp .env.example .env
   # Edit .env and set VITE_API_BASE_URL to your backend URL
   ```

3. **Start development server**
   ```bash
   ./start.sh
   ```

The frontend will be available at:
- **Development**: http://localhost:5173
- **Production**: Depends on your hosting platform

## Configuration

Environment variables in `.env`:

```env
# API Base URL - change this to your backend URL
# For local development: http://localhost:8000/api
# For production: https://your-backend-domain.com/api
VITE_API_BASE_URL=http://localhost:8000/api
```

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Production Deployment

### Static Site Hosting

This frontend can be deployed to any static site hosting service:

#### Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

#### Netlify
```bash
# Build the project
npm run build

# Deploy the dist folder to Netlify
```

#### GitHub Pages
```bash
# Add to package.json
"homepage": "https://yourusername.github.io/your-repo-name"

# Build and deploy
npm run build
npx gh-pages -d dist
```

#### AWS S3 + CloudFront
```bash
# Build the project
npm run build

# Upload dist folder to S3 bucket
aws s3 sync dist/ s3://your-bucket-name

# Configure CloudFront for CDN
```

### Docker Deployment
```bash
# Build image
docker build -t chatwithdocs-frontend .

# Run container
docker run -p 80:80 chatwithdocs-frontend
```

## API Integration

The frontend communicates with the backend API through the following endpoints:

- `POST /api/upload` - Upload documents
- `GET /api/upload/documents/{user_id}` - Get user documents
- `DELETE /api/upload/documents/{user_id}` - Delete user documents
- `POST /api/query` - Query documents with AI

Make sure your backend API is running and accessible from your frontend deployment.

## Environment Setup

### Development
```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### Production
```env
VITE_API_BASE_URL=https://your-backend-domain.com/api
```

## Build Configuration

The project uses Vite for building. Key configuration in `vite.config.js`:

```javascript
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['lucide-react', 'react-dropzone']
        }
      }
    }
  }
})
```

## File Structure

```
frontend/
├── src/
│   ├── App.jsx          # Main application component
│   ├── App.css          # Application styles
│   ├── config.js        # Configuration settings
│   ├── index.css        # Global styles
│   └── main.jsx         # Application entry point
├── public/              # Static assets
├── .env.example         # Environment template
├── package.json         # Dependencies and scripts
├── vite.config.js       # Vite configuration
└── README.md           # This file
```

## Troubleshooting

### CORS Issues
If you encounter CORS errors, ensure your backend is configured to accept requests from your frontend domain.

### API Connection Issues
- Verify `VITE_API_BASE_URL` is correct in your `.env` file
- Check that your backend API is running and accessible
- Test the API endpoints directly (e.g., `curl http://your-api-url/health`)

### Build Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version: `node --version` (should be 16+)
- Clear build cache: `npm run build -- --force`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
