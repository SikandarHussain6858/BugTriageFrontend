import React, { useEffect, useState } from 'react';
import './StatCard.css';

export const StatCard = ({ title, value, icon: Icon, colorClass, prefix = '', suffix = '' }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (typeof value === 'number') {
      let start = 0;
      const duration = 1000;
      const increment = value / (duration / 16);
      
      const animate = () => {
        start += increment;
        if (start < value) {
          setDisplayValue(Math.ceil(start));
          requestAnimationFrame(animate);
        } else {
          setDisplayValue(value);
        }
      };
      animate();
    } else {
      setDisplayValue(value);
    }
  }, [value]);

  return (
    <div className={`glass-card stat-card ${colorClass} fade-in`}>
      <div className="stat-header">
        <h3 className="stat-title">{title}</h3>
        <div className={`stat-icon-wrapper ${colorClass}`}>
          <Icon size={20} />
        </div>
      </div>
      <div className="stat-value">
        {prefix}{typeof value === 'number' ? displayValue : value}{suffix}
      </div>
    </div>
  );
};
