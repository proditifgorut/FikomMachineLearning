import React, { useState } from 'react';
import DataInput from '../components/DataInput';
import ReactECharts from 'echarts-for-react';
import { Calculator } from 'lucide-react';

interface KNNResult {
  predictions: number[];
  accuracy: number;
  confusionMatrix: number[][];
  steps: string[];
  uniqueLabels: number[];
}

const KNN: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [k, setK] = useState(3);
  const [testPoint, setTestPoint] = useState({ X1: 50, X2: 50 });
  const [result, setResult] = useState<KNNResult | null>(null);
  const columns = ['X1', 'X2', 'Label'];

  const calculateDistance = (p1: any, p2: any): number => {
    return Math.sqrt(Math.pow(p1.X1 - p2.X1, 2) + Math.pow(p1.X2 - p2.X2, 2));
  };

  const predictKNN = (trainData: any[], testData: any, kValue: number): { prediction: number; neighbors: any[] } => {
    const distances = trainData.map((point) => ({
      ...point,
      distance: calculateDistance(point, testData),
    }));

    distances.sort((a, b) => a.distance - b.distance);
    const neighbors = distances.slice(0, kValue);

    const labelCounts: { [key: number]: number } = {};
    neighbors.forEach((neighbor) => {
      labelCounts[neighbor.Label] = (labelCounts[neighbor.Label] || 0) + 1;
    });

    const prediction = parseInt(
      Object.entries(labelCounts).sort((a, b) => b[1] - a[1])[0][0]
    );

    return { prediction, neighbors };
  };

  const calculateKNN = (inputData: any[], kValue: number) => {
    const steps: string[] = [];
    steps.push(`K-Nearest Neighbors (K=${kValue})`);
    steps.push(`Ukuran dataset latih: ${inputData.length}`);

    const splitIndex = Math.floor(inputData.length * 0.8);
    const trainData = inputData.slice(0, splitIndex);
    const testData = inputData.slice(splitIndex);

    steps.push(`Set Latih: ${trainData.length} sampel`);
    steps.push(`Set Uji: ${testData.length} sampel`);

    const predictions: number[] = [];
    const actualLabels: number[] = [];

    testData.forEach((test, idx) => {
      steps.push(`\nMemprediksi untuk titik uji ${idx + 1}: (${test.X1.toFixed(2)}, ${test.X2.toFixed(2)})`);
      
      const { prediction, neighbors } = predictKNN(trainData, test, kValue);
      
      steps.push(`${kValue} tetangga terdekat:`);
      neighbors.forEach((n, i) => {
        steps.push(`  ${i + 1}. Jarak: ${n.distance.toFixed(4)}, Label: ${n.Label}`);
      });
      
      const labelCounts: { [key: number]: number } = {};
      neighbors.forEach((n) => {
        labelCounts[n.Label] = (labelCounts[n.Label] || 0) + 1;
      });
      
      steps.push(`Suara label: ${JSON.stringify(labelCounts)}`);
      steps.push(`Label prediksi: ${prediction}, Label aktual: ${test.Label}`);
      
      predictions.push(prediction);
      actualLabels.push(test.Label);
    });

    const correctPredictions = predictions.filter((pred, i) => pred === actualLabels[i]).length;
    const accuracy = correctPredictions / predictions.length;

    steps.push(`\nAkurasi: ${correctPredictions}/${predictions.length} = ${(accuracy * 100).toFixed(2)}%`);

    const uniqueLabels = [...new Set(inputData.map((d) => d.Label))].sort((a, b) => a - b);
    const confusionMatrix = uniqueLabels.map(() => uniqueLabels.map(() => 0));

    predictions.forEach((pred, i) => {
      const predIdx = uniqueLabels.indexOf(pred);
      const actualIdx = uniqueLabels.indexOf(actualLabels[i]);
      if (predIdx !== -1 && actualIdx !== -1) {
        confusionMatrix[actualIdx][predIdx]++;
      }
    });

    setResult({ predictions, accuracy, confusionMatrix, steps, uniqueLabels });
  };

  const handleDataLoad = (loadedData: any[]) => {
    const formattedData = loadedData.map(d => ({
      X1: parseFloat(d.X1),
      X2: parseFloat(d.X2),
      Label: parseInt(d.Label)
    })).filter(d => !isNaN(d.X1) && !isNaN(d.X2) && !isNaN(d.Label));
    setData(formattedData);
    setResult(null);
    if (formattedData.length > 1) {
      calculateKNN(formattedData, k);
    }
  };

  const predictTestPoint = () => {
    if (data.length === 0) return;
    
    const { prediction, neighbors } = predictKNN(data, testPoint, k);
    
    alert(`Prediksi untuk titik (${testPoint.X1}, ${testPoint.X2}): Label ${prediction}\n\nTetangga Terdekat:\n${neighbors.map((n, i) => `${i + 1}. (${n.X1.toFixed(2)}, ${n.X2.toFixed(2)}) - Label ${n.Label} - Jarak: ${n.distance.toFixed(4)}`).join('\n')}`);
  };

  const getChartOption = () => {
    if (!data.length) return {};

    const uniqueLabels = [...new Set(data.map((d) => d.Label))].sort((a,b)=>a-b);
    const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

    return {
      title: {
        text: 'Klasifikasi KNN',
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          return `Label: ${params.data[2]}<br/>X1: ${params.data[0].toFixed(2)}<br/>X2: ${params.data[1].toFixed(2)}`;
        },
      },
      legend: {
        data: uniqueLabels.map((label) => `Label ${label}`),
        top: 30,
      },
      xAxis: {
        type: 'value',
        name: 'X1',
      },
      yAxis: {
        type: 'value',
        name: 'X2',
      },
      series: uniqueLabels.map((label, idx) => ({
        name: `Label ${label}`,
        type: 'scatter',
        data: data.filter((d) => d.Label === label).map((d) => [d.X1, d.X2, d.Label]),
        symbolSize: 10,
        itemStyle: { color: colors[idx % colors.length] },
      })),
    };
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">K-Nearest Neighbors (KNN)</h2>
        <div className="prose max-w-none text-gray-600">
          <p>
            KNN adalah algoritma supervised learning yang digunakan untuk klasifikasi. Algoritma ini mengklasifikasikan titik data baru berdasarkan mayoritas label dari 'K' tetangga terdekatnya dalam ruang fitur.
          </p>
          <p><strong>Kegunaan:</strong></p>
          <ul>
            <li>Sistem rekomendasi, pengenalan pola, deteksi anomali.</li>
            <li>Sederhana untuk diimplementasikan dan diinterpretasikan.</li>
          </ul>
          <p><strong>Tahapan Utama:</strong></p>
          <ol>
            <li>Pilih jumlah tetangga (K).</li>
            <li>Hitung jarak dari titik data baru ke semua titik data latih (misalnya, menggunakan jarak Euclidean).</li>
            <li>Ambil K titik data latih terdekat.</li>
            <li>Tentukan label mayoritas dari K tetangga tersebut sebagai prediksi untuk titik data baru.</li>
          </ol>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Parameter</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Nilai K (jumlah tetangga)</label>
          <input
            type="number"
            min="1"
            max="20"
            value={k}
            onChange={(e) => {
              const newK = parseInt(e.target.value) || 1;
              setK(newK);
              if (data.length > 0) calculateKNN(data, newK);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <DataInput onDataLoad={handleDataLoad} columns={columns} />

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Prediksi Titik Uji</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">X1</label>
            <input
              type="number"
              value={testPoint.X1}
              onChange={(e) => setTestPoint({ ...testPoint, X1: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">X2</label>
            <input
              type="number"
              value={testPoint.X2}
              onChange={(e) => setTestPoint({ ...testPoint, X2: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={predictTestPoint}
              disabled={data.length === 0}
              className="w-full bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors disabled:bg-gray-400"
            >
              Prediksi Label
            </button>
          </div>
        </div>
      </div>

      {data.length > 0 && (
        <>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Visualisasi Data</h3>
            <ReactECharts option={getChartOption()} style={{ height: '400px' }} />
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
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Hasil & Analisis</h3>
                <div className="bg-green-50 p-4 rounded-lg mb-6">
                  <p className="text-sm text-gray-600 mb-1">Akurasi Klasifikasi</p>
                  <p className="text-3xl font-bold text-green-600">{(result.accuracy * 100).toFixed(2)}%</p>
                </div>

                <h4 className="text-md font-semibold text-gray-900 mb-3">Matriks Kebingungan (Confusion Matrix)</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 border border-gray-300">Aktual \ Prediksi</th>
                        {result.uniqueLabels.map((label) => (
                          <th key={label} className="px-4 py-2 border border-gray-300 text-sm">
                            Label {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.confusionMatrix.map((row, i) => (
                        <tr key={i}>
                          <td className="px-4 py-2 border border-gray-300 font-medium bg-gray-50">
                            Label {result.uniqueLabels[i]}
                          </td>
                          {row.map((val, j) => (
                            <td
                              key={j}
                              className={`px-4 py-2 border border-gray-300 text-center ${
                                i === j ? 'bg-green-50 font-semibold' : ''
                              }`}
                            >
                              {val}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-2">Interpretasi:</h4>
                  <ul className="text-sm text-gray-700 space-y-2">
                    <li>
                      <strong>Nilai K:</strong> Menggunakan K={k} tetangga terdekat untuk klasifikasi.
                    </li>
                    <li>
                      <strong>Akurasi:</strong> Sebesar {(result.accuracy * 100).toFixed(2)}% dari sampel uji berhasil diklasifikasikan dengan benar.
                    </li>
                    <li>
                      <strong>Metode:</strong> Setiap titik uji diklasifikasikan berdasarkan suara mayoritas dari K tetangga terdekatnya.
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

export default KNN;
