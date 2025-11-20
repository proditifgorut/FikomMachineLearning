import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

interface AHPResult {
  weights: number[];
  consistencyRatio: number;
  steps: string[];
}

const AHP: React.FC = () => {
  const [numCriteria, setNumCriteria] = useState(4);
  const [criteriaNames, setCriteriaNames] = useState(['C1', 'C2', 'C3', 'C4']);
  const [pairwiseMatrix, setPairwiseMatrix] = useState<number[][]>([
    [1, 1, 1, 1],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
  ]);
  const [result, setResult] = useState<AHPResult | null>(null);

  const updateMatrixSize = (size: number) => {
    const newSize = Math.min(Math.max(size, 2), 10);
    setNumCriteria(newSize);
    
    const newNames = Array(newSize).fill(0).map((_, i) => `Kriteria ${i + 1}`);
    setCriteriaNames(newNames);
    
    const newMatrix = Array(newSize)
      .fill(0)
      .map(() => Array(newSize).fill(1));
    setPairwiseMatrix(newMatrix);
    setResult(null);
  };

  const updatePairwise = (i: number, j: number, value: number) => {
    const newMatrix = pairwiseMatrix.map((row) => [...row]);
    newMatrix[i][j] = value;
    newMatrix[j][i] = 1 / value;
    setPairwiseMatrix(newMatrix);
    setResult(null);
  };

  const calculateAHP = () => {
    const steps: string[] = [];
    const n = numCriteria;

    steps.push(`Langkah 1: Matriks Perbandingan Berpasangan (${n}×${n})`);
    
    steps.push(`\nLangkah 2: Normalisasi matriks perbandingan berpasangan`);
    const columnSums = Array(n).fill(0);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        columnSums[j] += pairwiseMatrix[i][j];
      }
      steps.push(`Jumlah kolom ${j + 1}: ${columnSums[j].toFixed(4)}`);
    }

    const normalizedMatrix: number[][] = [];
    for (let i = 0; i < n; i++) {
      normalizedMatrix[i] = [];
      for (let j = 0; j < n; j++) {
        normalizedMatrix[i][j] = pairwiseMatrix[i][j] / columnSums[j];
      }
    }

    steps.push(`\nLangkah 3: Hitung bobot prioritas (rata-rata baris)`);
    const weights: number[] = [];
    for (let i = 0; i < n; i++) {
      const rowSum = normalizedMatrix[i].reduce((a, b) => a + b, 0);
      weights[i] = rowSum / n;
      steps.push(`Bobot ${criteriaNames[i]}: ${weights[i].toFixed(4)}`);
    }

    steps.push(`\nLangkah 4: Uji konsistensi`);
    const weightedSum = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        weightedSum[i] += pairwiseMatrix[i][j] * weights[j];
      }
    }

    const lambda = weightedSum.reduce((sum, val, i) => sum + val / weights[i], 0) / n;
    steps.push(`λmax (eigenvalue maksimum): ${lambda.toFixed(4)}`);

    const ci = (lambda - n) / (n - 1);
    steps.push(`Indeks Konsistensi (CI) = (λmax - n) / (n - 1) = ${ci.toFixed(4)}`);

    const riValues = [0, 0, 0.58, 0.9, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49, 1.51];
    const ri = n > 1 ? riValues[n - 1] : 0;
    steps.push(`Indeks Acak (RI) untuk n=${n}: ${ri}`);

    const consistencyRatio = ri > 0 ? ci / ri : 0;
    steps.push(`Rasio Konsistensi (CR) = CI / RI = ${consistencyRatio.toFixed(4)}`);
    
    if (consistencyRatio < 0.1) {
      steps.push(`CR < 0.1: Matriks konsisten`);
    } else {
      steps.push(`CR ≥ 0.1: Matriks tidak konsisten - revisi perbandingan`);
    }

    setResult({ weights, consistencyRatio, steps });
  };

  const generateRandomMatrix = () => {
    const n = numCriteria;
    const scales = [1/9, 1/7, 1/5, 1/3, 1, 3, 5, 7, 9];
    const newMatrix = Array(n)
      .fill(0)
      .map(() => Array(n).fill(1));

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const randomValue = scales[Math.floor(Math.random() * scales.length)];
        newMatrix[i][j] = randomValue;
        newMatrix[j][i] = 1 / randomValue;
      }
    }

    setPairwiseMatrix(newMatrix);
    setResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">AHP (Analytic Hierarchy Process)</h2>
        <div className="prose max-w-none text-gray-600">
          <p>
            AHP adalah metode pengambilan keputusan yang memecah masalah kompleks menjadi sebuah hirarki. Metode ini menggunakan perbandingan berpasangan untuk menentukan bobot prioritas kriteria dan alternatif.
          </p>
          <p><strong>Kegunaan:</strong></p>
          <ul>
            <li>Pemilihan strategi bisnis, alokasi sumber daya, pemilihan teknologi.</li>
            <li>Sangat berguna untuk keputusan yang melibatkan faktor kualitatif dan kuantitatif.</li>
          </ul>
          <p><strong>Tahapan Utama:</strong></p>
          <ol>
            <li>Membuat matriks perbandingan berpasangan untuk setiap kriteria.</li>
            <li>Menghitung bobot prioritas dari matriks yang dinormalisasi.</li>
            <li>Mengukur konsistensi penilaian dengan menghitung Rasio Konsistensi (CR). CR di bawah 0.1 dianggap konsisten.</li>
          </ol>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Konfigurasi</h3>
        <div className="flex items-center space-x-4 mb-4">
          <label className="text-sm font-medium text-gray-700">Jumlah Kriteria (2-10):</label>
          <input
            type="number"
            min="2"
            max="10"
            value={numCriteria}
            onChange={(e) => updateMatrixSize(parseInt(e.target.value) || 2)}
            className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={generateRandomMatrix}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
          >
            Buat Matriks Acak
          </button>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg mb-4">
          <p className="text-sm text-gray-700">
            <strong>Skala Saaty:</strong> 1 = Sama Penting, 3 = Sedikit Lebih Penting, 5 = Lebih Penting, 7 = Sangat Lebih Penting, 9 = Mutlak Lebih Penting.
          </p>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-4">Matriks Perbandingan Berpasangan</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 border border-gray-300"></th>
                {criteriaNames.map((name) => (
                  <th key={name} className="px-4 py-2 border border-gray-300 text-sm font-medium">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {criteriaNames.map((rowName, i) => (
                <tr key={rowName}>
                  <td className="px-4 py-2 border border-gray-300 font-medium bg-gray-50">{rowName}</td>
                  {criteriaNames.map((colName, j) => (
                    <td key={colName} className="px-2 py-2 border border-gray-300">
                      {i === j ? (
                        <span className="block text-center">1</span>
                      ) : i < j ? (
                        <input
                          type="number"
                          step="1"
                          min="1"
                          max="9"
                          value={pairwiseMatrix[i][j]}
                          onChange={(e) => updatePairwise(i, j, parseFloat(e.target.value) || 1)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-indigo-500"
                        />
                      ) : (
                        <span className="block text-center text-sm text-gray-600">
                          {pairwiseMatrix[i][j].toFixed(3)}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          onClick={calculateAHP}
          className="mt-4 w-full bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
        >
          Hitung Bobot & Konsistensi
        </button>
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
                <p key={index} className="text-sm text-gray-700 font-mono whitespace-pre-wrap">
                  {step}
                </p>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Bobot Prioritas Kriteria</h3>
            <div className="space-y-3">
              {result.weights.map((weight, index) => (
                <div key={index} className="flex items-center">
                  <span className="w-32 text-sm font-medium text-gray-700">{criteriaNames[index]}:</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full flex items-center justify-end px-2"
                      style={{ width: `${weight * 100}%` }}
                    >
                      <span className="text-xs text-white font-semibold">{(weight * 100).toFixed(2)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pemeriksaan Konsistensi</h3>
            <div className={`p-4 rounded-lg ${result.consistencyRatio < 0.1 ? 'bg-green-50' : 'bg-red-50'}`}>
              <p className="text-lg font-semibold mb-2">
                Rasio Konsistensi (CR): {result.consistencyRatio.toFixed(4)}
              </p>
              <p className="text-sm">
                {result.consistencyRatio < 0.1 ? (
                  <span className="text-green-700">
                    ✓ Penilaian perbandingan berpasangan Anda konsisten (CR {'<'} 0.1).
                  </span>
                ) : (
                  <span className="text-red-700">
                    ✗ Penilaian perbandingan berpasangan Anda tidak konsisten (CR ≥ 0.1). Harap revisi perbandingan Anda.
                  </span>
                )}
              </p>
            </div>

            <div className="mt-6">
              <h4 className="text-md font-semibold text-gray-900 mb-2">Interpretasi:</h4>
              <ul className="text-sm text-gray-700 space-y-2">
                <li>
                  <strong>Bobot Prioritas:</strong> Menunjukkan tingkat kepentingan relatif dari setiap kriteria.
                </li>
                <li>
                  <strong>Rasio Konsistensi (CR):</strong> Mengukur konsistensi logis dari penilaian Anda. CR di bawah 0.1 dapat diterima.
                </li>
                <li>
                  <strong>Kriteria Terpenting:</strong> {criteriaNames[result.weights.indexOf(Math.max(...result.weights))]} ({(Math.max(...result.weights) * 100).toFixed(2)}%)
                </li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AHP;
