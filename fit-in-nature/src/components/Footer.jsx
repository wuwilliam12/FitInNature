import React from 'react';
import './Footer.scss';

function Footer() {
  return (
    <footer className="footer text-center py-3 mt-2">
      <div className="footer__container d-flex align-items-center mx-4">
        <p className="footer__brand p-2 mb-0">FitInNature</p>
        <p className="footer__copyright p-2 ms-auto mb-0">&copy; Copyright 2025</p>
      </div>
    </footer>
  );
}

export default Footer;
