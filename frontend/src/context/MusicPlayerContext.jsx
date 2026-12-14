
import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState
} from "react";

import {
    Play,
    Pause,
    SkipBack,
    SkipForward,
    Volume2,
    Music2
} from "lucide-react";

const MusicPlayerContext = createContext(null);

const SERVER_URL = "http://127.0.0.1:5000";

// Convert seconds into MM:SS format
const formatTime = (time) => {
    if (!Number.isFinite(time) || time < 0) {
        return "0:00";
    }

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

export function MusicPlayerProvider({ children }) {

    const [currentSong, setCurrentSong] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [queue, setQueue] = useState([]);

    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const [volume, setVolume] = useState(() => {
        const savedVolume = localStorage.getItem("tunebox-volume");

        return savedVolume !== null
            ? Math.min(1, Math.max(0, Number(savedVolume)))
            : 0.7;
    });

    const audioRef = useRef(null);

    //Remember the volume 
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }

        localStorage.setItem("tunebox-volume", volume);
    }, [volume]);

    // Play selected song
    const playSong = (song, songQueue = []) => {
        setQueue(songQueue.length ? songQueue : [song]);
        setCurrentSong(song);
        setIsPlaying(true);
    };

    // Play next song
    const nextSong = () => {
        if (!queue.length) return;

        const index = queue.findIndex(
            song => song.id === currentSong?.id
        );

        setCurrentSong(queue[(index + 1) % queue.length]);
        setIsPlaying(true);
    };

    // Play previous song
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

    // Toggle play and pause
    const togglePlay = () => {
        if (currentSong) {
            setIsPlaying(prev => !prev);
        }
    };

    const audioUrl = currentSong?.audio_url
        ? `${SERVER_URL}${currentSong.audio_url}`
        : undefined;

    // Handle audio playback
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

    // Reset progress when a new song starts
    useEffect(() => {
        setCurrentTime(0);
        setDuration(0);
    }, [currentSong]);

    // Update current playback time
    const handleTimeUpdate = () => {
        const audio = audioRef.current;

        if (audio) {
            setCurrentTime(audio.currentTime);
        }
    };

    // Get song duration when audio loads
    const handleLoadedMetadata = () => {
        const audio = audioRef.current;

        if (audio) {
            setDuration(
                Number.isFinite(audio.duration) ? audio.duration : 0
            );
        }
    };

    // Seek to selected position
    const handleSeek = (e) => {
        const audio = audioRef.current;

        if (audio && duration > 0) {
            const newTime = Number(e.target.value);

            audio.currentTime = newTime;
            setCurrentTime(newTime);
        }
    };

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

            {/* Fixed Music Player */}
            <footer className="fixed bottom-0 left-0 right-0 z-50 bg-[#202029] border-t border-gray-700 px-4 py-3 text-white">

                <div className="max-w-screen-2xl mx-auto">

                    {/* Player Controls */}
                    <div className="flex items-center justify-between gap-4">

                        {/* Song Information */}
                        <div className="flex items-center gap-3 min-w-0 flex-1">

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

                        {/* Playback Buttons */}
                        <div className="flex items-center gap-4 shrink-0">

                            <button
                                onClick={previousSong}
                                disabled={!currentSong}
                                className="text-gray-300 hover:text-white disabled:opacity-30"
                                title="Previous song"
                            >
                                <SkipBack />
                            </button>

                            <button
                                onClick={togglePlay}
                                disabled={!currentSong}
                                className="bg-white text-black p-3 rounded-full hover:bg-gray-200 disabled:opacity-30"
                                title={isPlaying ? "Pause" : "Play"}
                            >
                                {isPlaying ? <Pause /> : <Play />}
                            </button>

                            <button
                                onClick={nextSong}
                                disabled={!currentSong}
                                className="text-gray-300 hover:text-white disabled:opacity-30"
                                title="Next song"
                            >
                                <SkipForward />
                            </button>

                        </div>

                        {/* Volume Control */}
                        <div className="hidden md:flex items-center gap-2 text-gray-400 flex-1 justify-end">

                            <Volume2 size={20} />

                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={volume * 100}
                                onChange={e => {
                                    setVolume(Number(e.target.value) / 100);
                                }}
                                className="w-24 accent-purple-500 cursor-pointer"
                                title="Volume"
                            />

                        </div>

                    </div>

                    {/* Music Progress Bar */}
                    <div className="flex items-center gap-3 mt-3">

                        <span className="text-xs text-gray-400 w-10 text-right tabular-nums">
                            {formatTime(currentTime)}
                        </span>

                        <input
                            type="range"
                            min="0"
                            max={duration || 0}
                            step="0.1"
                            value={Math.min(currentTime, duration || 0)}
                            onChange={handleSeek}
                            disabled={!currentSong || duration === 0}
                            className="flex-1 h-1 accent-purple-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                            title="Song progress"
                        />

                        <span className="text-xs text-gray-400 w-10 tabular-nums">
                            {formatTime(duration)}
                        </span>

                    </div>

                </div>

                {/* Audio Element */}
                <audio
                    ref={audioRef}
                    src={audioUrl}
                    preload="metadata"
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onDurationChange={handleLoadedMetadata}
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
