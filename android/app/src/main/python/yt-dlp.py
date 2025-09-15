import sys
import json
from yt_dlp import YoutubeDL

def get_url(url: str) -> str:
    ydl_opts = {
        'quiet': True,
        'skip_download': True,
        # 'format': 'best'  # ensure best quality single stream
    }
    with YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)

        result = {
            "url": info.get("url") if "url" in info else None,
        }

        return json.dumps(result, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python hello.py <video_url>")
        sys.exit(1)

    video_url = sys.argv[1]
    print(get_url(video_url))
