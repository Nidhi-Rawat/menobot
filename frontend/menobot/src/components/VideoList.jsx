function VideoList({ videos }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {videos.map((video) => (
        <li key={video.url}>
          <a
            href={video.url}
            target="_blank"
            rel="noreferrer"
            className="block h-full rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-rose-200 hover:bg-rose-50"
          >
            <span className="text-sm font-semibold text-slate-900">{video.title}</span>
            <span className="mt-1 block text-sm text-slate-600">
              {video.channel}, {video.minutes} min, opens YouTube
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export default VideoList
