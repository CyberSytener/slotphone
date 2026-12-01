"""Local launcher for the experimental Pocket Beasts preview, not a release."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    parser.add_argument('--no-browser', action='store_true')
    args = parser.parse_args()
    directory = Path(__file__).resolve().parent
    entry = directory / 'preview-grove-v3.html'
    if not entry.is_file():
        parser.exit(1, f'Preview missing: {entry}\n')
    handler = partial(SimpleHTTPRequestHandler, directory=str(directory))
    try:
        server = ThreadingHTTPServer(('127.0.0.1', args.port), handler)
    except OSError as exc:
        parser.exit(1, f'Cannot start local server: {exc}\nClose the existing server or use --port 8001 (separate browser saves).\n')
    with server:
        url = f'http://127.0.0.1:{server.server_port}/{entry.name}'
        print(f'Pocket Beasts preview: {url}\nKeep this window open. Ctrl+C stops the server.', flush=True)
        if not args.no_browser:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
