import os
import subprocess
import sys

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SRC = r"D:\软件\剪映\video\QQ20261201-165342-HD.mp4"
OUT = r"C:\Users\ASUS\Documents\deepseek-harness\default-workspace\desktop-pet\video-plan"
TMP = os.path.join(OUT, "tmp")
os.makedirs(TMP, exist_ok=True)

W, H = 1920, 1200
FPS = 60
FONT = r"C:\Windows\Fonts\msyhbd.ttc"
FONT_R = r"C:\Windows\Fonts\msyh.ttc"

TITLE_DUR = 5
END_DUR = 6

# (源入点秒, 源出点秒, 速度) —— 出点按目标时长反推
SEGMENTS = [
    (52, 58, 1.0),     # 1 桌宠出现
    (70, 76, 1.0),     # 2 右键菜单
    (90, 104, 1.5),    # 3 状态页
    (112, 130, 1.5),   # 4 互动
    (142, 166, 1.5),   # 5 商店
    (172, 196, 1.5),   # 6 换模型
    (204, 246, 1.8),   # 7 详细
    (252, 288, 1.5),   # 8 等级预览
    (292, 330, 2.0),   # 9 编辑器物品
    (332, 370, 2.0),   # 10 编辑器配色
    (372, 400, 2.0),   # 11 设置/MOD
    (580, 610, 2.0),   # 12 编辑器补拍
    (675, 700, 2.0),   # 13 DeepSeek 用量
    (720, 748, 2.0),   # 14 API 文档
    (820, 858, 1.5),   # 15 对话
    (862, 890, 1.0),   # 16 数值反馈
    (910, 938, 2.0),   # 17 世界观
    (965, 998, 1.5),   # 18 资料库
    (1020, 1050, 1.5), # 19 音乐/图库
    (1065, 1080, 1.0), # 20 桌面全景
]

# 字幕：(所属片段序号或 'title'/'end', 片段内起, 片段内止, 文本)
SUBS = [
    ("title", 0.4, 4.6, "小钠 · 化学元素拟人桌宠"),
    (1, 0.3, 5.6, "钠（Na）的拟人，住在你的 Windows 桌面上"),
    (2, 0.2, 3.4, "右键弹出底栏：投喂 / 面板 / 互动 / 商店 / 图库 / 设置"),
    (3, 0.3, 4.3, "六条状态，全部是化学化的写法"),
    (3, 4.4, 8.4, "饱食度 · 石蜡油 · 电子数 · 氧化度 · 心情 · 亲和度"),
    (4, 0.3, 5.3, "任务解锁等级跨度很大，倍率可以自己调"),
    (4, 5.4, 11.0, "越肝越赚，但状态掉得也越快"),
    (5, 0.3, 5.3, "商店里有每日特价和每日礼包"),
    (6, 0.3, 5.3, "也可以导入自己的 Live2D 模型"),
    (6, 5.4, 10.6, "切过去就是普通桌宠的文案与图标"),
    (7, 0.3, 5.3, "详细面板：每一件物品的使用记录"),
    (7, 5.4, 11.3, "没做过的也显示 0，方便查漏"),
    (7, 11.4, 17.3, "成就、日志、生日，都在这一页"),
    (8, 0.3, 5.3, "等级 = 元素周期表"),
    (8, 5.4, 11.0, "118 个元素、电子排布、每个元素一句特征"),
    (8, 11.1, 16.0, "超 118 级后从 1H 重新循环"),
    (9, 0.3, 6.3, "编辑器：改名字、改图标、改价格、改解锁等级"),
    (9, 6.4, 12.0, "化学风与普通风各存一份，互不覆盖"),
    (10, 0.3, 6.3, "周期表配色可以点格子取色"),
    (10, 6.4, 12.6, "改完变「自定义」，另存命名后才会保留"),
    (11, 0.3, 5.3, "MOD 用 JSON 就能加物品和活动"),
    (11, 5.4, 10.6, "设置里还有存档、生日、歌词浮窗"),
    (12, 0.3, 5.3, "每个等级都能自己写描述"),
    (12, 5.4, 10.6, "点格子右上角就能选中该元素"),
    (13, 0.3, 5.3, "接上任意 OpenAI 兼容接口"),
    (13, 5.4, 10.3, "这里是 DeepSeek 的用量页"),
    (14, 0.3, 5.3, "官方文档也写明兼容 OpenAI SDK"),
    (14, 5.4, 10.3, "所以填 baseURL 和模型名就能用"),
    (15, 0.3, 6.3, "对话支持流式输出"),
    (15, 6.4, 14.6, "还有 🎲 预设对话：点一下直接掷骰子"),
    (16, 0.3, 6.3, "状态好更容易加成，状态差更容易翻车"),
    (16, 6.4, 13.6, "反馈会显示具体数值"),
    (17, 0.3, 6.3, "知识库来自你拖进来的文档"),
    (17, 6.4, 13.6, "聊天时会自动检索注入"),
    (18, 0.3, 6.3, "照片、文件、知识库，统一在资料库管理"),
    (18, 6.4, 13.0, "独立的拖拽区，方便整理"),
    (19, 0.3, 6.3, "本地音乐 + 歌词浮窗"),
    (19, 6.4, 12.6, "切存档不影响歌单"),
    ("end", 0.3, 3.4, "开源 · 免费 · Windows 桌面宠物"),
    ("end", 3.5, 5.7, "github.com/Tian-XiaRi/SodiumPet"),
]


def run(args):
    p = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    if p.returncode != 0:
        print("FAILED:", " ".join(args)[:400])
        print(p.stdout.decode("utf-8", "ignore")[-3000:])
        sys.exit(1)


def make_card(name, title, sub, foot=""):
    img = Image.new("RGB", (W, H), (12, 16, 24))
    d = ImageDraw.Draw(img)
    for y in range(H):
        k = y / H
        d.line([(0, y), (W, y)], fill=(int(10 + 18 * k), int(14 + 20 * k), int(22 + 30 * k)))
    f1 = ImageFont.truetype(FONT, 104)
    f2 = ImageFont.truetype(FONT_R, 44)
    f3 = ImageFont.truetype(FONT_R, 32)
    tw = d.textlength(title, font=f1)
    d.text(((W - tw) / 2, 380), title, font=f1, fill=(255, 240, 200))
    if sub:
        sw = d.textlength(sub, font=f2)
        d.text(((W - sw) / 2, 540), sub, font=f2, fill=(190, 205, 225))
    if foot:
        fw = d.textlength(foot, font=f3)
        d.text(((W - fw) / 2, 640), foot, font=f3, fill=(120, 170, 220))
    path = os.path.join(TMP, name)
    img.save(path)
    return path


def main():
    title = make_card("card_title.png", "小钠 · 化学元素拟人桌宠", "Live2D · 经济任务 · 音乐 · AI 对话 · MOD")
    end = make_card(
        "card_end.png",
        "开源 · 免费 · Windows",
        "一个会饿、会累、会被氧化的桌面伙伴",
        "github.com/Tian-XiaRi/SodiumPet",
    )

    parts = []
    starts = {}  # 片段序号 -> 成片起点
    t = 0.0

    p0 = os.path.join(TMP, "p00.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-loop", "1", "-t", str(TITLE_DUR), "-i", title,
         "-vf", f"scale={W}:{H},format=yuv420p,fps={FPS}",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-an", p0])
    parts.append(p0)
    starts["title"] = 0.0
    t += TITLE_DUR

    for i, (a, b, sp) in enumerate(SEGMENTS, start=1):
        out = os.path.join(TMP, f"p{i:02d}.mp4")
        dur = (b - a) / sp
        pts = f"setpts=(PTS-STARTPTS)/{sp}" if sp != 1.0 else "setpts=PTS-STARTPTS"
        run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
             "-ss", str(a), "-to", str(b), "-i", SRC,
             "-vf", f"scale={W}:{H}:flags=lanczos,{pts},fps={FPS},format=yuv420p",
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-an", out])
        parts.append(out)
        starts[i] = t
        t += dur
        print(f"segment {i} dur={dur:.2f} start={starts[i]:.2f}", flush=True)

    pe = os.path.join(TMP, "p99.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-loop", "1", "-t", str(END_DUR), "-i", end,
         "-vf", f"scale={W}:{H},format=yuv420p,fps={FPS}",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-an", pe])
    parts.append(pe)
    starts["end"] = t
    t += END_DUR
    total = t
    print("total", total, flush=True)

    lst = os.path.join(TMP, "list.txt")
    with open(lst, "w", encoding="utf-8") as f:
        for p in parts:
            f.write("file '" + p.replace("\\", "/") + "'\n")
    rough = os.path.join(OUT, "小钠介绍_粗剪.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-f", "concat", "-safe", "0", "-i", lst,
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
         "-vf", f"fps={FPS},fade=t=in:st=0:d=0.5",
         "-an", rough])
    print("rough done", flush=True)

    def ts(x):
        h = int(x // 3600)
        m = int(x % 3600 // 60)
        s = x % 60
        return f"{h}:{m:02d}:{s:05.2f}"

    ass = [
        "[Script Info]", "ScriptType: v4.00+",
        f"PlayResX: {W}", f"PlayResY: {H}",
        "WrapStyle: 0", "ScaledBorderAndShadow: yes", "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: Caption,Microsoft YaHei,56,&H00F5F0E8,&H00F5F0E8,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,3,1,2,120,120,80,1",
        "", "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    for seg, s0, s1, text in SUBS:
        base = starts.get(seg, 0.0)
        ass.append(f"Dialogue: 0,{ts(base + s0)},{ts(base + s1)},Caption,,0,0,0,,{text}")
    ass_path = os.path.join(OUT, "字幕_成片.ass")
    with open(ass_path, "w", encoding="utf-8-sig") as f:
        f.write("\n".join(ass))

    esc = ass_path.replace("\\", "/").replace(":", "\\:")
    final = os.path.join(OUT, "小钠介绍_字幕版.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-i", rough, "-vf", f"subtitles='{esc}'",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-an", final])
    print("final done", flush=True)


if __name__ == "__main__":
    main()
