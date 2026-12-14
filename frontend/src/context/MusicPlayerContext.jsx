
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
    Play, Pause, SkipBack, SkipForward, Volume2, Music2
} from "lucide-react";

const MusicPlayerContext = createContext(null);
const SERVER_URL = "http://127.0.0.1:5000";

export function MusicPlayerProvider({ children }) {
    const [currentSong, setCurrentSong] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [queue, setQueue] = useState([]);
    const audioRef = useRef(null);

    const playSong = (song, songQueue = []) => {
        setQueue(songQueue.length ? songQueue : [song]);
        setCurrentSong(song);
        setIsPlaying(true);
    };

    const nextSong = () => {
        if (!queue.length) return;

        const index = queue.findIndex(
            song => song.id === currentSong?.id
        );

        setCurrentSong(queue[(index + 1) % queue.length]);
        setIsPlaying(true);
    };

    const previousSong = () => {
        if (!queue.length) return;

        const index = queue.findIndex(
            song => song.id === currentSong?.id
        );

        setCurrentSong(
            queue[(index - 1 + queue.length) % queue.length]
        );
        setIsPlaying(true);
    };

    const togglePlay = () => {
        if (currentSong) {
            setIsPlaying(prev => !prev);
        }
    };

    const audioUrl = currentSong?.audio_url
        ? `${SERVER_URL}${currentSong.audio_url}`
        : undefined;

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !currentSong) return;

        if (isPlaying) {
            audio.play().catch(err => {
                console.error("Audio playback failed:", err);
                setIsPlaying(false);
            });
        } else {
            audio.pause();
        }
    }, [currentSong, isPlaying]);

    return (
        <MusicPlayerContext.Provider
            value={{
                currentSong,
                isPlaying,
                playSong,
                nextSong,
                previousSong,
                togglePlay
            }}
        >
            {children}

            <footer className="fixed bottom-0 left-0 right-0 z-50 bg-[#202029] border-t border-gray-700 p-4 text-white">
                <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-4">

                    <div className="flex items-center gap-3 min-w-0">
                        {currentSong?.cover_url ? (
                            <img
                                src={`${SERVER_URL}${currentSong.cover_url}`}
                                alt={currentSong.title}
                                className="w-12 h-12 rounded-lg object-cover shrink-0"
                            />
                        ) : (
                            <div className="bg-purple-700 w-12 h-12 rounded-lg flex items-center justify-center shrink-0">
                                <Music2 />
                            </div>
                        )}

                        <div className="min-w-0">
                            <p className="font-semibold truncate">
                                {currentSong?.title || "No song selected"}
                            </p>
                            <p className="text-gray-400 text-sm truncate">
                                {currentSong?.artist || "Select a song"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={previousSong}
                            disabled={!currentSong}
                        >
                            <SkipBack />
                        </button>

                        <button
                            onClick={togglePlay}
                            disabled={!currentSong}
                            className="bg-white text-black p-3 rounded-full"
                        >
                            {isPlaying ? <Pause /> : <Play />}
                        </button>

                        <button
                            onClick={nextSong}
                            disabled={!currentSong}
                        >
                            <SkipForward />
                        </button>
                    </div>

                    <div className="hidden md:flex items-center gap-2 text-gray-400">
                        <Volume2 size={20} />
                        <input
                            type="range"
                            min="0"
                            max="100"
                            defaultValue="70"
                            onChange={e => {
                                if (audioRef.current) {
                                    audioRef.current.volume =
                                        Number(e.target.value) / 100;
                                }
                            }}
                        />
                    </div>
                </div>

                <audio
                    ref={audioRef}
                    src={audioUrl}
                    onEnded={nextSong}
                />
            </footer>
        </MusicPlayerContext.Provider>
    );
}

export function useMusicPlayer() {
    const context = useContext(MusicPlayerContext);

    if (!context) {
        throw new Error(
            "useMusicPlayer must be used inside MusicPlayerProvider"
        );
    }

    return context;
}
