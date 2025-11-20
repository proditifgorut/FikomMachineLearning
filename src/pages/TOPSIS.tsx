import React, { useState } from 'react';
import DataInput from '../components/DataInput';
import { Calculator } from 'lucide-react';

interface TOPSISResult {
  normalizedMatrix: number[][];
  weightedMatrix: number[][];
  idealBest: number[];
  idealWorst: number[];
  distanceBest: number[];
  distanceWorst: number[];
  scores: number[];
  ranking: number[];
  steps: string[];
}

const TOPSIS: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [weights, setWeights] = useState<number[]>([0.3, 0.3, 0.2, 0.2]);
  const [result, setResult] = useState<TOPSISResult | null>(null);
  const columns = ['C1', 'C2', 'C3', 'C4'];

  const calculateTOPSIS = (inputData: any[], criteriaWeights: number[]) => {
    const steps: string[] = [];
    const n = inputData.length;
    const m = columns.length;

    steps.push(`Langkah 1: Matriks Keputusan (${n} alternatif × ${m} kriteria)`);
    
    const matrix = inputData.map((d) => columns.map((col) => d[col]));
    steps.push(`Matriks dibuat dengan ${n} baris dan ${m} kolom`);

    steps.push(`\nLangkah 2: Normalisasi matriks keputusan`);
    const normalizedMatrix: number[][] = [];
    for (let j = 0; j < m; j++) {
      const columnSum = Math.sqrt(matrix.reduce((sum, row) => sum + row[j] * row[j], 0));
      steps.push(`Faktor normalisasi kolom ${j + 1}: ${columnSum.toFixed(4)}`);
      
      for (let i = 0; i < n; i++) {
        if (!normalizedMatrix[i]) normalizedMatrix[i] = [];
        normalizedMatrix[i][j] = matrix[i][j] / columnSum;
      }
    }

    steps.push(`\nLangkah 3: Hitung matriks normalisasi terbobot`);
    steps.push(`Bobot: [${criteriaWeights.map((w) => w.toFixed(2)).join(', ')}]`);
    const weightedMatrix = normalizedMatrix.map((row) =>
      row.map((val, j) => val * criteriaWeights[j])
    );

    steps.push(`\nLangkah 4: Tentukan solusi ideal positif (A+) dan negatif (A-)`);
    const idealBest: number[] = [];
    const idealWorst: number[] = [];
    for (let j = 0; j < m; j++) {
      const column = weightedMatrix.map((row) => row[j]);
      idealBest[j] = Math.max(...column);
      idealWorst[j] = Math.min(...column);
      steps.push(`Kriteria ${j + 1}: A+ = ${idealBest[j].toFixed(4)}, A- = ${idealWorst[j].toFixed(4)}`);
    }

    steps.push(`\nLangkah 5: Hitung ukuran jarak (separation measures)`);
    const distanceBest = weightedMatrix.map((row) => {
      return Math.sqrt(row.reduce((sum, val, j) => sum + Math.pow(val - idealBest[j], 2), 0));
    });
    const distanceWorst = weightedMatrix.map((row) => {
      return Math.sqrt(row.reduce((sum, val, j) => sum + Math.pow(val - idealWorst[j], 2), 0));
    });

    distanceBest.forEach((d, i) => {
      steps.push(`Alternatif ${i + 1}: Jarak ke ideal positif (S+) = ${d.toFixed(4)}, Jarak ke ideal negatif (S-) = ${distanceWorst[i].toFixed(4)}`);
    });

    steps.push(`\nLangkah 6: Hitung kedekatan relatif terhadap solusi ideal`);
    const scores = distanceBest.map((d, i) => distanceWorst[i] / (d + distanceWorst[i]));
    scores.forEach((score, i) => {
      steps.push(`Alternatif ${i + 1}: Skor Preferensi (C*) = ${score.toFixed(4)}`);
    });

    const ranking = scores
      .map((score, index) => ({ score, index }))
      .sort((a, b) => b.score - a.score)
      .map((item, rank) => ({ ...item, rank: rank + 1 }))
      .sort((a, b) => a.index - b.index)
      .map((item) => item.rank);

    steps.push(`\nLangkah 7: Rangking alternatif berdasarkan skor C*`);
    ranking.forEach((rank, i) => {
      steps.push(`Alternatif ${i + 1}: Peringkat ${rank}`);
    });

    setResult({
      normalizedMatrix,
      weightedMatrix,
      idealBest,
      idealWorst,
      distanceBest,
      distanceWorst,
      scores,
      ranking,
      steps,
    });
  };

  const handleDataLoad = (loadedData: any[]) => {
    setData(loadedData);
    setResult(null);
    if (loadedData.length > 0) {
      calculateTOPSIS(loadedData, weights);
    }
  };

  const handleWeightChange = (index: number, value: number) => {
    const newWeights = [...weights];
    newWeights[index] = value;
    setWeights(newWeights);
    if (data.length > 0) {
      calculateTOPSIS(data, newWeights);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Analisis TOPSIS</h2>
        <div className="prose max-w-none text-gray-600">
          <p>
            TOPSIS (Technique for Order of Preference by Similarity to Ideal Solution) adalah metode pengambilan keputusan multikriteria. Metode ini memilih alternatif terbaik yang memiliki jarak terpendek dari solusi ideal positif dan jarak terjauh dari solusi ideal negatif.
          </p>
          <p><strong>Kegunaan:</strong></p>
          <ul>
            <li>Pemilihan pemasok, perankingan kandidat pekerjaan, evaluasi proyek.</li>
            <li>Situasi apa pun yang memerlukan perankingan beberapa alternatif berdasarkan beberapa kriteria.</li>
          </ul>
          <p><strong>Tahapan Utama:</strong></p>
          <ol>
            <li>Membuat matriks keputusan ternormalisasi.</li>
            <li>Membuat matriks keputusan ternormalisasi terbobot.</li>
            <li>Menentukan solusi ideal positif dan negatif.</li>
            <li>Menghitung jarak setiap alternatif ke solusi ideal positif dan negatif.</li>
            <li>Menghitung skor preferensi dan merangking alternatif.</li>
          </ol>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Bobot Kriteria</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {columns.map((col, index) => (
            <div key={col}>
              <label className="block text-sm font-medium text-gray-700 mb-2">{col}</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={weights[index]}
                onChange={(e) => handleWeightChange(index, parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Jumlah bobot: {weights.reduce((a, b) => a + b, 0).toFixed(2)} (seharusnya sama dengan 1.0)
        </p>
      </div>

      <DataInput onDataLoad={handleDataLoad} columns={columns} />

      {data.length > 0 && (
        <>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Matriks Keputusan</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alternatif</th>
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">A{index + 1}</td>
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
                <p className="text-sm text-gray-500 mt-2">Menampilkan 10 dari {data.length} alternatif</p>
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
                    <p key={index} className="text-sm text-gray-700 font-mono whitespace-pre-wrap">
                      {step}
                    </p>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Skor & Peringkat TOPSIS</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alternatif</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">S+</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">S-</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Skor C*</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Peringkat</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {result.scores.map((score, index) => (
                        <tr key={index} className={result.ranking[index] === 1 ? 'bg-green-50' : ''}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">A{index + 1}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {result.distanceBest[index].toFixed(4)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {result.distanceWorst[index].toFixed(4)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {score.toFixed(4)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            {result.ranking[index]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Analisis & Interpretasi</h3>
                <div className="prose max-w-none">
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li>
                      <strong>Alternatif Terbaik:</strong> A{result.scores.indexOf(Math.max(...result.scores)) + 1} dengan skor C* sebesar {Math.max(...result.scores).toFixed(4)}
                    </li>
                    <li>
                      <strong>Alternatif Terburuk:</strong> A{result.scores.indexOf(Math.min(...result.scores)) + 1} dengan skor C* sebesar {Math.min(...result.scores).toFixed(4)}
                    </li>
                    <li>
                      <strong>Interpretasi:</strong> Skor C* yang lebih tinggi menunjukkan kedekatan relatif yang lebih baik terhadap solusi ideal. Alternatif dengan skor tertinggi dianggap sebagai pilihan terbaik.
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

export default TOPSIS;
