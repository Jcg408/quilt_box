import { useEffect, useState } from "react";

export function useBoardImageCache(urls = []) {
  const [imageCache, setImageCache] = useState({});

  useEffect(() => {
    const uniqueUrls = Array.from(new Set(urls.filter(Boolean)));

    uniqueUrls.forEach((url) => {
      if (imageCache[url] !== undefined) return;

      const image = new window.Image();
      image.crossOrigin = "anonymous";
      image.src = url;

      image.onload = () => {
        setImageCache((current) => ({ ...current, [url]: image }));
      };

      image.onerror = () => {
        setImageCache((current) => ({ ...current, [url]: null }));
      };
    });
  }, [urls, imageCache]);

  return imageCache;
}
