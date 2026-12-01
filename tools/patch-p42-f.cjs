const fs = require('fs')
const p = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/music/Music.tsx'
let c = fs.readFileSync(p, 'utf8')

function rep(from, to) {
  if (!c.includes(from)) {
    console.log('MISS ::', from.slice(0, 70).replace(/\n/g, '\\n'))
    return
  }
  c = c.replace(from, to)
}

rep(
  "  const [base, setBase] = useState('')",
  `  const [base, setBase] = useState('')
  const [volume, setVolume] = useState(0.8)
  const [playlist, setPlaylist] = useState<Track[]>([])
  const [myOnly, setMyOnly] = useState(false)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})`
)

rep(
  `    void api()?.getMusicBase().then(setBase)`,
  `    void api()?.getMusicBase().then(setBase)
    void api()?.getMusicPlaylist().then(setPlaylist)`
)

// 音量随状态写入 audio
rep(
  `  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])`,
  `  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume, current?.file])

  const groups = useMemo(() => {
    const map = new Map<string, Track[]>()
    const src = myOnly ? playlist : tracks
    for (const t of src) {
      const dir = t.file.includes('/') ? t.file.slice(0, t.file.lastIndexOf('/')) : '（根目录）'
      const arr = map.get(dir) ?? []
      arr.push(t)
      map.set(dir, arr)
    }
    return Array.from(map.entries())
  }, [tracks, playlist, myOnly])`
)

rep(
  "  const current = tracks[idx]",
  "  const current = tracks[idx]\n  const inMyList = (file: string): boolean => playlist.some((t) => t.file === file)"
)

// 音量滑杆：放在控制区之后
rep(
  `          <div className="music-progress">`,
  `          <div className="music-volume">
            <span>🔊</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
            />
          </div>

          <div className="music-progress">`
)

// 播放列表：分组 + 我的列表
rep(
  `        <aside className="music-list">
          <div className="music-list-head">播放列表</div>
          <div className="list">
            {tracks.length === 0 && <div className="empty">这个文件夹里没有音频文件</div>}
            {tracks.map((t, i) => (
              <button
                key={t.file}
                className={'row music-row' + (i === idx ? ' on' : '')}
                onClick={() => playTrack(i)}
              >
                <span className="music-row-idx">{i + 1}</span>
                <span className="music-row-name">{t.name}</span>
              </button>
            ))}
          </div>
        </aside>`,
  `        <aside className="music-list">
          <div className="music-list-head">
            <span>{myOnly ? '我的列表' : '播放列表'}</span>
            <button className="mini" onClick={() => setMyOnly(!myOnly)}>
              {myOnly ? '全部歌曲' : '我的列表(' + playlist.length + ')'}
            </button>
          </div>
          <div className="list">
            {(myOnly ? playlist : tracks).length === 0 && (
              <div className="empty">
                {myOnly ? '还没有收藏歌曲（点歌曲右边的 ☆）' : '这个文件夹里没有音频文件'}
              </div>
            )}
            {groups.map(([dirName, list]) => (
              <div className="music-group" key={dirName}>
                <button
                  className="music-group-head"
                  onClick={() =>
                    setCollapsed((s) => ({ ...s, [dirName]: !s[dirName] }))
                  }
                >
                  <span className="music-group-arrow">{collapsed[dirName] ? '▸' : '▾'}</span>
                  {dirName}
                  <span className="music-group-count">{list.length}</span>
                </button>
                {!collapsed[dirName] &&
                  list.map((t) => {
                    const realIdx = tracks.findIndex((x) => x.file === t.file)
                    return (
                      <div
                        key={t.file}
                        className={'row music-row' + (realIdx === idx ? ' on' : '')}
                      >
                        <span
                          className="music-row-name"
                          onClick={() => {
                            if (realIdx >= 0) playTrack(realIdx)
                          }}
                        >
                          {t.name}
                        </span>
                        <button
                          className="icon-btn small"
                          title={inMyList(t.file) ? '从我的列表移除' : '加入我的列表'}
                          onClick={() => {
                            if (inMyList(t.file)) {
                              void api()?.removeMusicPlaylist(t.file).then(setPlaylist)
                            } else {
                              void api()?.addMusicPlaylist({ name: t.name, file: t.file }).then(setPlaylist)
                            }
                          }}
                        >
                          {inMyList(t.file) ? '★' : '☆'}
                        </button>
                      </div>
                    )
                  })}
              </div>
            ))}
          </div>
        </aside>`
)

fs.writeFileSync(p, c, 'utf8')
console.log('music ui patched')
