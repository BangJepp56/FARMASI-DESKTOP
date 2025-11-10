import { useState, useEffect } from 'react';
import { Play, RotateCcw, RefreshCw, Settings } from 'lucide-react';

function QueuePanel({ title, type, letter, current, limit, onNext, onRepeat, onReset, onSet }) {
  const [showSettings, setShowSettings] = useState(false);
  const [inputCurrent, setInputCurrent] = useState('');
  const [inputLimit, setInputLimit] = useState('');
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  // Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      
      // Prioritas: Indonesia > Google Indonesia > fallback pertama
      const idVoice = availableVoices.find(v => v.lang.startsWith('id-ID') && v.name.includes('Google')) ||
                      availableVoices.find(v => v.lang.startsWith('id-ID')) ||
                      availableVoices.find(v => v.lang.startsWith('id')) ||
                      availableVoices[0];
      
      setSelectedVoice(idVoice);
    };

    loadVoices();
    
    // Beberapa browser membutuhkan event listener
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const speakQueue = (number) => {
    // Stop semua speech yang sedang berjalan
    window.speechSynthesis.cancel();
    
    // Tunggu sebentar untuk memastikan cancel selesai
    setTimeout(() => {
      const queueType = type === 'racikan' ? 'obat racikan' : 'non racikan';
      const text = `Nomor antrian ${number} ${letter}. ${queueType}. silahkan ke farmasi`;
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = 0.90; // Lebih lambat untuk kejelasan
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      // Gunakan voice yang sudah dipilih
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      
      // Error handling
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
      };
      
      utterance.onend = () => {
        console.log('Speech finished');
      };
      
      window.speechSynthesis.speak(utterance);
    }, 100);
  };

  const handleNext = () => {
    const nextNumber = current >= limit ? 0 : current + 1;
    
    onNext(type);
    
    // Delay sedikit untuk memastikan state sudah update
    setTimeout(() => {
      speakQueue(nextNumber);
    }, 150);
  };

  const handleRepeat = () => {
    if (current === 0) {
      alert('Belum ada nomor yang dipanggil');
      return;
    }
    
    onRepeat(type);
    
    setTimeout(() => {
      speakQueue(current);
    }, 150);
  };

  const handleReset = () => {
    const confirmReset = window.confirm('Yakin ingin reset antrian ke 0?');
    if (confirmReset) {
      window.speechSynthesis.cancel(); 
      onReset(type);
    }
  };

  const handleSaveSettings = () => {
    let newCurrent = undefined;
    let newLimit = undefined;

    if (inputCurrent !== '') {
      newCurrent = parseInt(inputCurrent);
      if (isNaN(newCurrent) || newCurrent < 0) {
        alert('Mohon masukkan angka yang valid untuk nomor sekarang (minimal 0)');
        return;
      }
    }

    if (inputLimit !== '') {
      newLimit = parseInt(inputLimit);
      if (isNaN(newLimit) || newLimit < 1) {
        alert('Mohon masukkan angka yang valid untuk batas (minimal 1)');
        return;
      }
    }

    // Validasi: nomor sekarang tidak boleh lebih besar dari batas
    const finalLimit = newLimit !== undefined ? newLimit : limit;
    const finalCurrent = newCurrent !== undefined ? newCurrent : current;
    
    if (finalCurrent > finalLimit) {
      alert('Nomor sekarang tidak boleh lebih besar dari batas maksimal');
      return;
    }

    // Jika user hanya isi salah satu, yang lain tetap pakai nilai saat ini
    onSet(type, newCurrent, newLimit);
    setShowSettings(false);
    setInputCurrent('');
    setInputLimit('');
  };

  const handleCancelSettings = () => {
    setShowSettings(false);
    setInputCurrent('');
    setInputLimit('');
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-center mb-6 text-green-700">
        {title}
      </h2>

      <div className="bg-green-600 rounded-2xl p-12 mb-6 flex items-center justify-center">
        <span className="text-9xl font-bold text-white">
          {current === 0 ? '-' : `${current}${letter}`}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <button
          onClick={handleNext}
          className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-lg flex items-center justify-center gap-2 font-semibold transition-colors"
        >
          <Play size={24} />
          Panggil Berikutnya
        </button>

        <button
          onClick={handleRepeat}
          disabled={current === 0}
          className={`${
            current === 0 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700'
          } text-white p-4 rounded-lg flex items-center justify-center gap-2 font-semibold transition-colors`}
        >
          <RotateCcw size={24} />
          Panggil Ulang
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={handleReset}
          className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-lg flex items-center justify-center gap-2 font-semibold transition-colors"
        >
          <RefreshCw size={24} />
          Reset ke 0
        </button>

        <button
          onClick={() => setShowSettings(!showSettings)}
          className="bg-gray-600 hover:bg-gray-700 text-white p-4 rounded-lg flex items-center justify-center gap-2 font-semibold transition-colors"
        >
          <Settings size={24} />
          Pengaturan
        </button>
      </div>

      {showSettings && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-3 text-gray-700">Pengaturan Antrian</h3>

          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Set Nomor Sekarang (0 = belum ada, kosongkan jika tidak ingin mengubah)
            </label>
            <input
              type="number"
              min="0"
              value={inputCurrent}
              onChange={(e) => setInputCurrent(e.target.value)}
              placeholder={`Saat ini: ${current}`}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Set Batas Maksimal (kosongkan jika tidak ingin mengubah)
            </label>
            <input
              type="number"
              min="1"
              value={inputLimit}
              onChange={(e) => setInputLimit(e.target.value)}
              placeholder={`Saat ini: ${limit}`}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
            <strong>Tips:</strong> Untuk reset ke 0, ketik 0 di "Set Nomor Sekarang" atau gunakan tombol "Reset ke 0"
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSaveSettings}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium transition-colors"
            >
              Simpan
            </button>
            <button
              onClick={handleCancelSettings}
              className="flex-1 bg-gray-400 hover:bg-gray-500 text-white py-2 rounded-lg font-medium transition-colors"
            >
              Batal
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default QueuePanel;