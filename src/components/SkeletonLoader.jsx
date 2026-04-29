import React from 'react';
import './SkeletonLoader.css';

export const SkeletonLoader = ({ type = 'card', count = 1, style }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`skeleton-loader skeleton-${type}`} style={style}></div>
      ))}
    </>
  );
};
