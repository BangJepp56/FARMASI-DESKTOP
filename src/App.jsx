import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import QueuePanel from './components/QueuePanel';

const socket = io('http://localhost:3001');

function App() {
  const [queueState, setQueueState] = useState({
    racikan: { current: 1, limit: 999 },
    nonRacikan: { current: 1, limit: 999 }
  });

  useEffect(() => {
    socket.on('initialState', (state) => {
      setQueueState(state);
    });

    socket.on('updateDisplay', ({ data }) => {
      setQueueState(data);
    });

    return () => {
      socket.off('initialState');
      socket.off('updateDisplay');
    };
  }, []);

  const handleNext = (type) => {
    socket.emit('nextQueue', { type });
  };

  const handleRepeat = (type) => {
    socket.emit('repeatQueue', { type });
  };

  const handleReset = (type) => {
    if (confirm(`Reset antrian ${type === 'racikan' ? 'Obat Racikan' : 'Obat Non Racikan'} ke nomor 1?`)) {
      socket.emit('resetQueue', { type });
    }
  };

  const handleSet = (type, current, limit) => {
    socket.emit('setQueue', { type, current, limit });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-green-600 text-white p-6 rounded-lg mb-8 text-center">
          <h1 className="text-3xl font-bold">SISTEM ANTRIAN FARMASI</h1>
          <p className="text-xl mt-2">RSIA PRIMA QONITA</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <QueuePanel
            title="Obat Racikan"
            type="racikan"
            letter="A"
            current={queueState.racikan.current}
            limit={queueState.racikan.limit}
            onNext={handleNext}
            onRepeat={handleRepeat}
            onReset={handleReset}
            onSet={handleSet}
          />
          <QueuePanel
            title="Obat Non Racikan"
            type="nonRacikan"
            letter="B"
            current={queueState.nonRacikan.current}
            limit={queueState.nonRacikan.limit}
            onNext={handleNext}
            onRepeat={handleRepeat}
            onReset={handleReset}
            onSet={handleSet}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
