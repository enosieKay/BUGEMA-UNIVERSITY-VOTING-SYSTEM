import React from "react";

const BrandLogo = ({ size = 56 }) => {
  const src = "http://localhost:5000/uploads/bugemalogo.jpg";
  return (
    <a href="/" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
      <img src={src} alt="Bugema" style={{ width: size, height: size, objectFit: 'contain', marginRight: 8 }} />
    </a>
  );
};

export default BrandLogo;
