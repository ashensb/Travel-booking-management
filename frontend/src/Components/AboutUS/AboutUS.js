import React from 'react';
import './AboutUS.css';
import UnifiedNav from '../UnifiedNav/UnifiedNav';

const AboutUS = () => {
  return (
    
    <main className="about-page">
       <div><UnifiedNav /></div>
      <section className="about-hero">
       
        <div className="about-hero-inner">
          <h1>About Thaprobane</h1>
          <p className="lead">Your trusted travel companion for exploring Sri Lanka.</p>
        </div>
      </section>

      <section className="about-content">
        <div className="container">
          <h2>Who we are</h2>
          <p>
            Thaprobane is a passionate team of travel experts dedicated to curating unforgettable
            experiences across Sri Lanka. We specialise in tailor-made tours, reliable transportation,
            verified accommodations and experienced local guides.
          </p>

          <h3>Our Mission</h3>
          <p>
            To make travel in Sri Lanka accessible, safe and deeply memorable by combining local
            knowledge with excellent customer service.
          </p>

          <h3>What we offer</h3>
          <ul>
            <li>Hand-picked tour packages</li>
            <li>Verified hotels and stays</li>
            <li>Experienced local guides</li>
            <li>24/7 customer support</li>
          </ul>

          <h3>Get in touch</h3>
          <p>
            Email us at <a href="mailto:info@thaprobane.lk">info@thaprobane.lk</a> or call
            <a href="tel:+94112345678"> +94 11 234 5678</a>.
          </p>
        </div>
      </section>

      <section className="about-cta">
        <div className="container">
          <h3>Ready to explore?</h3>
          <p>Browse our tour packages and book your next adventure today.</p>
        </div>
      </section>
    </main>
  );
};

export default AboutUS;
