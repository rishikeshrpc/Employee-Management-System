import React from 'react';

const Spinner = ({ size = 'md' }) => {
  const sizeClass = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }[size];
  return (
    <div className={`${sizeClass} animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600`} />
  );
};

export default Spinner;
