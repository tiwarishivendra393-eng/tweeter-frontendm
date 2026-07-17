import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as feedApi from "../../api/feed.api";

export default function RightSidebar({ activeTopic = "" }) {
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [news, setNews] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trendingRes, newsRes] = await Promise.all([
          feedApi.getTrending(),
          feedApi.getNews(),
        ]);
        setTrending(trendingRes.data.trending);
        setNews(newsRes.data.news);
      } catch {
        // sidebar is non-critical; fail silently
      }
    };
    fetchData();
  }, []);

  const handleTrendingClick = (topic) => {
    navigate(`/?topic=${encodeURIComponent(topic)}`);
  };

  const handleNewsClick = (item) => {
    if (item.url) {
      window.open(item.url, "_blank", "noopener,noreferrer");
      return;
    }
    const query = encodeURIComponent(`${item.title} ${item.source}`.trim());
    window.open(`https://www.google.com/search?q=${query}`, "_blank", "noopener,noreferrer");
  };

  return (
    <aside className="hidden lg:block space-y-3 sticky top-[76px]">
      <div className="bg-cream-card rounded-xl border border-linkedin-border p-4 shadow-lg shadow-black/20">
        <h3 className="font-semibold text-sm mb-3 text-linkedin-text">Trending now</h3>
        <ul className="space-y-3">
          {trending.map((item, index) => {
            const isActive =
              activeTopic.toLowerCase() === item.topic.toLowerCase();
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleTrendingClick(item.topic)}
                  className={`text-left w-full -mx-2 px-2 py-1.5 rounded-lg transition-colors ${
                    isActive
                      ? "bg-cream-highlight"
                      : "hover:bg-cream-highlight"
                  }`}
                >
                  <p className="text-xs text-brown-muted">
                    {index + 1} · Trending
                  </p>
                  <p className="text-sm font-semibold text-linkedin-text">
                    {item.topic}
                  </p>
                  <p className="text-xs text-linkedin-muted">
                    {item.posts.toLocaleString()} posts
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="bg-cream-card rounded-xl border border-linkedin-border p-4 shadow-lg shadow-black/20">
        <h3 className="font-semibold text-sm mb-3 text-linkedin-text">LinkedIn News</h3>
        <ul className="space-y-3">
          {news.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleNewsClick(item)}
                className="text-left w-full hover:bg-cream-highlight -mx-2 px-2 py-1.5 rounded-lg transition-colors"
              >
                <p className="text-sm font-semibold text-linkedin-text line-clamp-2">
                  {item.title}
                </p>
                <p className="text-xs text-linkedin-muted mt-0.5">
                  {item.time} · {item.readers.toLocaleString()} readers
                </p>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="px-2">
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-linkedin-muted">
          {["About", "Accessibility", "Help", "Privacy", "Terms"].map(
            (link) => (
              <button key={link} type="button" className="hover:text-linkedin-blue hover:underline">
                {link}
              </button>
            )
          )}
        </div>
        <p className="text-[11px] text-linkedin-muted mt-2">
          LinkedIn Clone © 2026
        </p>
      </div>
    </aside>
  );
}
