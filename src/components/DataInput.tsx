import React, { useState } from 'react';
import { Upload, Plus, Trash2, Download } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

interface DataInputProps {
  onDataLoad: (data: any[]) => void;
  columns: string[];
  dataType?: 'numerical' | 'mixed';
}

const DataInput: React.FC<DataInputProps> = ({ onDataLoad, columns, dataType = 'numerical' }) => {
  const [activeTab, setActiveTab] = useState<'manual' | 'simulate' | 'upload'>('simulate');
  const [manualData, setManualData] = useState<any[]>([{}]);
  const [simulateCount, setSimulateCount] = useState(50);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    reader.onload = (e) => {
      const content = e.target?.result;

      if (fileExtension === 'csv') {
        Papa.parse(content as string, {
          header: true,
          dynamicTyping: true,
          complete: (results) => {
            onDataLoad(results.data.filter((row: any) => Object.values(row).some((v) => v !== null && v !== '')));
          },
        });
      } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
        const workbook = XLSX.read(content, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        onDataLoad(jsonData);
      }
    };

    if (fileExtension === 'csv') {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  };

  const generateSimulatedData = () => {
    const count = Math.min(Math.max(simulateCount, 10), 500);
    const data = [];
    const isKNN = columns.includes('Label');

    for (let i = 0; i < count; i++) {
      const row: any = {};
      columns.forEach((col) => {
        if (col === 'Label') {
          row[col] = Math.floor(Math.random() * 3); // Simulate 3 classes for KNN
        } else {
          row[col] = Math.random() * 100;
        }
      });
      data.push(row);
    }

    onDataLoad(data);
  };

  const handleManualSubmit = () => {
    const validData = manualData.filter((row) =>
      columns.every((col) => row[col] !== undefined && row[col] !== '')
    );
    if (validData.length > 0) {
      onDataLoad(validData);
    }
  };

  const addManualRow = () => {
    setManualData([...manualData, {}]);
  };

  const removeManualRow = (index: number) => {
    setManualData(manualData.filter((_, i) => i !== index));
  };

  const updateManualData = (index: number, column: string, value: string) => {
    const newData = [...manualData];
    const isLabel = column === 'Label';
    newData[index][column] = isLabel ? parseInt(value) || 0 : parseFloat(value) || 0;
    setManualData(newData);
  };

  const downloadTemplate = () => {
    const template = [columns.reduce((acc, col) => ({ ...acc, [col]: '' }), {})];
    const csv = Papa.unparse(template);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template.csv';
    a.click();
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Input Data</h3>

      <div className="flex space-x-2 mb-4 border-b">
        <button
          onClick={() => setActiveTab('simulate')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'simulate'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Simulasi Data
        </button>
        <button
          onClick={() => setActiveTab('manual')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'manual'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Input Manual
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'upload'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Unggah File
        </button>
      </div>

      {activeTab === 'simulate' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Jumlah Data (10-500)
            </label>
            <input
              type="number"
              min="10"
              max="500"
              value={simulateCount}
              onChange={(e) => setSimulateCount(parseInt(e.target.value) || 10)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={generateSimulatedData}
            className="w-full bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
          >
            Buat Data Simulasi
          </button>
        </div>
      )}

      {activeTab === 'manual' && (
        <div className="space-y-4">
          <div className="max-h-96 overflow-y-auto">
            {manualData.map((row, index) => (
              <div key={index} className="flex items-center space-x-2 mb-2">
                {columns.map((col) => (
                  <input
                    key={col}
                    type="number"
                    placeholder={col}
                    value={row[col] || ''}
                    onChange={(e) => updateManualData(index, col, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500"
                  />
                ))}
                <button
                  onClick={() => removeManualRow(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={addManualRow}
              className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors flex items-center justify-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Baris</span>
            </button>
            <button
              onClick={handleManualSubmit}
              className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
            >
              Gunakan Data Ini
            </button>
          </div>
        </div>
      )}

      {activeTab === 'upload' && (
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <label className="cursor-pointer">
              <span className="text-indigo-600 hover:text-indigo-700 font-medium">
                Unggah file CSV atau Excel
              </span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <p className="text-sm text-gray-500 mt-2">File CSV, XLSX, atau XLS diterima</p>
          </div>
          <button
            onClick={downloadTemplate}
            className="w-full bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors flex items-center justify-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Unduh Template</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default DataInput;
