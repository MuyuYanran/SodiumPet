import os
import subprocess
import sys

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SRC = r"D:\软件\剪映\video\QQ20261201-165342-HD.mp4"
OUT = r"C:\Users\ASUS\Documents\deepseek-harness\default-workspace\desktop-pet\video-plan"
TMP = os.path.join(OUT, "tmp4")
os.makedirs(TMP, exist_ok=True)

W, H = 1920, 1200
FPS = 60
FONT = r"C:\Windows\Fonts\msyhbd.ttc"
FONT_R = r"C:\Windows\Fonts\msyh.ttc"
TITLE_DUR, END_DUR = 5.0, 6.0

# (源入点, 源出点) —— 已按 20 秒一格的抽样帧定位
SEGMENTS = [
    (60, 65),
    (340, 346),
    (100, 106),
    (418, 426),
    (445, 453),
    (236, 242),
    (498, 508),
    (524, 532),
    (585, 593),
    (642, 650),
    (706, 712),
    (660, 665),
    (778, 783),
    (798, 803),
    (850, 858),
    (932, 936),
    (838, 843),
    (1020, 1026),
    (1114, 1120),
    (758, 766),
]

SUBS = [
    ("title", 0.4, 4.6, "小钠 · 化学元素拟人桌宠"),
    (1, 0.3, 4.6, "她叫小钠，钠（Na）的拟人"),
    (2, 0.3, 5.6, "右键弹出底栏，所有功能都在这里"),
    (3, 0.3, 5.6, "六条状态全是化学化的写法"),
    (4, 0.3, 7.6, "任务解锁等级跨度大，倍率可以自己调"),
    (5, 0.3, 7.6, "商店有每日特价和每日礼包"),
    (6, 0.3, 5.6, "也能导入自己的 Live2D 模型"),
    (7, 0.3, 5.0, "详细面板：物品使用记录、成就、日志"),
    (7, 5.1, 9.6, "没做过的也显示 0，方便查漏"),
    (8, 0.3, 3.9, "等级 = 元素周期表"),
    (8, 4.0, 7.6, "118 个元素，每个元素一句特征"),
    (9, 0.3, 7.6, "编辑器：改名字、图标、价格、解锁等级"),
    (10, 0.3, 7.6, "周期表配色点格子取色，可另存成方案"),
    (11, 0.3, 5.6, "设置里有存档、MOD、生日、歌词浮窗"),
    (12, 0.3, 4.6, "每个等级都能自己写描述"),
    (13, 0.3, 4.6, "接上任意 OpenAI 兼容接口"),
    (14, 0.3, 4.6, "兼容 OpenAI SDK，填 baseURL 就能用"),
    (15, 0.3, 3.9, "对话支持流式输出"),
    (15, 4.0, 7.6, "还有 🎲 预设对话，点一下掷骰子"),
    (16, 0.3, 3.6, "状态好更容易加成，状态差更容易翻车"),
    (17, 0.3, 4.6, "知识库来自你拖进来的文档"),
    (18, 0.3, 5.6, "照片、文件、知识库统一管理"),
    (19, 0.3, 5.6, "独立的资料库窗口，方便整理"),
    (20, 0.3, 5.0, "开源、免费 · github.com/Tian-XiaRi/SodiumPet"),
    ("end", 0.3, 5.6, "谢谢观看 · 欢迎 star"),
]


def run(args):
    p = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    if p.returncode != 0:
        print("FAILED:", " ".join(args)[:300])
        print(p.stdout.decode("utf-8", "ignore")[-2000:])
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
    p = os.path.join(TMP, name)
    img.save(p)
    return p


def main():
    title = make_card("card_title.png", "小钠 · 化学元素拟人桌宠", "Live2D · 经济任务 · 音乐 · AI 对话 · MOD")
    end = make_card(
        "card_end.png",
        "开源 · 免费 · Windows",
        "一个会饿、会累、会被氧化的桌面伙伴",
        "github.com/Tian-XiaRi/SodiumPet",
    )

    parts, starts, durs, t = [], {}, {}, 0.0
    p0 = os.path.join(TMP, "p00.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-loop", "1", "-t", str(TITLE_DUR), "-i", title,
         "-vf", "scale=%d:%d,format=yuv420p,fps=%d" % (W, H, FPS),
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-an", p0])
    parts.append(p0)
    starts["title"], durs["title"] = 0.0, TITLE_DUR
    t += TITLE_DUR

    for i, (a, b) in enumerate(SEGMENTS, start=1):
        dur = b - a
        out = os.path.join(TMP, "p%02d.mp4" % i)
        run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
             "-ss", str(a), "-to", str(b), "-i", SRC,
             "-vf", "scale=%d:%d:flags=lanczos,fps=%d,format=yuv420p" % (W, H, FPS),
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-an", out])
        parts.append(out)
        starts[i] = t
        durs[i] = dur
        t += dur
        print("seg %02d src=[%s,%s] @%.2f" % (i, a, b, starts[i]), flush=True)

    pe = os.path.join(TMP, "p99.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-loop", "1", "-t", str(END_DUR), "-i", end,
         "-vf", "scale=%d:%d,format=yuv420p,fps=%d" % (W, H, FPS),
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-an", pe])
    parts.append(pe)
    starts["end"], durs["end"] = t, END_DUR
    t += END_DUR
    print("total %.1f" % t, flush=True)

    lst = os.path.join(TMP, "list.txt")
    with open(lst, "w", encoding="utf-8") as f:
        for p in parts:
            f.write("file '%s'\n" % p.replace("\\", "/"))
    rough = os.path.join(OUT, "小钠介绍_粗剪.mp4")
    run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
         "-f", "concat", "-safe", "0", "-i", lst,
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
         "-vf", "fps=%d,fade=t=in:st=0:d=0.4" % FPS, "-an", rough])

    def ts(x):
        return "%d:%02d:%05.2f" % (int(x // 3600), int(x % 3600 // 60), x % 60)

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
        s1 = min(s1, max(s0 + 0.6, durs.get(seg, 99) - 0.1))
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
