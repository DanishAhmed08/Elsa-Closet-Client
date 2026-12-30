import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import '../components/Home.css';
import './NotFound404.css';

export default function NotFound404({ showChrome = true }) {
  const coreContent = (
    <main
      className={`nf404-simple-page ${showChrome ? 'nf404-compact-main' : 'nf404-standalone'}`}
      aria-label="404 Page Not Found"
    >
      <div className="nf404-simple-content">
        <h1 className="nf404-simple-code">404</h1>
        <p className="nf404-simple-heading">
          SORRY! PAGE YOU ARE LOOKING CAN&apos;T BE FOUND.
        </p>
        <p className="nf404-simple-sub">
          Go back to the{' '}
          <Link to="/" className="nf404-simple-link">
            homepage
          </Link>
        </p>
      </div>
    </main>
  );

  if (!showChrome) {
    return coreContent;
  }

  return (
    <div className="nf404-with-chrome">
      <Navbar isScrolled={true} />
      {coreContent}
      <Footer />
    </div>
  );
}
