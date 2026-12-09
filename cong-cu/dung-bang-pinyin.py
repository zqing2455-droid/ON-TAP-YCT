#!/usr/bin/env python3
"""Dựng data/pinyin.json cho trang Bảng pinyin (#/pinyin).

Chạy:  python3 cong-cu/dung-bang-pinyin.py   (đứng ở thư mục repo)
Cần:   pypinyin, jieba (chỉ dùng tần suất chữ trong dict.txt của jieba).

Với mỗi âm tiết + thanh, chọn một chữ Hán thông dụng (GB2312) có cách đọc
mặc định đúng âm tiết đó, ưu tiên chữ một âm và chữ dùng nhiều, để giọng máy
zh-CN đọc đúng. Ô nào không có chữ thì để trống (không ghép được).
"""
import json, os, sys
from pypinyin import pinyin, Style
import jieba

INITIALS = ["b","p","m","f","d","t","n","l","g","k","h","j","q","x",
            "zh","ch","sh","r","z","c","s"]
# Vận mẫu theo 4 nhóm (khai, tề, hợp, toát); tên cột viết như sách giáo khoa
GROUPS = [
 ("开口呼", ["a","o","e","er","ai","ei","ao","ou","an","en","ang","eng","ong"]),
 ("齐齿呼", ["i","ia","ie","iao","iou","ian","in","iang","ing","iong"]),
 ("合口呼", ["u","ua","uo","uai","uei","uan","uen","uang","ueng"]),
 ("撮口呼", ["ü","üe","üan","ün"]),
]
SHOW = {"iou":"iu","uei":"ui","uen":"un"}
ZERO = {"i":"yi","ia":"ya","ie":"ye","iao":"yao","iou":"you","ian":"yan","in":"yin",
        "iang":"yang","ing":"ying","iong":"yong",
        "u":"wu","ua":"wa","uo":"wo","uai":"wai","uei":"wei","uan":"wan","uen":"wen",
        "uang":"wang","ueng":"weng",
        "ü":"yu","üe":"yue","üan":"yuan","ün":"yun"}
# Sửa tay: pypinyin đọc 佛 là fú; 嗄 có thể bị đọc shà
FIX = {"fo": [None, "佛", None, None], "a": ["阿", None, None, None]}
SKIP = {"lo","yo","dia","rua","nun","kei","cei","sei","den","zhei","shei","nou","eng"}

def spell(ini, fin):
    if fin == "i" and ini in ("zh","ch","sh","r","z","c","s"):
        return ini + "i"     # zhi chi shi ri zi ci si (-i) — gộp vào cột i cho gọn
    if fin == "er":
        return "er" if ini == "" else None
    if ini == "":
        return ZERO.get(fin, fin)
    if ini in ("j","q","x") and not (fin.startswith("i") or fin.startswith("ü")):
        return None          # j q x chỉ đi với i, ü
    f = {"iou":"iu","uei":"ui","uen":"un"}.get(fin, fin)
    if f.startswith("ü") and ini in ("j","q","x"):
        f = "u" + f[1:]
    return ini + f

MARKS = {"a":"āáǎà","o":"ōóǒò","e":"ēéěè","i":"īíǐì","u":"ūúǔù","ü":"ǖǘǚǜ"}
def mark(s, tone):
    if "a" in s: v = s.index("a")
    elif "o" in s: v = s.index("o")
    elif "e" in s: v = s.index("e")
    elif "iu" in s: v = s.index("iu") + 1
    elif "ui" in s: v = s.index("ui") + 1
    else: v = max(s.rfind(c) for c in "iuü")
    return s[:v] + MARKS[s[v]][tone-1] + s[v+1:]

def gb_chars():
    out = []
    for hi in range(0xB0, 0xF8):
        for lo in range(0xA1, 0xFF):
            try: c = bytes([hi, lo]).decode("gb2312")
            except UnicodeDecodeError: continue
            out.append((c, hi < 0xD8))     # True = chữ cấp 1 (3755 chữ thường dùng)
    return out

def main():
    freq = {}
    with open(os.path.join(os.path.dirname(jieba.__file__), "dict.txt"), encoding="utf-8") as f:
        for line in f:
            w, n = line.split()[:2]
            if len(w) == 1: freq[w] = int(n)
    best = {}                       # "mā" -> (score, char)
    for c, lv1 in gb_chars():
        d = pinyin(c, style=Style.TONE, heteronym=False)[0][0]
        allr = set(pinyin(c, style=Style.TONE, heteronym=True)[0])
        score = (lv1, len(allr) == 1, freq.get(c, 0))   # ưu tiên: chữ cấp 1 > chữ một âm > dùng nhiều
        if d not in best or score > best[d][0]:
            best[d] = (score, c)
    def say(sy, t):
        k = mark(sy, t).replace("ü", "ü")
        return best.get(k, (0, None))[1]

    rows = [{"i": ini} for ini in INITIALS] + [{"i": ""}]
    cols = [{"g": g, "f": f, "show": SHOW.get(f, f)} for g, fs in GROUPS for f in fs]
    table, count = {}, 0
    for r in rows:
        for col in cols:
            sy = spell(r["i"], col["f"])
            if not sy or sy in SKIP: continue
            tones = FIX.get(sy) or [say(sy, t) for t in (1, 2, 3, 4)]
            if not any(tones): continue
            table[(r["i"] or "0") + "|" + col["f"]] = {"s": sy, "t": [mark(sy, t) for t in (1,2,3,4)], "c": tones}
            count += 1
    data = {"rows": [r["i"] for r in rows], "cols": cols, "cells": table, "count": count}
    out = os.path.join("data", "pinyin.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(out, count, "âm tiết")

if __name__ == "__main__":
    main()
