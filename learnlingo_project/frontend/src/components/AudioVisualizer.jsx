import React from 'react';

export const AudioVisualizer = ({ isRecording, isPlaying, volume = 0 }) => {
  // Generate 24 animated frequency bars
  const bars = Array.from({ length: 24 });

  return (
    <div className="flex items-center justify-center gap-1.5 h-16 w-full max-w-md mx-auto my-3 px-4">
      {bars.map((_, i) => {
        // Calculate dynamic height based on volume and index
        const waveFactor = Math.sin((i / 24) * Math.PI) * 1.2;
        let height = 8;

        if (isRecording) {
          const randomJitter = Math.sin(Date.now() / 150 + i) * 10;
          height = Math.max(8, Math.min(56, (volume * 0.6 * waveFactor) + randomJitter + 14));
        } else if (isPlaying) {
          const playbackWave = Math.sin((Date.now() / 200) + (i * 0.4)) * 20 + 24;
          height = Math.max(8, Math.min(52, playbackWave * waveFactor));
        }

        return (
          <div
            key={i}
            className="w-1.5 rounded-full transition-all duration-75"
            style={{
              height: `${height}px`,
              background: isRecording
                ? 'linear-gradient(180deg, #EC4899 0%, #8B5CF6 100%)'
                : isPlaying
                ? 'linear-gradient(180deg, #3B82F6 0%, #6366F1 100%)'
                : '#E2E8F0',
              boxShadow: isRecording
                ? '0 0 8px rgba(236, 72, 153, 0.4)'
                : isPlaying
                ? '0 0 8px rgba(99, 102, 241, 0.3)'
                : 'none'
            }}
          />
        );
      })}
    </div>
  );
};
