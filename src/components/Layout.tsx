import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, BarChart3, TrendingUp, ListOrdered, Target, GitBranch, Grid3x3 } from 'lucide-react';

const algorithms = [
  { path: '/simple-regression', name: 'Regresi Linear Sederhana', icon: TrendingUp },
  { path: '/multiple-regression', name: 'Regresi Linear Berganda', icon: BarChart3 },
  { path: '/topsis', name: 'TOPSIS', icon: ListOrdered },
  { path: '/ahp', name: 'AHP', icon: Target },
  { path: '/knn', name: 'K-Nearest Neighbors', icon: GitBranch },
  { path: '/kmeans', name: 'K-Means Clustering', icon: Grid3x3 },
];

const Layout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <BarChart3 className="h-8 w-8 text-indigo-600" />
                <span className="text-xl font-bold text-gray-900">AnalisisStat</span>
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-4">
              {algorithms.map((algo) => {
                const Icon = algo.icon;
                return (
                  <Link
                    key={algo.path}
                    to={algo.path}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      location.pathname === algo.path
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden lg:inline">{algo.name}</span>
                  </Link>
                );
              })}
            </div>

            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-gray-700 hover:text-indigo-600"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {algorithms.map((algo) => {
                const Icon = algo.icon;
                return (
                  <Link
                    key={algo.path}
                    to={algo.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium ${
                      location.pathname === algo.path
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{algo.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 text-sm">
            © 2025 AnalisisStat - Platform Analisis Statistik
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
