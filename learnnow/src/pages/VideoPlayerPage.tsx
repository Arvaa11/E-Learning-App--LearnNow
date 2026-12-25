import React, { useCallback, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Pause, Volume2, Maximize, Trash2, Edit2, Plus } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const formatTime = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export const VideoPlayerPage: React.FC = () => {
  const { videoId = 'lesson-1' } = useParams();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [noteInput, setNoteInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const { notes, addNote, updateNote, deleteNote } = useAppStore();
  const videoNotes = notes.filter((n) => n.videoId === videoId);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  }, []);

  const seekTo = useCallback((time: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = time;
    setCurrentTime(time);
  }, []);

  const handleSpeedChange = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    if (videoRef.current) videoRef.current.playbackRate = nextSpeed;
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen();
    else document.exitFullscreen();
  };

  const handleSaveNote = () => {
    if (!noteInput.trim()) return;
    if (editingId) {
      updateNote(editingId, noteInput.trim());
      setEditingId(null);
    } else {
      addNote(videoId, currentTime, noteInput.trim());
    }
    setNoteInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div ref={containerRef} className="rounded-2xl overflow-hidden bg-black shadow-xl">
          <video
            ref={videoRef}
            src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
            className="w-full aspect-video"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onClick={togglePlay}
          />
          <div className="bg-slate-900/95 text-white px-4 py-3 space-y-2">
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <button onClick={togglePlay} className="hover:text-emerald-400">
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <span className="tabular-nums text-xs text-slate-300">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
                <div className="flex items-center gap-1.5">
                  <Volume2 size={16} />
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setVolume(val);
                      if (videoRef.current) videoRef.current.volume = val;
                    }}
                    className="w-20 accent-emerald-500"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={speed}
                  onChange={(e) => handleSpeedChange(Number(e.target.value))}
                  className="bg-slate-800 rounded px-2 py-1 text-xs"
                >
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                    <option key={s} value={s}>{s}x</option>
                  ))}
                </select>
                <button onClick={handleFullscreen} className="hover:text-emerald-400">
                  <Maximize size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <aside className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col">
        <h2 className="font-semibold text-lg mb-3">Timestamped Notes</h2>
        <div className="flex gap-2 mb-4">
          <input
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder={`Note at ${formatTime(currentTime)}...`}
            className="flex-1 px-3 py-2 text-sm rounded-lg border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
          />
          <button onClick={handleSaveNote} className="px-3 py-2 rounded-lg bg-emerald-700 text-white">
            <Plus size={16} />
          </button>
        </div>
        <div className="space-y-3 overflow-y-auto flex-1">
          {videoNotes.map((note) => (
            <div key={note.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-1">
                <button
                  onClick={() => seekTo(note.timestamp)}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  {formatTime(note.timestamp)}
                </button>
                <div className="flex gap-2 text-slate-500">
                  <button onClick={() => { setEditingId(note.id); setNoteInput(note.content); }}>
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => deleteNote(note.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="text-sm">{note.content}</p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
};
