import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import PostList from './components/PostList';
import PostDetail from './components/PostDetail';
import ModeratorView from './components/ModeratorView';

const App: React.FC = () => {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="app">
        <header className="app-header">
          <div className="container">
            <h1>
              <Link to="/" className="logo">
                Smart Comments
              </Link>
            </h1>
            <nav>
              <Link to="/" className="nav-link">
                Posts
              </Link>
              <Link to="/moderator" className="nav-link moderator-link">
                Moderator View
              </Link>
            </nav>
          </div>
        </header>

        <main className="app-main">
          <div className="container">
            <Routes>
              <Route path="/" element={<PostList />} />
              <Route path="/posts/:id" element={<PostDetail />} />
              <Route path="/moderator" element={<ModeratorView />} />
            </Routes>
          </div>
        </main>

        <footer className="app-footer">
          <div className="container">
            <p>
              Smart Comments App - AI-powered comment moderation system
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
};

export default App;

