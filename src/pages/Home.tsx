import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, BarChart3, ListOrdered, Target, GitBranch, Grid3x3, ArrowRight } from 'lucide-react';

const algorithms = [
  {
    path: '/simple-regression',
    name: 'Regresi Linear Sederhana',
    icon: TrendingUp,
    description: 'Analisis hubungan antara dua variabel kontinu dengan model linear',
    color: 'from-blue-500 to-blue-600',
  },
  {
    path: '/multiple-regression',
    name: 'Regresi Linear Berganda',
    icon: BarChart3,
    description: 'Modelkan hubungan antara beberapa variabel independen dan satu variabel dependen',
    color: 'from-indigo-500 to-indigo-600',
  },
  {
    path: '/topsis',
    name: 'TOPSIS',
    icon: ListOrdered,
    description: 'Pengambilan keputusan multikriteria dengan mengukur kedekatan ke solusi ideal',
    color: 'from-purple-500 to-purple-600',
  },
  {
    path: '/ahp',
    name: 'AHP',
    icon: Target,
    description: 'Proses Hirarki Analitik untuk keputusan kompleks dengan perbandingan berpasangan',
    color: 'from-pink-500 to-pink-600',
  },
  {
    path: '/knn',
    name: 'K-Nearest Neighbors',
    icon: GitBranch,
    description: 'Klasifikasi titik data berdasarkan kedekatan dengan contoh berlabel',
    color: 'from-red-500 to-red-600',
  },
  {
    path: '/kmeans',
    name: 'K-Means Clustering',
    icon: Grid3x3,
    description: 'Kelompokkan titik data serupa ke dalam cluster menggunakan partisi berbasis centroid',
    color: 'from-orange-500 to-orange-600',
  },
];

const Home: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Platform Analisis Statistik
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Kumpulan lengkap algoritma statistik dan machine learning dengan perhitungan langkah demi langkah,
          visualisasi data, dan analisis mendetail.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {algorithms.map((algo) => {
          const Icon = algo.icon;
          return (
            <Link
              key={algo.path}
              to={algo.path}
              className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className={`h-2 bg-gradient-to-r ${algo.color}`}></div>
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`p-3 rounded-lg bg-gradient-to-r ${algo.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">{algo.name}</h3>
                </div>
                <p className="text-gray-600 mb-4">{algo.description}</p>
                <div className="flex items-center text-indigo-600 font-medium group-hover:translate-x-2 transition-transform">
                  <span>Mulai</span>
                  <ArrowRight className="h-4 w-4 ml-2" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Fitur Utama</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
              <BarChart3 className="h-8 w-8 text-indigo-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Berbagai Sumber Data</h3>
            <p className="text-sm text-gray-600">
              Impor dari CSV, Excel, input data manual, atau buat dataset simulasi.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
              <ListOrdered className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Perhitungan Bertahap</h3>
            <p className="text-sm text-gray-600">
              Lihat perhitungan manual yang terperinci untuk pemahaman lengkap setiap algoritma.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
              <Target className="h-8 w-8 text-pink-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Analisis Komprehensif</h3>
            <p className="text-sm text-gray-600">
              Dapatkan hasil terperinci dengan visualisasi dan interpretasi yang jelas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
