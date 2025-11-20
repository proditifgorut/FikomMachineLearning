import React, { useState } from 'react';
import DataInput from '../components/DataInput';
import ReactECharts from 'echarts-for-react';
import { Calculator } from 'lucide-react';

interface RegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
  predictions: number[];
  steps: string[];
}

const SimpleLinearRegression: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [result, setResult] = useState<RegressionResult | null>(null);

  const calculateRegression = (inputData: any[]) => {
    const x = inputData.map((d) => d.X);
    const y = inputData.map((d) => d.Y);
    const n = x.length;

    const steps: string[] = [];
    steps.push(`Ukuran Sampel (n) = ${n}`);

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

    steps.push(`∑X = ${sumX.toFixed(4)}`);
    steps.push(`∑Y = ${sumY.toFixed(4)}`);
    steps.push(`∑XY = ${sumXY.toFixed(4)}`);
    steps.push(`∑X² = ${sumX2.toFixed(4)}`);
    steps.push(`∑Y² = ${sumY2.toFixed(4)}`);

    const meanX = sumX / n;
    const meanY = sumY / n;
    steps.push(`Rata-rata X (x̄) = ${meanX.toFixed(4)}`);
    steps.push(`Rata-rata Y (ȳ) = ${meanY.toFixed(4)}`);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    steps.push(`Kemiringan (b₁) = (n∑XY - ∑X∑Y) / (n∑X² - (∑X)²)`);
    steps.push(`b₁ = (${n} × ${sumXY.toFixed(4)} - ${sumX.toFixed(4)} × ${sumY.toFixed(4)}) / (${n} × ${sumX2.toFixed(4)} - ${sumX.toFixed(4)}²)`);
    steps.push(`b₁ = ${slope.toFixed(4)}`);

    const intercept = meanY - slope * meanX;
    steps.push(`Intersep (b₀) = ȳ - b₁x̄`);
    steps.push(`b₀ = ${meanY.toFixed(4)} - ${slope.toFixed(4)} × ${meanX.toFixed(4)}`);
    steps.push(`b₀ = ${intercept.toFixed(4)}`);

    steps.push(`Persamaan Regresi: Y = ${intercept.toFixed(4)} + ${slope.toFixed(4)}X`);

    const predictions = x.map((xi) => intercept + slope * xi);
    const ssTotal = y.reduce((sum, yi) => sum + Math.pow(yi - meanY, 2), 0);
    const ssResidual = y.reduce((sum, yi, i) => sum + Math.pow(yi - predictions[i], 2), 0);
    const rSquared = 1 - ssResidual / ssTotal;

    steps.push(`Perhitungan R²:`);
    steps.push(`SS_total = ∑(y - ȳ)² = ${ssTotal.toFixed(4)}`);
    steps.push(`SS_residual = ∑(y - ŷ)² = ${ssResidual.toFixed(4)}`);
    steps.push(`R² = 1 - (SS_residual / SS_total) = ${rSquared.toFixed(4)}`);

    setResult({ slope, intercept, rSquared, predictions, steps });
  };

  const handleDataLoad = (loadedData: any[]) => {
    setData(loadedData);
    setResult(null);
    if (loadedData.length > 1) {
      calculateRegression(loadedData);
    }
  };

  const getChartOption = () => {
    if (!data.length || !result) return {};

    return {
      title: {
        text: 'Regresi Linear Sederhana',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
      },
      legend: {
        data: ['Data Aktual', 'Garis Regresi'],
        top: 30,
      },
      xAxis: {
        type: 'value',
        name: 'X',
      },
      yAxis: {
        type: 'value',
        name: 'Y',
      },
      series: [
        {
          name: 'Data Aktual',
          type: 'scatter',
          data: data.map((d) => [d.X, d.Y]),
          symbolSize: 8,
          itemStyle: { color: '#3b82f6' },
        },
        {
          name: 'Garis Regresi',
          type: 'line',
          data: data.sort((a,b) => a.X - b.X).map((d) => [d.X, result.intercept + result.slope * d.X]),
          smooth: true,
          itemStyle: { color: '#ef4444' },
        },
      ],
    };
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Regresi Linear Sederhana</h2>
        <div className="prose max-w-none text-gray-600">
          <p>
            Regresi Linear Sederhana adalah metode statistik untuk memodelkan hubungan antara satu variabel independen (X) dan satu variabel dependen (Y) dengan mencocokkan sebuah garis lurus ke data.
          </p>
          <p><strong>Kegunaan:</strong></p>
          <ul>
            <li>Memprediksi nilai Y berdasarkan nilai X (misalnya, memprediksi penjualan berdasarkan biaya iklan).</li>
            <li>Memahami kekuatan dan arah hubungan antara dua variabel.</li>
          </ul>
          <p><strong>Rumus Utama:</strong></p>
          <ul>
            <li>Persamaan Garis: <code>Y = b₀ + b₁X</code></li>
            <li>Slope (b₁): <code>(n∑XY - ∑X∑Y) / (n∑X² - (∑X)²)</code></li>
            <li>Intercept (b₀): <code>ȳ - b₁x̄</code></li>
          </ul>
        </div>
      </div>

      <DataInput onDataLoad={handleDataLoad} columns={['X', 'Y']} />

      {data.length > 0 && (
        <>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pratinjau Data</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Indeks</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">X</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Y</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.slice(0, 10).map((row, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{index + 1}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{row.X.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{row.Y.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.length > 10 && (
                <p className="text-sm text-gray-500 mt-2">Menampilkan 10 dari {data.length} baris</p>
              )}
            </div>
          </div>

          {result && (
            <>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Calculator className="h-5 w-5 mr-2 text-indigo-600" />
                  Perhitungan Langkah demi Langkah
                </h3>
                <div className="space-y-2 bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                  {result.steps.map((step, index) => (
                    <p key={index} className="text-sm text-gray-700 font-mono">
                      {step}
                    </p>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Visualisasi</h3>
                <ReactECharts option={getChartOption()} style={{ height: '400px' }} />
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Hasil & Analisis</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Kemiringan (b₁)</p>
                    <p className="text-2xl font-bold text-blue-600">{result.slope.toFixed(4)}</p>
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Intersep (b₀)</p>
                    <p className="text-2xl font-bold text-indigo-600">{result.intercept.toFixed(4)}</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Skor R²</p>
                    <p className="text-2xl font-bold text-purple-600">{result.rSquared.toFixed(4)}</p>
                  </div>
                </div>

                <div className="prose max-w-none">
                  <h4 className="text-md font-semibold text-gray-900">Interpretasi:</h4>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li>
                      <strong>Persamaan Regresi:</strong> Y = {result.intercept.toFixed(4)} + {result.slope.toFixed(4)}X
                    </li>
                    <li>
                      <strong>Kemiringan:</strong> Untuk setiap kenaikan satu unit pada X, Y diperkirakan {result.slope > 0 ? 'meningkat' : 'menurun'} sebesar {Math.abs(result.slope).toFixed(4)} unit.
                    </li>
                    <li>
                      <strong>Skor R²:</strong> Sebesar {(result.rSquared * 100).toFixed(2)}% variasi dalam Y dapat dijelaskan oleh X.
                      {result.rSquared > 0.7 && ' Ini menunjukkan hubungan yang kuat.'}
                      {result.rSquared >= 0.4 && result.rSquared <= 0.7 && ' Ini menunjukkan hubungan yang sedang.'}
                      {result.rSquared < 0.4 && ' Ini menunjukkan hubungan yang lemah.'}
                    </li>
                  </ul>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default SimpleLinearRegression;
