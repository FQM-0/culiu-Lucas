import os
from pathlib import Path

from flask import Flask

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ.get("DATA_DIR", BASE_DIR / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)

# 静态站点：页面与资源都放在 static/ 下，通过站点根路径直接访问，
# 保持页面之间原本的相对链接不变。
app = Flask(__name__, static_folder=str(BASE_DIR / "static"), static_url_path="")


@app.get("/")
def index():
    return app.send_static_file("index.html")


@app.get("/healthz")
def healthz():
    return "ok", 200
