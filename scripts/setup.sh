#!/bin/bash

# Smart Comments Setup Script
# This script sets up the development environment for both backend and frontend

set -e

echo "🚀 Setting up Smart Comments Development Environment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}Python 3 is not installed. Please install Python 3.11+${NC}"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}Node.js is not installed. Please install Node.js 18+${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Prerequisites check passed${NC}"

# Setup Backend
echo -e "\n${YELLOW}Setting up Backend...${NC}"
cd backend

# Create virtual environment
echo "Creating Python virtual environment..."
python3 -m venv venv

# Activate virtual environment
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    source venv/Scripts/activate
else
    source venv/bin/activate
fi

# Install dependencies
echo "Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cat > .env << EOF
SECRET_KEY=dev-secret-key-change-in-production
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
CLASSIFICATION_MODE=rule_based
EOF
fi

# Run migrations
echo "Running database migrations..."
python manage.py migrate

# Seed database
echo "Seeding database with sample data..."
python manage.py seed_data

# Create superuser (optional)
echo -e "\n${YELLOW}Would you like to create a superuser? (y/n)${NC}"
read -r CREATE_SUPERUSER
if [[ "$CREATE_SUPERUSER" == "y" || "$CREATE_SUPERUSER" == "Y" ]]; then
    python manage.py createsuperuser
fi

echo -e "${GREEN}✓ Backend setup complete${NC}"

# Setup Frontend
echo -e "\n${YELLOW}Setting up Frontend...${NC}"
cd ../frontend

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file..."
    echo "REACT_APP_API_URL=http://localhost:8000/api" > .env
fi

# Install dependencies
echo "Installing Node.js dependencies..."
npm install

echo -e "${GREEN}✓ Frontend setup complete${NC}"

# Return to root directory
cd ..

echo -e "\n${GREEN}🎉 Setup complete!${NC}"
echo -e "\nTo start the application:"
echo -e "  ${YELLOW}Backend:${NC}  cd backend && source venv/bin/activate && python manage.py runserver"
echo -e "  ${YELLOW}Frontend:${NC} cd frontend && npm start"
echo -e "\n  ${YELLOW}Or use Docker:${NC} docker-compose up"
echo -e "\nAccess the application:"
echo -e "  Frontend: http://localhost:3000"
echo -e "  Backend API: http://localhost:8000/api"
echo -e "  Admin Panel: http://localhost:8000/admin"

