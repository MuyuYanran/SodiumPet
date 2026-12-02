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

TITLE_DUR = 5.0
END_DUR = 6.0

# (源起点, 目标时长, 速度)
SEGMENTS = [
    (52, 5, 1.0),
    (70, 6, 1.0),
    (90, 6, 1.5),
    (112, 8, 1.5),
    (142, 8, 1.5),
    (172, 6, 1.5),
    (204, 10, 1.8),
    (252, 8, 1.5),
    (292, 8, 2.0),
    (332, 8, 2.0),
    (372, 6, 2.0),
    (580, 6, 2.0),
    (675, 5, 2.0),
    (720, 5, 2.0),
    (820, 8, 1.5),
    (862, 4, 1.0),
    (910, 5, 2.0),
    (965, 6, 1.5),
    (1020, 6, 1.5),
    (1065, 8, 1.0),
]

SUBS = [
    ("title", 0.4, 4.6, "小钠 · 化学元素拟人桌宠"),
    (1, 0.3, 4.6, "钠（Na）的拟人，住在你的 Windows 桌面上"),
    (2, 0.2, 5.6, "右键弹出底栏：投喂 / 面板 / 互动 / 商店 / 图库 / 设置"),
    (3, 0.2, 2.9, "六条状态，全部是化学化的写法"),
    (3, 3.0, 5.8, "饱食度 · 石蜡油 · 电子数 · 氧化度"),
    (4, 0.2, 3.9, "任务解锁等级跨度很大，倍率可以自己调"),
    (4, 4.0, 7.8, "越肝越赚，但状态掉得也越快"),
    (5, 0.2, 3.9, "商店里有每日特价和每日礼包"),
    (5, 4.0, 7.8, "还有每日礼包"),
    (6, 0.2, 2.9, "也可以导入自己的 Live2D 模型"),
    (6, 3.0, 5.8, "切过去就是普通桌宠的文案"),
    (7, 0.2, 4.9, "详细面板：每一件物品的使用记录"),
    (7, 5.0, 9.8, "没做过的也显示 0；成就、日志、生日都在这里"),
    (8, 0.2, 3.9, "等级 = 元素周期表"),
    (8, 4.0, 7.8, "118 个元素、电子排布、每个元素一句特征"),
    (9, 0.2, 3.9, "编辑器：改名字、图标、价格、解锁等级"),
    (9, 4.0, 7.8, "化学风与普通风各存一份"),
    (10, 0.2, 3.9, "周期表配色可以点格子取色"),
    (10, 4.0, 7.8, "改完变「自定义」，另存命名后才会保留"),
    (11, 0.2, 2.9, "MOD 用 JSON 就能加物品和活动"),
    (11, 3.0, 5.8, "设置里还有存档、生日、歌词浮窗"),
    (12, 0.2, 2.9, "每个等级都能自己写描述"),
    (12, 3.0, 5.8, "点格子右上角就能选中该元素"),
    (13, 0.2, 2.4, "接上任意 OpenAI 兼容接口"),
    (13, 2.5, 4.8, "这里是 DeepSeek 的用量页"),
    (14, 0.2, 2.4, "官方文档也写明兼容 OpenAI SDK"),
    (14, 2.5, 4.8, "填 baseURL 和模型名就能用"),
    (15, 0.2, 3.9, "对话支持流式输出"),
    (15, 4.0, 7.8, "还有 🎲 预设对话：点一下直接掷骰子"),
    (16, 0.2, 3.8, "状态好更容易加成，状态差更容易翻车"),
    (17, 0.2, 2.4, "知识库来自你拖进来的文档"),
    (17, 2.5, 4.8, "聊天时会自动检索注入"),
    (18, 0.2, 2.9, "照片、文件、知识库，统一在资料库管理"),
    (18, 3.0, 5.8, "独立的拖拽区，方便整理"),
    (19, 0.2, 2.9, "本地音乐 + 歌词浮窗"),
    (19, 3.0, 5.8, "切存档不影响歌单"),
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
        d.text(((W - sw) / 2, 545), sub, font=f2, fill=(190, 205, 225))
    if foot:
        fw = d.textlength(foot, font=f3)
        d.text(((W - fw) / 2, 645), foot, font=f3, fill=(120, 170, 220))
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
    starts = {}
    durs = {}
    t = 0.0

    p0 = os.path.join(TMP, "p00.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-loop", "1", "-t", str(TITLE_DUR), "-i", title,
         "-vf", "scale=%d:%d,format=yuv420p,fps=%d" % (W, H, FPS),
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-an", p0])
    parts.append(p0)
    starts["title"] = 0.0
    durs["title"] = TITLE_DUR
    t += TITLE_DUR

    for i, (a, target, sp) in enumerate(SEGMENTS, start=1):
        b = min(1148.0, a + target * sp)
        dur = (b - a) / sp
        out = os.path.join(TMP, "p%02d.mp4" % i)
        pts = "setpts=(PTS-STARTPTS)/%s" % sp if sp != 1.0 else "setpts=PTS-STARTPTS"
        run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
             "-ss", str(a), "-to", str(b), "-i", SRC,
             "-vf", "scale=%d:%d:flags=lanczos,%s,fps=%d,format=yuv420p" % (W, H, pts, FPS),
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-an", out])
        parts.append(out)
        starts[i] = t
        durs[i] = dur
        t += dur
        print("segment %d src=[%s,%s] dur=%.2f start=%.2f" % (i, a, round(b, 2), dur, starts[i]), flush=True)

    pe = os.path.join(TMP, "p99.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-loop", "1", "-t", str(END_DUR), "-i", end,
         "-vf", "scale=%d:%d,format=yuv420p,fps=%d" % (W, H, FPS),
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-an", pe])
    parts.append(pe)
    starts["end"] = t
    durs["end"] = END_DUR
    t += END_DUR
    print("total %.1fs" % t, flush=True)

    lst = os.path.join(TMP, "list.txt")
    with open(lst, "w", encoding="utf-8") as f:
        for p in parts:
            f.write("file '%s'\n" % p.replace("\\", "/"))
    rough = os.path.join(OUT, "小钠介绍_粗剪.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-f", "concat", "-safe", "0", "-i", lst,
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
         "-vf", "fps=%d,fade=t=in:st=0:d=0.4" % FPS,
         "-an", rough])
    print("rough done", flush=True)

    def ts(x):
        h = int(x // 3600)
        m = int(x % 3600 // 60)
        s = x % 60
        return "%d:%02d:%05.2f" % (h, m, s)

    ass = [
        "[Script Info]", "ScriptType: v4.00+",
        "PlayResX: %d" % W, "PlayResY: %d" % H,
        "WrapStyle: 0", "ScaledBorderAndShadow: yes", "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: Caption,Microsoft YaHei,56,&H00F5F0E8,&H00F5F0E8,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,3,1,2,120,120,80,1",
        "", "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    for seg, s0, s1, text in SUBS:
        base = starts.get(seg, 0.0)
        limit = durs.get(seg, 99.0)
        s1 = min(s1, max(s0 + 0.6, limit - 0.1))
        ass.append("Dialogue: 0,%s,%s,Caption,,0,0,0,,%s" % (ts(base + s0), ts(base + s1), text))
    ass_path = os.path.join(OUT, "字幕_成片.ass")
    with open(ass_path, "w", encoding="utf-8-sig") as f:
        f.write("\n".join(ass))

    esc = ass_path.replace("\\", "/").replace(":", "\\:")
    final = os.path.join(OUT, "小钠介绍_字幕版.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-i", rough, "-vf", "subtitles='%s'" % esc,
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-an", final])
    print("final done", flush=True)


if __name__ == "__main__":
    main()
