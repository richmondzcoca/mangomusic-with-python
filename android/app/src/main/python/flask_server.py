from flask import Flask, request, jsonify
import threading
import yt_dlp

app = Flask(__name__)

@app.route("/getInfo", methods=["GET"])
def get_info():
    url = request.args.get("url")
    if not url:
        return jsonify({"error": "Missing URL"}), 400

    try:
        ydl_opts = {"quiet": True, "skip_download": True}
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            return jsonify({
                "title": info.get("title"),
                "url": info.get("url"),
                "formats": info.get("formats")
            })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def run_server():
    app.run(host="0.0.0.0", port=5000, debug=False, use_reloader=False)

def start_server():
    thread = threading.Thread(target=run_server, daemon=True)
    thread.start()
    return True

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)