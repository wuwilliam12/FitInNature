import React from 'react';
import '../Universal.css';
import './Footer.css';

function Footer() {
  return (
    <>
      {/* Footer */}
      <footer className="text-center py-3 mt-2">
        <div className="d-flex align-items-center mx-4">
          <p className="p-2 mb-0">FitInNature</p>
          <p className="p-2 ms-auto mb-0">&copy; Copyright 2025</p>
        </div>
      </footer>
    </>
  );
}

export default Footer;
