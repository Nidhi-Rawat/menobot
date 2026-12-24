function VideoList({ videos }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {videos.map((video) => (
        <li key={video.url}>
          <a
            href={video.url}
            target="_blank"
            rel="noreferrer"
            className="block h-full border border-muted p-4 hover:border-fg"
          >
            <span className="font-medium underline underline-offset-4">{video.title}</span>
            <span className="mt-1 block text-sm text-muted">
              {video.channel}, {video.minutes} min, opens YouTube
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export default VideoList
