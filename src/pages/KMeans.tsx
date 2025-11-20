import React, { useState } from 'react';
import DataInput from '../components/DataInput';
import ReactECharts from 'echarts-for-react';
import { Calculator } from 'lucide-react';

interface KMeansResult {
  centroids: number[][];
  clusters: number[];
  iterations: number;
  inertia: number;
  steps: string[];
}

const KMeans: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [k, setK] = useState(3);
  const [maxIterations, setMaxIterations] = useState(100);
  const [result, setResult] = useState<KMeansResult | null>(null);
  const columns = ['X1', 'X2'];

  const calculateDistance = (p1: number[], p2: number[]): number => {
    return Math.sqrt(p1.reduce((sum, val, i) => sum + Math.pow(val - p2[i], 2), 0));
  };

  const calculateKMeans = (inputData: any[], kValue: number, maxIter: number) => {
    const steps: string[] = [];
    const points = inputData.map((d) => [d.X1, d.X2]);
    const n = points.length;

    steps.push(`K-Means Clustering (K=${kValue})`);
    steps.push(`Ukuran dataset: ${n} titik`);
    steps.push(`Iterasi maksimum: ${maxIter}`);

    steps.push(`\nLangkah 1: Inisialisasi ${kValue} centroid acak`);
    let centroids: number[][] = [];
    const randomIndices = new Set<number>();
    while (randomIndices.size < kValue) {
      randomIndices.add(Math.floor(Math.random() * n));
    }
    centroids = Array.from(randomIndices).map((idx) => [...points[idx]]);
    
    centroids.forEach((c, i) => {
      steps.push(`Centroid ${i + 1}: (${c[0].toFixed(2)}, ${c[1].toFixed(2)})`);
    });

    let clusters: number[] = Array(n).fill(0);
    let iteration = 0;
    let changed = true;

    while (changed && iteration < maxIter) {
      iteration++;
      steps.push(`\nIterasi ${iteration}:`);
      
      steps.push(`Langkah 2: Tetapkan titik ke centroid terdekat`);
      const newClusters = points.map((point) => {
        const distances = centroids.map((centroid) => calculateDistance(point, centroid));
        return distances.indexOf(Math.min(...distances));
      });

      changed = !newClusters.every((c, i) => c === clusters[i]);
      clusters = newClusters;

      const clusterCounts: { [key: number]: number } = {};
      clusters.forEach((c) => {
        clusterCounts[c] = (clusterCounts[c] || 0) + 1;
      });
      steps.push(`Ukuran cluster: ${JSON.stringify(clusterCounts)}`);

      steps.push(`Langkah 3: Perbarui centroid`);
      const newCentroids: number[][] = [];
      for (let i = 0; i < kValue; i++) {
        const clusterPoints = points.filter((_, idx) => clusters[idx] === i);
        if (clusterPoints.length > 0) {
          const newCentroid = [
            clusterPoints.reduce((sum, p) => sum + p[0], 0) / clusterPoints.length,
            clusterPoints.reduce((sum, p) => sum + p[1], 0) / clusterPoints.length,
          ];
          newCentroids.push(newCentroid);
          steps.push(`Centroid baru ${i + 1}: (${newCentroid[0].toFixed(4)}, ${newCentroid[1].toFixed(4)})`);
        } else {
          newCentroids.push(centroids[i]);
        }
      }
      centroids = newCentroids;

      if (!changed) {
        steps.push(`Konvergensi tercapai - tidak ada perubahan penugasan cluster`);
      }
    }

    steps.push(`\nTotal iterasi: ${iteration}`);

    const inertia = points.reduce((sum, point, idx) => {
      const clusterCentroid = centroids[clusters[idx]];
      return sum + Math.pow(calculateDistance(point, clusterCentroid), 2);
    }, 0);

    steps.push(`Inersia (jumlah kuadrat dalam cluster): ${inertia.toFixed(4)}`);

    setResult({ centroids, clusters, iterations: iteration, inertia, steps });
  };

  const handleDataLoad = (loadedData: any[]) => {
    setData(loadedData);
    setResult(null);
    if(loadedData.length > 0) {
        calculateKMeans(loadedData, k, maxIterations);
    }
  };

  const getChartOption = () => {
    if (!data.length || !result) return {};

    const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

    const series = [];
    for (let i = 0; i < k; i++) {
      const clusterData = data
        .map((d, idx) => (result.clusters[idx] === i ? [d.X1, d.X2] : null))
        .filter((d) => d !== null);

      series.push({
        name: `Cluster ${i + 1}`,
        type: 'scatter',
        data: clusterData,
        symbolSize: 8,
        itemStyle: { color: colors[i % colors.length] },
      });
    }

    series.push({
      name: 'Centroid',
      type: 'scatter',
      data: result.centroids,
      symbolSize: 20,
      itemStyle: { color: '#000000', borderWidth: 2, borderColor: '#ffffff' },
      symbol: 'diamond',
    });

    return {
      title: {
        text: 'K-Means Clustering',
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
      },
      legend: {
        data: [...Array(k).keys()].map((i) => `Cluster ${i + 1}`).concat(['Centroid']),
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
      series,
    };
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">K-Means Clustering</h2>
        <div className="prose max-w-none text-gray-600">
          <p>
            K-Means adalah algoritma unsupervised learning yang bertujuan untuk mempartisi N pengamatan ke dalam K cluster di mana setiap pengamatan dimiliki oleh cluster dengan mean terdekat (centroid cluster).
          </p>
          <p><strong>Kegunaan:</strong></p>
          <ul>
            <li>Segmentasi pelanggan, pengelompokan dokumen, kompresi gambar.</li>
            <li>Analisis eksplorasi data untuk menemukan grup tersembunyi dalam data.</li>
          </ul>
          <p><strong>Tahapan Utama:</strong></p>
          <ol>
            <li>Pilih jumlah cluster (K) dan inisialisasi K centroid secara acak.</li>
            <li><strong>Tahap Penugasan:</strong> Tetapkan setiap titik data ke centroid terdekat.</li>
            <li><strong>Tahap Pembaruan:</strong> Hitung ulang posisi centroid sebagai rata-rata dari semua titik data yang ditugaskan ke cluster tersebut.</li>
            <li>Ulangi langkah 2 dan 3 sampai posisi centroid tidak lagi berubah (konvergensi).</li>
          </ol>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Parameter</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">K (jumlah cluster)</label>
            <input
              type="number"
              min="2"
              max="10"
              value={k}
              onChange={(e) => {
                const newK = parseInt(e.target.value) || 2;
                setK(newK);
                if (data.length > 0) calculateKMeans(data, newK, maxIterations);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Iterasi Maksimum</label>
            <input
              type="number"
              min="10"
              max="500"
              value={maxIterations}
              onChange={(e) => {
                const newMaxIter = parseInt(e.target.value) || 100;
                setMaxIterations(newMaxIter);
                if (data.length > 0) calculateKMeans(data, k, newMaxIter);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      <DataInput onDataLoad={handleDataLoad} columns={columns} />

      {data.length > 0 && result && (
        <>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Visualisasi Clustering</h3>
            <ReactECharts option={getChartOption()} style={{ height: '500px' }} />
          </div>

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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Jumlah Cluster</p>
                <p className="text-2xl font-bold text-blue-600">{k}</p>
              </div>
              <div className="bg-indigo-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Iterasi</p>
                <p className="text-2xl font-bold text-indigo-600">{result.iterations}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Inersia</p>
                <p className="text-2xl font-bold text-purple-600">{result.inertia.toFixed(2)}</p>
              </div>
            </div>

            <h4 className="text-md font-semibold text-gray-900 mb-3">Centroid Cluster</h4>
            <div className="overflow-x-auto mb-6">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cluster</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">X1</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">X2</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ukuran</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {result.centroids.map((centroid, index) => {
                    const clusterSize = result.clusters.filter((c) => c === index).length;
                    return (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          Cluster {index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {centroid[0].toFixed(4)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {centroid[1].toFixed(4)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{clusterSize}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="prose max-w-none">
              <h4 className="text-md font-semibold text-gray-900">Interpretasi:</h4>
              <ul className="text-sm text-gray-700 space-y-2">
                <li>
                  <strong>Algoritma:</strong> K-Means mempartisi data menjadi {k} cluster dengan meminimalkan varians dalam cluster.
                </li>
                <li>
                  <strong>Iterasi:</strong> Algoritma mencapai konvergensi setelah {result.iterations} iterasi.
                </li>
                <li>
                  <strong>Inersia:</strong> {result.inertia.toFixed(2)} - Nilai yang lebih rendah menunjukkan cluster yang lebih padat dan terdefinisi dengan baik.
                </li>
                <li>
                  <strong>Centroid:</strong> Setiap pusat cluster mewakili posisi rata-rata dari semua titik dalam cluster tersebut.
                </li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default KMeans;
