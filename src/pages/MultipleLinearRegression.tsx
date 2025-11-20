import React, { useState } from 'react';
import DataInput from '../components/DataInput';
import ReactECharts from 'echarts-for-react';
import { Calculator } from 'lucide-react';

interface MultipleRegressionResult {
  coefficients: number[];
  intercept: number;
  rSquared: number;
  adjustedRSquared: number;
  predictions: number[];
  steps: string[];
}

const MultipleLinearRegression: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [result, setResult] = useState<MultipleRegressionResult | null>(null);
  const columns = ['X1', 'X2', 'X3', 'Y'];

  const multiplyMatrices = (a: number[][], b: number[][]): number[][] => {
    const result: number[][] = [];
    for (let i = 0; i < a.length; i++) {
      result[i] = [];
      for (let j = 0; j < b[0].length; j++) {
        let sum = 0;
        for (let k = 0; k < a[0].length; k++) {
          sum += a[i][k] * b[k][j];
        }
        result[i][j] = sum;
      }
    }
    return result;
  };

  const transposeMatrix = (matrix: number[][]): number[][] => {
    return matrix[0].map((_, i) => matrix.map((row) => row[i]));
  };

  const invertMatrix = (matrix: number[][]): number[][] => {
    const n = matrix.length;
    const identity: number[][] = Array(n)
      .fill(0)
      .map((_, i) => Array(n).fill(0).map((_, j) => (i === j ? 1 : 0)));
    const augmented = matrix.map((row, i) => [...row, ...identity[i]]);

    for (let i = 0; i < n; i++) {
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
          maxRow = k;
        }
      }
      [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];

      const pivot = augmented[i][i];
      for (let j = 0; j < 2 * n; j++) {
        augmented[i][j] /= pivot;
      }

      for (let k = 0; k < n; k++) {
        if (k !== i) {
          const factor = augmented[k][i];
          for (let j = 0; j < 2 * n; j++) {
            augmented[k][j] -= factor * augmented[i][j];
          }
        }
      }
    }

    return augmented.map((row) => row.slice(n));
  };

  const calculateMultipleRegression = (inputData: any[]) => {
    const steps: string[] = [];
    const n = inputData.length;
    const k = 3;

    steps.push(`Ukuran Sampel (n) = ${n}`);
    steps.push(`Jumlah Prediktor (k) = ${k}`);

    const X = inputData.map((d) => [1, d.X1, d.X2, d.X3]);
    const y = inputData.map((d) => [d.Y]);

    steps.push(`Matriks Desain X (dengan intersep):`);
    steps.push(`5 baris pertama: ${JSON.stringify(X.slice(0, 5).map(row => row.map(val => val.toFixed(2))))}`);

    const Xt = transposeMatrix(X);
    const XtX = multiplyMatrices(Xt, X);
    steps.push(`Matriks X'X dihitung`);

    const XtXinv = invertMatrix(XtX);
    steps.push(`Matriks (X'X)⁻¹ dihitung`);

    const Xty = multiplyMatrices(Xt, y);
    steps.push(`Vektor X'y dihitung`);

    const beta = multiplyMatrices(XtXinv, Xty);
    const intercept = beta[0][0];
    const coefficients = [beta[1][0], beta[2][0], beta[3][0]];

    steps.push(`Koefisien (β) = (X'X)⁻¹X'y`);
    steps.push(`Intersep (β₀) = ${intercept.toFixed(4)}`);
    steps.push(`β₁ (koefisien X1) = ${coefficients[0].toFixed(4)}`);
    steps.push(`β₂ (koefisien X2) = ${coefficients[1].toFixed(4)}`);
    steps.push(`β₃ (koefisien X3) = ${coefficients[2].toFixed(4)}`);

    const predictions = X.map((xi) =>
      intercept + xi[1] * coefficients[0] + xi[2] * coefficients[1] + xi[3] * coefficients[2]
    );

    const meanY = y.reduce((sum, yi) => sum + yi[0], 0) / n;
    const ssTotal = y.reduce((sum, yi) => sum + Math.pow(yi[0] - meanY, 2), 0);
    const ssResidual = y.reduce((sum, yi, i) => sum + Math.pow(yi[0] - predictions[i], 2), 0);
    const rSquared = 1 - ssResidual / ssTotal;
    const adjustedRSquared = 1 - ((1 - rSquared) * (n - 1)) / (n - k - 1);

    steps.push(`Perhitungan R²:`);
    steps.push(`Rata-rata Y = ${meanY.toFixed(4)}`);
    steps.push(`SS_total = ${ssTotal.toFixed(4)}`);
    steps.push(`SS_residual = ${ssResidual.toFixed(4)}`);
    steps.push(`R² = 1 - (SS_residual / SS_total) = ${rSquared.toFixed(4)}`);
    steps.push(`R² Disesuaikan = 1 - ((1 - R²)(n - 1) / (n - k - 1)) = ${adjustedRSquared.toFixed(4)}`);

    setResult({
      coefficients,
      intercept,
      rSquared,
      adjustedRSquared,
      predictions,
      steps,
    });
  };

  const handleDataLoad = (loadedData: any[]) => {
    setData(loadedData);
    setResult(null);
    if (loadedData.length > 3) {
      calculateMultipleRegression(loadedData);
    }
  };

  const getChartOption = () => {
    if (!data.length || !result) return {};

    return {
      title: {
        text: 'Nilai Aktual vs. Prediksi',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
      },
      legend: {
        data: ['Aktual', 'Prediksi'],
        top: 30,
      },
      xAxis: {
        type: 'category',
        data: data.map((_, i) => `Data ${i + 1}`),
      },
      yAxis: {
        type: 'value',
        name: 'Y',
      },
      series: [
        {
          name: 'Aktual',
          type: 'line',
          data: data.map((d) => d.Y),
          itemStyle: { color: '#3b82f6' },
        },
        {
          name: 'Prediksi',
          type: 'line',
          data: result.predictions,
          itemStyle: { color: '#ef4444' },
        },
      ],
    };
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Regresi Linear Berganda</h2>
        <div className="prose max-w-none text-gray-600">
          <p>
            Regresi Linear Berganda memperluas regresi sederhana untuk memodelkan hubungan antara dua atau lebih variabel independen (X₁, X₂, ...) dan satu variabel dependen (Y).
          </p>
          <p><strong>Kegunaan:</strong></p>
          <ul>
            <li>Memprediksi nilai variabel dependen berdasarkan beberapa variabel independen (misalnya, memprediksi harga rumah berdasarkan luas, jumlah kamar, dan lokasi).</li>
            <li>Mengukur pengaruh masing-masing variabel independen terhadap variabel dependen.</li>
          </ul>
          <p><strong>Rumus Utama:</strong></p>
          <ul>
            <li>Persamaan: <code>Y = β₀ + β₁X₁ + β₂X₂ + ... + βₖXₖ</code></li>
            <li>Koefisien (dalam notasi matriks): <code>β = (X'X)⁻¹X'y</code></li>
          </ul>
        </div>
      </div>

      <DataInput onDataLoad={handleDataLoad} columns={columns} />

      {data.length > 0 && (
        <>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pratinjau Data</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Indeks</th>
                    {columns.map((col) => (
                      <th key={col} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.slice(0, 10).map((row, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{index + 1}</td>
                      {columns.map((col) => (
                        <td key={col} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {row[col].toFixed(2)}
                        </td>
                      ))}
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Intersep</p>
                    <p className="text-xl font-bold text-blue-600">{result.intercept.toFixed(4)}</p>
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">β₁ (X1)</p>
                    <p className="text-xl font-bold text-indigo-600">{result.coefficients[0].toFixed(4)}</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">β₂ (X2)</p>
                    <p className="text-xl font-bold text-purple-600">{result.coefficients[1].toFixed(4)}</p>
                  </div>
                  <div className="bg-pink-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">β₃ (X3)</p>
                    <p className="text-xl font-bold text-pink-600">{result.coefficients[2].toFixed(4)}</p>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Skor R²</p>
                    <p className="text-xl font-bold text-red-600">{result.rSquared.toFixed(4)}</p>
                  </div>
                </div>

                <div className="prose max-w-none">
                  <h4 className="text-md font-semibold text-gray-900">Interpretasi:</h4>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li>
                      <strong>Persamaan Regresi:</strong> Y = {result.intercept.toFixed(4)} + {result.coefficients[0].toFixed(4)}X₁ + {result.coefficients[1].toFixed(4)}X₂ + {result.coefficients[2].toFixed(4)}X₃
                    </li>
                    <li>
                      <strong>Skor R²:</strong> Sebesar {(result.rSquared * 100).toFixed(2)}% variasi dalam Y dijelaskan oleh model.
                    </li>
                    <li>
                      <strong>R² Disesuaikan:</strong> Sebesar {(result.adjustedRSquared * 100).toFixed(2)}% (memperhitungkan jumlah prediktor).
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

export default MultipleLinearRegression;
