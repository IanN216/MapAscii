import { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/engine';
import { Play, Map as MapIcon, RefreshCw } from 'lucide-react';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [seed, setSeed] = useState<number>(Math.floor(Math.random() * 10000));
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const engine = new GameEngine(seed);
    engineRef.current = engine;
    
    // Auto start for simplicity, though the prompt has a Play button.
    // Let's defer init if not playing.
  }, []);

  const handlePlay = () => {
    if (!isPlaying && engineRef.current && containerRef.current) {
      engineRef.current.init(containerRef.current);
      setIsPlaying(true);
    }
  };

  const handleRegenerate = () => {
    if (engineRef.current && isPlaying) {
      engineRef.current.regenerate(seed);
    }
  };

  const toggleGlobalMap = () => {
    if (engineRef.current && isPlaying) {
      engineRef.current.toggleGlobalMap();
    }
  };

  return (
    <div className="w-full h-screen flex flex-col bg-gray-900 text-white">
      {/* Toolbar */}
      <div className="flex items-center gap-4 p-4 bg-gray-800 border-b border-gray-700 shadow-md">
        <h1 className="text-xl font-bold text-gray-200 mr-4">Dwarf-Like Map</h1>
        
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-400">Seed:</label>
          <input
            type="number"
            value={seed}
            onChange={(e) => setSeed(parseInt(e.target.value) || 0)}
            className="bg-gray-700 border border-gray-600 rounded px-2 py-1 w-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isPlaying}
          />
        </div>

        {!isPlaying ? (
          <button
            onClick={handlePlay}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-500 px-4 py-2 rounded font-semibold transition-colors"
          >
            <Play size={18} /> Play
          </button>
        ) : (
          <>
            <button
              onClick={handleRegenerate}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded font-semibold transition-colors"
            >
              <RefreshCw size={18} /> Regenerate
            </button>
            <button
              onClick={toggleGlobalMap}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded font-semibold transition-colors"
              title="Global Map (M)"
            >
              <MapIcon size={18} /> Global Map
            </button>
          </>
        )}
      </div>

      {/* Game Canvas Container */}
      <div className="flex-1 relative overflow-hidden" ref={containerRef}>
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-gray-500">
            Click Play to Start Game Engine
          </div>
        )}
      </div>
    </div>
  );
}
