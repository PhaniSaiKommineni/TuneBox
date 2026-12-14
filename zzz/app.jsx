import { useState } from "react";
import {
  Home, Compass, Heart, ListMusic, Search,
  Play, Pause, SkipBack, SkipForward,
  Volume2, Music2, Plus
} from 'lucide-react'

const songs = [
  { id: 1, title: 'Blinding Lights', artist: 'The Weeknd', color: 'bg-purple-700', duration: '3:20' },
  { id: 2, title: 'Shape of You', artist: 'Ed Sheeran', color: 'bg-orange-700', duration: '3:53' },
  { id: 3, title: 'Starboy', artist: 'The Weeknd', color: 'bg-blue-700', duration: '3:50' },
  { id: 4, title: 'Perfect', artist: 'Ed Sheeran', color: 'bg-rose-700', duration: '4:23' },
  { id: 5, title: 'Levitating', artist: 'Dua Lipa', color: 'bg-pink-700', duration: '3:23' },
]

function App(){
  const [currentSong, setCurrentSong] = useState(songs[0])
  const [isPlaying, setIsplaying] = useState(false)
  const [search, setSearch] = useState("")

  const filteredSongs = songs.filter(songs =>
    `${songs.title} ${songs.artist}`.toLowerCase().includes(search.toLowerCase())
  )

  function nextSong(){
    const index = songs.findIndex(song => song.id === currentSong.id)
    setCurrentSong(songs[(index + 1) % songs.length])
    setIsplaying(true)
  }

  function previousSong(){
    const index = songs.findIndex(song => song.id === currentSong.id)
    setCurrentSong(songs[(index - 1 + songs.length) % songs.length])
    setIsplaying(true)
  }

  return (
    <div className="min-h-screen bg-[#101014] text-white flex flex-col md:flex-row">

      {/* Sidebar */}
      <aside className="w-full md:w-60 bg-[#18181f] p-6 md:min-h-screen">
        <h1 className="text-3xl font-bold text-purple-400 mb-10">
          <Music2 className="inline mr-2" />
          TuneBox
        </h1>

        <p className="text-gray-500 text-xs uppercase mb-4">
          Menu
        </p>

        <nav className="space-y-3">
          <button className="flex items-center gap-3 w-full bg-purple-600 p-3 rounded-xl">
            <Home size={20} /> Home
          </button>

          <button className="flex items-center gap-3 w-full p-3 text-gray-400 hover:text-white">
            <Compass size={20} /> Explore
          </button>

          <button className="flex items-center gap-3 w-full p-3 text-gray-400 hover:text-white">
            <Heart size={20} /> Favourites
          </button>

          <button className="flex items-center gap-3 w-full p-3 text-gray-400 hover:text-white">
            <ListMusic size={20} /> Playlists
          </button>
        </nav>

        <div className="mt-12">
          <p className="text-gray-500 text-xs uppercase mb-4">
            Your library
          </p>
          <button className="flex items-center gap-3 text-gray-400 hover:text-white">
            <Plus size={20} /> Create playlist
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-5 md:p-8 pb-32">

        <header className="flex flex-col md:flex-row gap-4 justify-between md:items-center mb-10">
          <div>
            <p className="text-gray-400">Welcome back!</p>
            <h2 className="text-3xl font-bold mt-1">
              Discover your music
            </h2>
          </div>

          <div className="flex items-center bg-[#22222b] rounded-xl px-4 py-3 md:w-80">
            <Search className="text-gray-400" size={20} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search songs or artists..."
              className="bg-transparent outline-none ml-3 w-full text-white"
            />
          </div>
        </header>

        {/* Featured section */}
        <section className="mb-10">
          <div className="rounded-3xl p-8 md:p-12 bg-linear-to-r from-purple-900 to-indigo-700">
            <p className="text-purple-200 uppercase text-sm tracking-widest">
              Your music destination
            </p>
            <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-4">
              Feel every beat.
            </h2>
            <p className="text-purple-100 mb-7">
              Discover music that matches your mood.
            </p>
            <button
              onClick={() => {
                setCurrentSong(songs[0])
                setIsPlaying(true)
              }}
              className="bg-white text-purple-900 px-7 py-3 rounded-full font-bold hover:bg-purple-100"
            >
              <Play size={18} className="inline mr-2" />
              Start listening
            </button>
          </div>
        </section>

        {/* Song list */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Popular songs</h2>
            <span className="text-gray-400 text-sm">
              {filteredSongs.length} songs
            </span>
          </div>

          <div className="space-y-3">
            {filteredSongs.map(song => (
              <div
                key={song.id}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#22222b] transition"
              >
                <div className={`${song.color} w-14 h-14 rounded-lg flex items-center justify-center`}>
                  <Music2 size={25} />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">
                    {song.title}
                  </h3>
                  <p className="text-sm text-gray-400">
                    {song.artist}
                  </p>
                </div>

                <span className="text-gray-400 text-sm">
                  {song.duration}
                </span>

                <button
                  onClick={() => {
                    if (currentSong.id === song.id) {
                      setIsPlaying(!isPlaying)
                    } else {
                      setCurrentSong(song)
                      setIsPlaying(true)
                    }
                  }}
                  className="p-3 bg-purple-600 rounded-full hover:bg-purple-500"
                >
                  {currentSong.id === song.id && isPlaying
                    ? <Pause size={17} />
                    : <Play size={17} />}
                </button>
              </div>
            ))}

            {filteredSongs.length === 0 && (
              <p className="text-gray-400 py-8 text-center">
                No songs found.
              </p>
            )}
          </div>
        </section>
      </main>

      {/* Music player */}
      <footer className="fixed bottom-0 left-0 w-full bg-[#202029] border-t border-gray-700 p-4">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-4">

          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-purple-700 w-12 h-12 rounded-lg flex items-center justify-center shrink-0">
              <Music2 />
            </div>
            <div className="min-w-0">
              <p className="font-semibold truncate">{currentSong.title}</p>
              <p className="text-gray-400 text-sm">{currentSong.artist}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={previousSong}>
              <SkipBack />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="bg-white text-black p-3 rounded-full"
            >
              {isPlaying ? <Pause /> : <Play />}
            </button>

            <button onClick={nextSong}>
              <SkipForward />
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 text-gray-400">
            <Volume2 size={20} />
            <input type="range" min="0" max="100" defaultValue="70" />
          </div>

        </div>
      </footer>
    </div>
  )
}

export default App