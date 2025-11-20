import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import SimpleLinearRegression from './pages/SimpleLinearRegression';
import MultipleLinearRegression from './pages/MultipleLinearRegression';
import TOPSIS from './pages/TOPSIS';
import AHP from './pages/AHP';
import KNN from './pages/KNN';
import KMeans from './pages/KMeans';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="simple-regression" element={<SimpleLinearRegression />} />
          <Route path="multiple-regression" element={<MultipleLinearRegression />} />
          <Route path="topsis" element={<TOPSIS />} />
          <Route path="ahp" element={<AHP />} />
          <Route path="knn" element={<KNN />} />
          <Route path="kmeans" element={<KMeans />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
