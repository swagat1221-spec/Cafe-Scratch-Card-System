import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { CustomerForm } from './components/CustomerForm';
import { AdminPortal } from './components/AdminPortal';
import { Coffee } from 'lucide-react';
import React from 'react';

function Header() {
  return (
    <header className="flex flex-col gap-4 mb-6 px-2">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center text-white font-bold text-2xl transition-transform group-hover:scale-110">B</div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 italic">
            Brew & Scratch <span className="font-normal text-stone-500 not-italic">Cafe Experience</span>
          </h1>
        </Link>
        <div className="flex items-center gap-4">
          <div className="hidden md:block text-[10px] text-stone-400 bg-stone-200 px-3 py-1 rounded-full uppercase font-bold tracking-widest">
            SQL Powered
          </div>
          <Link to="/admin" className="px-4 py-2 bg-stone-900 text-white text-sm font-medium rounded-lg shadow-sm hover:bg-stone-800 transition-colors">
            Staff Login
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <Router>
      <div className="max-w-[1200px] mx-auto min-h-screen flex flex-col p-6">
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<CustomerForm />} />
            <Route path="/admin" element={<AdminPortal />} />
          </Routes>
        </main>
        <footer className="mt-8 flex flex-col md:flex-row justify-between items-center text-[10px] text-stone-400 font-bold uppercase tracking-wider gap-2">
          <p>© {new Date().getFullYear()} Brew & Scratch System • Designed by AI Studio</p>
          <p>Duplicate entries are merged based on verified mobile ID.</p>
        </footer>
      </div>
    </Router>
  );
}
