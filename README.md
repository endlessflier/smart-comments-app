# Smart Comments App

> An AI-powered comment moderation system built with Django, React, and TypeScript

[![CI/CD Pipeline](https://github.com/endlessflier/smart-comments/actions/workflows/ci.yml/badge.svg)](https://github.com/endlessflier/smart-comments/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Quick Start](#quick-start)
- [Architecture & Design](#architecture--design)
- [AI Classification Strategy](#ai-classification-strategy)
- [Testing](#testing)
- [Deployment](#deployment)
- [Scaling & Production](#scaling--production)
- [Monitoring](#monitoring)
- [Future Improvements](#future-improvements)

## 🎯 Overview

Smart Comments is a production-ready blog platform with intelligent comment moderation. It automatically classifies comments as "safe" or "needs_review" using AI, helping maintain healthy discussions while reducing moderator workload.

**Key Highlights:**
- 🚀 Production-ready with Docker support
- 🤖 Dual classification modes (rule-based + ML)
- ✅ 73 passing tests (backend + frontend)
- 🔄 CI/CD pipeline with GitHub Actions
- 📊 Moderator dashboard with filtering
- 🎨 Modern, responsive UI

## ✨ Features

### Core Functionality
- ✅ Blog post management and viewing
- ✅ User commenting system
- ✅ **Automatic comment classification** on submission
- ✅ Visual flagging of inappropriate content
- ✅ Moderator dashboard with filtering (All/Flagged/Safe)
- ✅ Real-time classification feedback

### Technical Features
- ✅ RESTful API with Django REST Framework
- ✅ Type-safe React frontend with TypeScript
- ✅ Comprehensive test coverage (unit + integration)
- ✅ Docker containerization
- ✅ CI/CD with automated testing and security scanning
- ✅ Extensible classification system

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Docker (optional, for containerized setup)

### Option 1: Local Development (Recommended for Development)

**1. Backend Setup**
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Run migrations and seed data
python manage.py migrate
python manage.py seed_data

# Start backend server
python manage.py runserver
```
Backend runs at: `http://localhost:8000`

**2. Frontend Setup** (new terminal)
```bash
cd frontend

# Install dependencies
npm install --legacy-peer-deps

# Start frontend server
npm start
```
Frontend runs at: `http://localhost:3000`

### Option 2: Docker Compose (Recommended for Testing)

```bash
# Build and start all services
docker-compose up --build

# Run in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Access the application:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000/api
- **Admin Panel:** http://localhost:8000/admin

### Option 3: Quick Start Scripts (Windows)

```cmd
# Start backend
run_backend.bat

# Start frontend (new terminal)
run_frontend.bat

# Run all tests
run_tests.bat
```

## 🏗️ Architecture & Design

### System Overview

```
┌─────────────┐         ┌─────────────┐         ┌──────────────┐
│   React     │  HTTP   │   Django    │         │  Classifier  │
│  Frontend   │────────▶│   Backend   │────────▶│   Service    │
│ (TypeScript)│◀────────│  (REST API) │◀────────│ (Rule/ML)    │
└─────────────┘  JSON   └─────────────┘         └──────────────┘
                              │
                              ▼
                        ┌─────────────┐
                        │   SQLite/   │
                        │  PostgreSQL │
                        └─────────────┘
```

### Design Principles

1. **Separation of Concerns**
   - Backend: Business logic, data persistence, API
   - Frontend: User interface, user experience
   - Classifier: Independent, pluggable service

2. **API-First Design**
   - RESTful API as contract between frontend/backend
   - Versioning strategy for backward compatibility
   - JSON for data exchange

3. **Modularity & Extensibility**
   - Pluggable classification strategies
   - Reusable React components
   - Django app structure for scalability

### Component Architecture

**Backend (Django)**
- **Models:** `Post` and `Comment` with relationships
- **ViewSets:** RESTful endpoints with custom actions
- **Serializers:** Data transformation and validation
- **Classifier:** Strategy pattern for multiple implementations

**Frontend (React + TypeScript)**
- **Component-based:** Modular, reusable UI components
- **Routing:** React Router for SPA navigation
- **API Service:** Centralized Axios service with type safety
- **Styling:** Custom CSS with modern, accessible design

**Classification Service**
- **Strategy Pattern:** Easily swap between implementations
- **Rule-Based:** Fast pattern matching (default)
- **ML-Based:** Transformer models (optional)
- **Extensible:** Easy to add custom classifiers

### API Endpoints

```http
# Posts
GET    /api/posts/                    # List all posts
GET    /api/posts/{id}/               # Get post with comments
POST   /api/posts/{id}/add_comment/  # Add comment (auto-classifies)

# Comments
GET    /api/comments/                 # List all comments
GET    /api/comments/?flagged=true    # Filter flagged comments
GET    /api/comments/?post={id}       # Filter by post
```

### Tech Stack

**Backend**
- Django 5.0 - Web framework
- Django REST Framework - API development
- Transformers - ML support (optional)
- Gunicorn - Production server

**Frontend**
- React 18 - UI library
- TypeScript - Type safety
- React Router - Navigation
- Axios - HTTP client

**DevOps**
- Docker & Docker Compose - Containerization
- GitHub Actions - CI/CD
- Nginx - Reverse proxy

## 🤖 AI Classification Strategy

### Classification Modes

#### 1. Rule-Based Classification (Default) ⚡

Fast, deterministic classification using pattern matching. **No ML dependencies required.**

**Detection Methods:**
- **Profanity Detection:** Keyword matching with word boundaries
- **Spam Patterns:** URLs, repeated characters, all caps
- **Length Checks:** Very short (< 5 chars) or very long (> 2000 chars)
- **Character Analysis:** Excessive special characters

**Benefits:**
- ⚡ Fast (<1ms response time)
- 🎯 Predictable and explainable
- 💾 Low resource usage
- 🔧 Easy to customize

**Configuration:**
```python
# Default mode - no configuration needed
CLASSIFICATION_MODE = 'rule_based'  # settings.py
```

#### 2. ML-Based Classification (Optional) 🧠

Uses Hugging Face transformers for sentiment analysis.

**Features:**
- Sentiment analysis using DistilBERT
- Detects nuanced negative content
- Automatic fallback to rule-based on errors

**Trade-offs:**
- ✅ More accurate for edge cases
- ❌ Requires PyTorch + Transformers (~500MB)
- ❌ Slower response (~100-200ms)

**Configuration:**
```bash
# Install ML dependencies
pip install torch transformers

# Set in backend/.env
CLASSIFICATION_MODE=ml_based
```

### How It Works

**Comment Submission Flow:**
```
1. User submits comment
   ↓
2. POST /api/posts/{id}/add_comment/
   ↓
3. Django serializer validates data
   ↓
4. Classifier.classify(text)
   ↓
   ├→ Rule-based: Pattern matching
   ├→ ML-based: Transformer model
   └→ Result: "safe" or "needs_review"
   ↓
5. Comment.save(flagged=True/False)
   ↓
6. JSON response with flagged status
   ↓
7. Frontend displays with visual indicator
```

### Extending the Classifier

Easy to add custom classification logic:

```python
# backend/comments/classifier.py

class CustomClassifier(CommentClassifier):
    def classify(self, text: str) -> ClassificationResult:
        # Your custom logic
        if your_condition(text):
            return "needs_review"
        return "safe"
```

## 🧪 Testing

### Test Coverage

- **Backend:** 15 tests (models, API, classifier)
- **Frontend:** 58 tests (components, services, integration)
- **Total:** 73 passing tests

### Running Tests

**Backend Tests**
```bash
cd backend
venv\Scripts\activate
python manage.py test

# Run specific test
python manage.py test comments.tests.CommentClassifierTest

# With coverage
pip install coverage
coverage run --source='.' manage.py test
coverage report
```

**Frontend Tests**
```bash
cd frontend
npm test

# With coverage
npm test -- --coverage

# Run specific test
npm test -- CommentForm.test.tsx
```

**All Tests (Windows)**
```cmd
run_tests.bat
```

### Test Strategy

**Backend:**
- Model validation and relationships
- API endpoint functionality
- Classification accuracy
- Error handling
- Database operations

**Frontend:**
- Component rendering
- User interactions
- API integration
- Form validation
- Error states

## 🚢 Deployment

### Environment Variables

**Backend (.env)**
```env
SECRET_KEY=your-production-secret-key-here
DEBUG=False
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com
CLASSIFICATION_MODE=rule_based
DATABASE_URL=postgresql://user:pass@host:5432/db  # Optional
```

**Frontend (.env)**
```env
REACT_APP_API_URL=https://api.yourdomain.com/api
```

### Deployment Options

#### 1. Heroku (Easiest)

```bash
heroku create smart-comments-app
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set SECRET_KEY=your-secret-key
git push heroku main
```

#### 2. Google Cloud Platform

**Cloud Run (Recommended)**
```bash
# Backend
gcloud builds submit --tag gcr.io/PROJECT_ID/smart-comments-backend ./backend
gcloud run deploy smart-comments-backend \
  --image gcr.io/PROJECT_ID/smart-comments-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated

# Frontend
gcloud builds submit --tag gcr.io/PROJECT_ID/smart-comments-frontend ./frontend
gcloud run deploy smart-comments-frontend \
  --image gcr.io/PROJECT_ID/smart-comments-frontend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

#### 3. AWS

- **ECS:** Deploy Docker containers to Elastic Container Service
- **Elastic Beanstalk:** Docker Compose deployment
- **RDS:** PostgreSQL database
- **CloudFront:** CDN for frontend assets

#### 4. DigitalOcean

- **App Platform:** Simple Docker deployment
- **Managed PostgreSQL:** Database hosting
- **Spaces:** CDN for static assets

## 📈 Scaling & Production

### Performance Optimization

**Backend:**
1. **Database Optimization**
   - Add indexes on frequently queried fields (`post_id`, `flagged`)
   - Use connection pooling (pgBouncer)
   - Implement database query optimization
   - Add read replicas for heavy read loads

2. **Caching Strategy**
   - Redis for session storage
   - Cache frequently accessed posts (TTL: 5 minutes)
   - Cache classification results
   - HTTP caching headers (ETag, Last-Modified)

3. **Classification Scaling**
   - Use Celery for async ML classification
   - Implement rate limiting (100 requests/minute per user)
   - Cache classification results by text hash
   - Batch process for bulk operations

**Frontend:**
1. **Code Optimization**
   - Route-based code splitting
   - Lazy loading for heavy components
   - Tree shaking for unused code
   - Minification and compression

2. **Asset Delivery**
   - CDN for static assets (CloudFront, Cloudflare)
   - Image optimization and lazy loading
   - Gzip/Brotli compression
   - Service worker for offline support

### High Availability Architecture

```
┌────────────┐
│    CDN     │  (CloudFront/Cloudflare)
└─────┬──────┘
      │
┌─────▼──────┐
│    Load    │  (ALB/Nginx)
│  Balancer  │
└─────┬──────┘
      │
      ├──────┬──────┬──────┐
      ▼      ▼      ▼      ▼
    App1   App2   App3   AppN  (Auto-scaling)
      │      │      │      │
      └──────┴──────┴──────┘
             │
      ┌──────▼──────┐
      │  Primary DB │  (PostgreSQL)
      └──────┬──────┘
             │
      ┌──────▼──────┐
      │  Read       │  (Replicas)
      │  Replicas   │
      └─────────────┘
```

### Database Migration

**From SQLite to PostgreSQL:**
```python
# settings.py
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME'),
        'USER': os.getenv('DB_USER'),
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': os.getenv('DB_PORT', '5432'),
    }
}
```

## 📊 Monitoring

### Key Metrics to Track

**Backend:**
- Request rate and latency (p50, p95, p99)
- Error rate (4xx, 5xx)
- Database query performance
- Classification service response time
- Memory and CPU usage

**Frontend:**
- Page load time (< 2 seconds)
- Time to interactive (< 3 seconds)
- API call latency
- Error rates
- Core Web Vitals (LCP, FID, CLS)

### Recommended Tools

**Application Monitoring:**
- Sentry - Error tracking
- New Relic - Full-stack observability
- DataDog - Infrastructure monitoring

**Logging:**
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Google Cloud Logging
- CloudWatch (AWS)

**Metrics:**
- Prometheus + Grafana
- Google Cloud Monitoring
- CloudWatch Metrics

### Health Check Endpoint

```python
# backend/comments/views.py
@api_view(['GET'])
def health_check(request):
    return Response({
        'status': 'healthy',
        'database': 'connected',
        'classifier': 'ready'
    })
```

## 🔮 Future Improvements

### High Priority (1-2 weeks)
- [ ] **User Authentication:** JWT-based auth with user accounts
- [ ] **Admin Actions:** Approve/reject flagged comments
- [ ] **Email Notifications:** Alert moderators of flagged content
- [ ] **Comment Editing/Deletion:** Allow users to manage their comments
- [ ] **Rate Limiting:** Prevent spam and abuse
- [ ] **Rich Text Editor:** Enhanced post creation

### Medium Priority (1-2 months)
- [ ] **Internationalization (i18n):** Multi-language support
- [ ] **Comment Threading:** Nested replies and discussions
- [ ] **User Reputation:** Karma system based on content quality
- [ ] **Advanced Search:** Full-text search with filters
- [ ] **WebSocket Integration:** Real-time comment updates
- [ ] **Bulk Moderation:** Process multiple comments at once

### Long-term (3-6 months)
- [ ] **GraphQL API:** Alternative to REST for flexible queries
- [ ] **Mobile App:** React Native for iOS/Android
- [ ] **Advanced Analytics:** Engagement metrics dashboard
- [ ] **A/B Testing:** Experiment framework
- [ ] **Plugin System:** Extensible architecture for third-party integrations
- [ ] **Multi-tenancy:** Support multiple blogs/organizations

### AI/ML Enhancements
- [ ] **Fine-tuned Models:** Train on domain-specific data
- [ ] **Toxicity Detection:** Integrate Perspective API
- [ ] **Automatic Translation:** Support multiple languages
- [ ] **Spam Detection:** ML-based spam classifier with embeddings
- [ ] **Context-Aware Classification:** Consider post content in classification
- [ ] **Sentiment Trends:** Track comment sentiment over time

## 📄 Project Structure

```
smart-comments/
├── backend/                # Django backend
│   ├── comments/          # Main app
│   │   ├── models.py      # Data models
│   │   ├── views.py       # API endpoints
│   │   ├── serializers.py # Data serialization
│   │   ├── classifier.py  # Classification service
│   │   └── tests.py       # Backend tests
│   ├── smart_comments/    # Project settings
│   ├── requirements.txt   # Python dependencies
│   └── Dockerfile         # Backend container
│
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── services/     # API service
│   │   └── App.tsx       # Root component
│   ├── package.json      # Node dependencies
│   └── Dockerfile        # Frontend container
│
├── docker-compose.yml    # Multi-container setup
├── .github/
│   └── workflows/
│       └── ci.yml        # CI/CD pipeline
├── run_backend.bat       # Windows: Start backend
├── run_frontend.bat      # Windows: Start frontend
├── run_tests.bat         # Windows: Run all tests
└── README.md             # This file
```

## 🤝 Contributing

Contributions welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Write tests for your changes
4. Ensure all tests pass (`run_tests.bat`)
5. Commit your changes (`git commit -m 'Add: amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

**Code Style:**
- **Python:** Follow PEP 8, use type hints, write docstrings
- **TypeScript:** Use strict mode, follow React best practices
- **Tests:** Write tests for all new features

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Author

- [GitHub: @endlessflier](https://github.com/endlessflier)

## 🙏 Acknowledgments

- Civitos for the hiring challenge opportunity
- Django and React communities
- Hugging Face for transformer models
- All contributors and testers

---

**Built with ❤️ for the Civitos hiring challenge**

