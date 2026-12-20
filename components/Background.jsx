import React from 'react';

// Quiet dotted backdrop, fading out from the top of the page.
export default function Background({ reduced = false }) {
  return (
    <>
      <div className="absolute inset-x-0 top-0 h-[720px] -z-10 bg-dots pointer-events-none select-none"></div>
      {!reduced && (
        <div className="absolute inset-x-0 top-0 h-[520px] -z-10 pointer-events-none select-none bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(255,75,31,0.07),transparent_70%)]"></div>
      )}
    </>
  );
}
