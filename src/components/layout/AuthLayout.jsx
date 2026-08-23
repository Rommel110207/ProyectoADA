import React from 'react';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-ada-bg font-sans flex flex-col items-center justify-center p-6 md:p-8">
      {/* Puedes agregar solo el logo de ADA centrado arriba si quieres */}
      <main className="w-full max-w-6xl mx-auto flex justify-center">
        {children}
      </main>
    </div>
  );
}