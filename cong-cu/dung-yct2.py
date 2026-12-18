# -*- coding: utf-8 -*-
"""Dựng data/yct2/baiN.json cho web ÔN TẬP YCT từ dữ liệu soạn tay bên dưới.

Nguồn: 《YCT标准教程2》(scan OCR ở 02 GIẢNG DẠY/YCT/YCT标准教程6本/YCT2标准教程.pdf
và bản tiếng Việt "YCT Standard Course 2 (Vietnamese).pdf"). Mỗi bài lấy đúng
bảng từ mục "Let's learn", câu ở "Let's read", bài hát ở "Let's chant / sing".

Chạy (đứng ở thư mục repo, cần pypinyin):  python3 cong-cu/dung-yct2.py
Script tự kiểm tra dữ liệu (chỗ trống, đáp án, lựa chọn) rồi ghi JSON và
cập nhật danh sách bài YCT2 trong data/manifest.json.
"""
import json, os, re, sys
from pypinyin import pinyin, Style

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "yct2")
PUNCT = set("，。？！、：；“”…—（）()!?,. ")

# phiên âm cố định cho chữ hay đổi âm / đọc nhẹ (dùng khi không ghép được từ p của từ)
FIX = {"不": "bù", "一": "yī", "儿": "er", "了": "le", "呢": "ne", "的": "de", "吗": "ma",
       "吧": "ba", "啦": "la", "子": "zi", "们": "men", "得": "de", "么": "me", "气": "qi",
       "系": "xi", "亮": "liang", "睛": "jing", "友": "you", "生": "sheng", "少": "shao",
       "上": "shàng", "里": "lǐ", "觉": "jiào", "只": "zhī", "长": "cháng"}

W = lambda h, p, v, e="": {"h": h, "p": p, "v": v, "e": e}
S = lambda h, p, v: {"h": h, "p": p, "v": v}
T = lambda show, ask, right, opts, note="": {"show": show, "ask": ask, "right": right, "opts": opts, **({"note": note} if note else {})}
C = lambda q, a, o, v, hint="", say="": {"q": q, "a": a, "o": o, "v": v, **({"hint": hint} if hint else {}), **({"say": say} if say else {})}

LESSONS = [
# ───────────────────────────── Bài 1 ─────────────────────────────
dict(no=1, title="我可以坐这儿吗？", sub="Xin phép 可以 · 请 · xin lỗi, cảm ơn",
 words=[W("可以","kě yǐ","có thể, được","👌"), W("坐","zuò","ngồi","🪑"), W("请","qǐng","mời, xin mời","🙏"),
        W("不客气","bú kè qi","không có gì","😊"), W("不要","bú yào","đừng","🚫"), W("说话","shuō huà","nói chuyện","💬"),
        W("对不起","duì bu qǐ","xin lỗi","😔"), W("没关系","méi guān xi","không sao","🤗")],
 phrases=[S("不可以","bù kě yǐ","không được"), S("坐这儿","zuò zhèr","ngồi ở đây"), S("请坐","qǐng zuò","mời ngồi"),
          S("不说话","bù shuō huà","không nói chuyện")],
 sentences=[S("我可以坐这儿吗？","wǒ kě yǐ zuò zhèr ma?","Mình ngồi ở đây được không?"),
            S("可以。请坐。","kě yǐ. qǐng zuò.","Được. Mời ngồi."),
            S("请不要说话。","qǐng bú yào shuō huà.","Xin đừng nói chuyện."),
            S("好的，对不起。","hǎo de, duì bu qǐ.","Vâng ạ, xin lỗi."),
            S("没关系。","méi guān xi.","Không sao đâu."),
            S("谢谢！不客气。","xiè xie! bú kè qi.","Cảm ơn! Không có gì.")],
 numbers=[],
 song=["爸爸，爸爸，谢谢您。妈妈，妈妈，谢谢您。","哥哥，哥哥，谢谢你。姐姐，姐姐，谢谢你。","不客气，不客气。",
       "爸爸，爸爸，对不起。妈妈，妈妈，对不起。","哥哥，哥哥，对不起。姐姐，姐姐，对不起。","没关系，没关系。"],
 talk=[T("🪑 Con muốn ngồi vào chỗ trống cạnh bạn","Con hỏi thế nào?","我可以坐这儿吗？",
         ["我可以坐这儿吗？","请坐。","请不要说话。","你去哪儿？"]),
       T("🙋 Bạn hỏi: 我可以坐这儿吗？ Con đồng ý","Con trả lời sao?","可以。请坐。",
         ["可以。请坐。","不客气。","对不起。","没关系。"]),
       T("🙏 Bạn nói 谢谢！ với con","Con đáp lại thế nào?","不客气。",
         ["不客气。","没关系。","谢谢。","请坐。"],"谢谢 thì đáp 不客气; 对不起 thì đáp 没关系."),
       T("😔 Con lỡ làm bạn đau","Con nói gì?","对不起。",
         ["对不起。","没关系。","不客气。","不要说话。"]),
       T("😊 Bạn nói 对不起 với con","Con đáp lại thế nào?","没关系。",
         ["没关系。","不客气。","可以。","谢谢你。"]),
       T("🤫 Các bạn nói chuyện trong giờ học","Cô giáo nói gì?","请不要说话。",
         ["请不要说话。","请坐。","可以。","谢谢你们。"])],
 pool=None,
 cloze=[C("我＿＿坐这儿吗？","可以",["不要","谢谢","没关系"],"Mình ngồi ở đây được không?"),
        C("请＿＿。","坐",["可以","对不起","没关系"],"Mời ngồi.","🪑"),
        C("请不要＿＿。","说话",["可以","没关系","不客气"],"Xin đừng nói chuyện."),
        C("谢谢！＿＿。","不客气",["对不起","没关系","请坐"],"Cảm ơn! Không có gì.","","不客气"),
        C("对不起！＿＿。","没关系",["不客气","可以","请坐"],"Xin lỗi! Không sao đâu.","","没关系"),
        C("好的，＿＿。","对不起",["不客气","说话","坐这儿"],"Vâng ạ, xin lỗi."),
        C("请＿＿说话。","不要",["可以","谢谢","坐"],"Xin đừng nói chuyện.")]),

# ───────────────────────────── Bài 2 ─────────────────────────────
dict(no=2, title="你早上几点起床？", sub="Giờ giấc · 起床 / 睡觉 · 要",
 words=[W("起床","qǐ chuáng","thức dậy","⏰"), W("睡觉","shuì jiào","ngủ, đi ngủ","😴"), W("早上","zǎo shang","buổi sáng","🌅"),
        W("晚上","wǎn shang","buổi tối","🌙"), W("到","dào","đến, tới","➡️"), W("呢","ne","còn … thì sao?","❓"),
        W("要","yào","muốn","🙋")],
 phrases=[S("三点到五点","sān diǎn dào wǔ diǎn","từ 3 giờ đến 5 giờ"), S("星期一到星期五","xīng qī yī dào xīng qī wǔ","từ thứ Hai đến thứ Sáu"),
          S("七点起床","qī diǎn qǐ chuáng","7 giờ thức dậy"), S("要喝水","yào hē shuǐ","muốn uống nước"), S("不睡觉","bú shuì jiào","không ngủ")],
 sentences=[S("你早上几点起床？","nǐ zǎo shang jǐ diǎn qǐ chuáng?","Buổi sáng bạn thức dậy lúc mấy giờ?"),
            S("我七点起床。","wǒ qī diǎn qǐ chuáng.","Mình thức dậy lúc 7 giờ."),
            S("星期六和星期天呢？","xīng qī liù hé xīng qī tiān ne?","Còn thứ Bảy và Chủ nhật thì sao?"),
            S("我十二点起床。","wǒ shí èr diǎn qǐ chuáng.","Mình 12 giờ mới dậy."),
            S("你要做什么？","nǐ yào zuò shén me?","Con muốn làm gì?"),
            S("今天晚上我可以不睡觉吗？","jīn tiān wǎn shang wǒ kě yǐ bú shuì jiào ma?","Tối nay con không đi ngủ được không ạ?"),
            S("我要看小鱼几点睡觉。","wǒ yào kàn xiǎo yú jǐ diǎn shuì jiào.","Con muốn xem cá con mấy giờ đi ngủ."),
            S("我是中国人，你呢？","wǒ shì zhōng guó rén, nǐ ne?","Mình là người Trung Quốc, còn bạn?")],
 numbers=[],
 song=["快快起床，快快起床，","七点啦，七点啦。","太阳已经很高，太阳已经很高。","快起床，快起床！",
       "快快睡觉，快快睡觉，","九点啦，九点啦。","月亮已经很高，月亮已经很高。","快睡觉，快睡觉！"],
 talk=[T("⏰ Con muốn hỏi bạn buổi sáng mấy giờ thức dậy","Con hỏi thế nào?","你早上几点起床？",
         ["你早上几点起床？","你要做什么？","现在几点？","你呢？"]),
       T("🕖 Bạn hỏi: 你早上几点起床？ Con dậy lúc 7 giờ","Con trả lời sao?","我七点起床。",
         ["我七点起床。","我七点睡觉。","我要喝水。","星期六呢？"]),
       T("🌙 Con muốn xin mẹ tối nay không đi ngủ","Con nói gì?","今天晚上我可以不睡觉吗？",
         ["今天晚上我可以不睡觉吗？","你早上几点起床？","我要看小鱼。","我十二点起床。"]),
       T("❓ Con vừa nói mình 7 giờ dậy, giờ con muốn hỏi lại bạn","Con hỏi ngắn gọn thế nào?","你呢？",
         ["你呢？","你好吗？","几点？","你要做什么？"],"呢 đặt sau 你 để hỏi lại: còn bạn thì sao?"),
       T("🥤 Mẹ hỏi: 你要做什么？ Con muốn uống nước","Con trả lời sao?","我要喝水。",
         ["我要喝水。","我要睡觉。","我七点起床。","我要吃苹果。"])],
 pool=None,
 cloze=[C("你早上几点＿＿？","起床",["晚上","要","呢"],"Buổi sáng bạn thức dậy lúc mấy giờ?"),
        C("我早上七点＿＿。","起床",["晚上","早上","到"],"Buổi sáng mình 7 giờ thức dậy.","⏰"),
        C("我晚上九点＿＿。","睡觉",["早上","要","呢"],"Buổi tối mình 9 giờ đi ngủ.","😴"),
        C("星期一＿＿星期五。","到",["呢","要","睡觉"],"Từ thứ Hai đến thứ Sáu."),
        C("我是中国人，你＿＿？","呢",["吗","到","要"],"Mình là người Trung Quốc, còn bạn?"),
        C("你＿＿做什么？","要",["呢","到","早上"],"Con muốn làm gì?"),
        C("今天＿＿我可以不睡觉吗？","晚上",["到","呢","要"],"Tối nay con không đi ngủ được không?","🌙"),
        C("我＿＿喝水。","要",["呢","到","晚上"],"Con muốn uống nước.")]),

# ───────────────────────────── Bài 3 ─────────────────────────────
dict(no=3, title="你的铅笔呢？", sub="Đồ vật trong phòng · 里 / 上",
 words=[W("房间","fáng jiān","căn phòng","🚪"), W("床","chuáng","giường","🛏️"), W("桌子","zhuō zi","cái bàn","🪵"),
        W("椅子","yǐ zi","cái ghế","🪑"), W("铅笔","qiān bǐ","bút chì","✏️"), W("书包","shū bāo","cặp sách","🎒"),
        W("电视","diàn shì","ti vi","📺"), W("里面","lǐ miàn","trong, bên trong","📦"), W("上边","shàng bian","trên, bên trên","⬆️"),
        W("矮","ǎi","thấp, lùn","🧒")],
 phrases=[S("在里面","zài lǐ miàn","ở bên trong"), S("书包里","shū bāo li","trong cặp"), S("在上边","zài shàng bian","ở bên trên"),
          S("桌子上","zhuō zi shang","trên bàn"), S("小矮人","xiǎo ǎi rén","chú lùn")],
 sentences=[S("你的铅笔呢？","nǐ de qiān bǐ ne?","Bút chì của bạn đâu?"),
            S("在我的书包里。","zài wǒ de shū bāo li.","Ở trong cặp của mình."),
            S("你的书包在哪儿？","nǐ de shū bāo zài nǎr?","Cặp của bạn ở đâu?"),
            S("在桌子上。","zài zhuō zi shang.","Ở trên bàn."),
            S("电视在哪儿呢？","diàn shì zài nǎr ne?","Thế ti vi ở đâu?"),
            S("房间里面没有电视。","fáng jiān lǐ miàn méi yǒu diàn shì.","Trong phòng không có ti vi."),
            S("里面有小床、小桌子和小椅子。","lǐ miàn yǒu xiǎo chuáng, xiǎo zhuō zi hé xiǎo yǐ zi.","Bên trong có giường nhỏ, bàn nhỏ và ghế nhỏ.")],
 numbers=[],
 song=["上，下，左，右，","在上边，在下边，","在左边，在右边，","向上看，向下看，","向左看，向右看。"],
 talk=[T("✏️ Con không thấy bút chì của chị đâu","Con hỏi chị thế nào?","姐姐，你的铅笔呢？",
         ["姐姐，你的铅笔呢？","在桌子上。","你的书包在哪儿？","铅笔在书包里。"]),
       T("🎒 Bạn hỏi: 你的铅笔呢？ Bút chì ở trong cặp","Con trả lời sao?","在我的书包里。",
         ["在我的书包里。","在桌子上。","你的书包呢？","房间里没有。"]),
       T("📚 Mẹ hỏi: 你的书包在哪儿？ Cặp ở trên bàn","Con trả lời sao?","在桌子上。",
         ["在桌子上。","在书包里。","在房间里。","在椅子上。"]),
       T("📺 Con muốn hỏi ti vi ở đâu","Con hỏi thế nào?","电视在哪儿呢？",
         ["电视在哪儿呢？","电视在桌子上。","你的铅笔呢？","房间里有电视。"]),
       T("🚪 Bạn hỏi phòng con có ti vi không, mà phòng con không có","Con nói sao?","房间里面没有电视。",
         ["房间里面没有电视。","电视在房间里。","房间里有床。","我没有书包。"])],
 pool=None,
 cloze=[C("你的＿＿呢？","铅笔",["里面","上边","矮"],"Bút chì của bạn đâu?","✏️"),
        C("铅笔在书包＿＿。","里",["矮","呢","电视"],"Bút chì ở trong cặp."),
        C("书包在＿＿上。","桌子",["里面","上边","呢"],"Cặp ở trên bàn."),
        C("房间里有小＿＿。","床",["里面","上边","呢"],"Trong phòng có giường nhỏ.","🛏️"),
        C("＿＿在哪儿呢？","电视",["里","上","呢"],"Ti vi ở đâu thế?","📺"),
        C("这是七个小＿＿人的房间。","矮",["床","里","上"],"Đây là phòng của bảy chú lùn."),
        C("请坐在＿＿上。","椅子",["里面","呢","矮"],"Mời ngồi lên ghế.","🪑"),
        C("我的书包在桌子＿＿。","上",["呢","矮","床"],"Cặp của mình ở trên bàn.")]),

# ───────────────────────────── Bài 4 ─────────────────────────────
dict(no=4, title="书包里有两本书。", sub="Màu sắc · lượng từ 只 / 本 · 两",
 words=[W("红色","hóng sè","màu đỏ","🔴"), W("黄色","huáng sè","màu vàng","🟡"), W("绿色","lǜ sè","màu xanh lá","🟢"),
        W("只","zhī","con (lượng từ cho con vật)","🐱"), W("名字","míng zi","tên","🏷️"), W("漂亮","piào liang","đẹp","✨"),
        W("颜色","yán sè","màu sắc","🎨"), W("两","liǎng","hai","✌️"), W("本","běn","quyển (lượng từ cho sách)","📖")],
 phrases=[S("一只猫","yì zhī māo","một con mèo"), S("一只眼睛","yì zhī yǎn jing","một con mắt"), S("名字叫豆豆","míng zi jiào Dòu dou","tên là Đậu Đậu"),
          S("很漂亮","hěn piào liang","rất đẹp"), S("两个苹果","liǎng ge píng guǒ","hai quả táo"), S("两本书","liǎng běn shū","hai quyển sách")],
 sentences=[S("我有一只猫，名字叫豆豆。","wǒ yǒu yì zhī māo, míng zi jiào Dòu dou.","Mình có một con mèo, tên là Đậu Đậu."),
            S("豆豆的眼睛很漂亮。","Dòu dou de yǎn jing hěn piào liang.","Mắt của Đậu Đậu rất đẹp."),
            S("一只是绿色的，一只是黄色的。","yì zhī shì lǜ sè de, yì zhī shì huáng sè de.","Một bên màu xanh lá, một bên màu vàng."),
            S("你的书包是什么颜色的？","nǐ de shū bāo shì shén me yán sè de?","Cặp của bạn màu gì?"),
            S("红色的。","hóng sè de.","Màu đỏ."),
            S("书包里有什么？","shū bāo li yǒu shén me?","Trong cặp có gì?"),
            S("书包里有两本书。","shū bāo li yǒu liǎng běn shū.","Trong cặp có hai quyển sách."),
            S("豆豆很喜欢吃鱼。","Dòu dou hěn xǐ huan chī yú.","Đậu Đậu rất thích ăn cá.")],
 numbers=[],
 song=[],
 talk=[T("🐱 Con giới thiệu con mèo của mình tên là Đậu Đậu","Con nói thế nào?","我有一只猫，名字叫豆豆。",
         ["我有一只猫，名字叫豆豆。","豆豆很喜欢吃鱼。","我有两本书。","你的猫是什么颜色的？"]),
       T("🎒 Con muốn hỏi cặp của bạn màu gì","Con hỏi thế nào?","你的书包是什么颜色的？",
         ["你的书包是什么颜色的？","书包里有什么？","你的书包在哪儿？","你有几个书包？"]),
       T("🔴 Bạn hỏi: 你的书包是什么颜色的？ Cặp con màu đỏ","Con trả lời sao?","红色的。",
         ["红色的。","黄色的。","绿色的。","很漂亮。"]),
       T("📚 Mẹ hỏi: 书包里有什么？ Trong cặp có hai quyển sách","Con trả lời sao?","有两本书。",
         ["有两本书。","有两只猫。","有一本书。","红色的。"],"Sách đếm bằng 本, con vật đếm bằng 只."),
       T("👀 Mắt mèo Đậu Đậu rất đẹp, con muốn khen","Con nói gì?","豆豆的眼睛很漂亮。",
         ["豆豆的眼睛很漂亮。","豆豆很喜欢吃鱼。","豆豆是黄色的。","我有一只猫。"])],
 pool=None,
 cloze=[C("我有一＿＿猫。","只",["本","两","色"],"Mình có một con mèo.","🐱"),
        C("书包里有两＿＿书。","本",["只","色","两"],"Trong cặp có hai quyển sách.","📚"),
        C("你的书包是什么＿＿的？","颜色",["名字","漂亮","两"],"Cặp của bạn màu gì?"),
        C("豆豆的眼睛很＿＿。","漂亮",["颜色","名字","两"],"Mắt của Đậu Đậu rất đẹp."),
        C("我有＿＿个苹果。","两",["只","本","色"],"Mình có hai quả táo.","🍎🍎"),
        C("我的猫＿＿叫豆豆。","名字",["颜色","漂亮","只"],"Mèo của mình tên là Đậu Đậu."),
        C("我的书包是＿＿的。","红色",["名字","漂亮","只"],"Cặp của mình màu đỏ.","❤️"),
        C("一只眼睛是绿色的，一只是＿＿的。","黄色",["漂亮","名字","两"],"Một mắt màu xanh lá, một mắt màu vàng.","💛"),
        C("这只猫的眼睛是＿＿的。","绿色",["本","两","名字"],"Mắt con mèo này màu xanh lá.","💚")]),

# ───────────────────────────── Bài 5 ─────────────────────────────
dict(no=5, title="你会不会做饭？", sub="会 · câu hỏi 会不会 / 是不是 · nghề nghiệp",
 words=[W("包子","bāo zi","bánh bao","🥟"), W("医生","yī shēng","bác sĩ","👩‍⚕️"), W("厨师","chú shī","đầu bếp","👩‍🍳"),
        W("会","huì","biết (làm gì)","💪"), W("做","zuò","làm","🛠️"), W("真","zhēn","thật, thật là","💯"),
        W("好吃","hǎo chī","ngon (đồ ăn)","😋")],
 phrases=[S("会做饭","huì zuò fàn","biết nấu ăn"), S("不会做包子","bú huì zuò bāo zi","không biết làm bánh bao"), S("做饭","zuò fàn","nấu ăn"),
          S("真大","zhēn dà","to thật"), S("真漂亮","zhēn piào liang","đẹp thật"), S("很好吃","hěn hǎo chī","rất ngon"), S("不好吃","bù hǎo chī","không ngon")],
 sentences=[S("姐姐，你会不会做饭？","jiě jie, nǐ huì bu huì zuò fàn?","Chị ơi, chị có biết nấu ăn không?"),
            S("会。你要吃什么？","huì. nǐ yào chī shén me?","Biết. Em muốn ăn gì?"),
            S("我要吃包子。","wǒ yào chī bāo zi.","Em muốn ăn bánh bao."),
            S("我不会做包子。","wǒ bú huì zuò bāo zi.","Chị không biết làm bánh bao."),
            S("这个包子真好吃！","zhè ge bāo zi zhēn hǎo chī!","Cái bánh bao này ngon thật!"),
            S("这是我妈妈做的。","zhè shì wǒ mā ma zuò de.","Mẹ mình làm đấy."),
            S("你妈妈是不是厨师？","nǐ mā ma shì bu shì chú shī?","Mẹ bạn có phải là đầu bếp không?"),
            S("不是，我妈妈是医生。","bú shì, wǒ mā ma shì yī shēng.","Không phải, mẹ mình là bác sĩ.")],
 numbers=[],
 song=[],
 talk=[T("🍳 Con muốn hỏi chị có biết nấu ăn không","Con hỏi thế nào?","姐姐，你会不会做饭？",
         ["姐姐，你会不会做饭？","姐姐，你要吃什么？","姐姐是不是厨师？","姐姐做饭。"],"会不会 = có biết … không. Trả lời: 会 / 不会."),
       T("🥟 Chị hỏi: 你要吃什么？ Con muốn ăn bánh bao","Con trả lời sao?","我要吃包子。",
         ["我要吃包子。","我会做包子。","包子真好吃！","我不要。"]),
       T("😋 Bánh bao rất ngon, con muốn khen","Con nói gì?","这个包子真好吃！",
         ["这个包子真好吃！","这个包子不好吃。","我要吃包子。","我妈妈是厨师。"]),
       T("👩‍⚕️ Bạn hỏi: 你妈妈是不是厨师？ Mẹ con là bác sĩ","Con trả lời sao?","不是，我妈妈是医生。",
         ["不是，我妈妈是医生。","是，我妈妈是厨师。","我妈妈会做饭。","我妈妈做的。"]),
       T("🙅 Con không biết làm bánh bao","Con nói sao?","我不会做包子。",
         ["我不会做包子。","我会做包子。","我要吃包子。","包子真好吃。"])],
 pool=None,
 cloze=[C("你＿＿不会做饭？","会",["真","做","是"],"Bạn có biết nấu ăn không?"),
        C("我要吃＿＿。","包子",["医生","厨师","真"],"Mình muốn ăn bánh bao.","🥟"),
        C("这个包子真＿＿！","好吃",["医生","做","会"],"Cái bánh bao này ngon thật!"),
        C("你妈妈是不是＿＿？","厨师",["做饭","好吃","真"],"Mẹ bạn có phải là đầu bếp không?","👩‍🍳"),
        C("我妈妈是＿＿。","医生",["做饭","好吃","会"],"Mẹ mình là bác sĩ.","👩‍⚕️"),
        C("我不会＿＿包子。","做",["会","真","是"],"Mình không biết làm bánh bao."),
        C("这个苹果＿＿大！","真",["会","做","本"],"Quả táo này to thật!")]),

# ───────────────────────────── Bài 6 ─────────────────────────────
dict(no=6, title="包子多少钱一个？", sub="Mua bán · 多少钱 · 块 / 杯",
 words=[W("钱","qián","tiền","💰"), W("茶","chá","trà","🍵"), W("买","mǎi","mua","🛒"), W("多少","duō shao","bao nhiêu","❓"),
        W("块","kuài","đồng (đơn vị tiền)","🪙"), W("杯","bēi","cốc, ly (lượng từ cho đồ uống)","🥤"), W("太贵了","tài guì le","đắt quá","💸")],
 phrases=[S("买包子","mǎi bāo zi","mua bánh bao"), S("多少钱","duō shao qián","bao nhiêu tiền"), S("多少本书","duō shao běn shū","bao nhiêu quyển sách"),
          S("两块钱","liǎng kuài qián","hai đồng"), S("一杯茶","yì bēi chá","một cốc trà"), S("绿茶","lǜ chá","trà xanh")],
 sentences=[S("你买什么？","nǐ mǎi shén me?","Cháu mua gì?"),
            S("包子多少钱一个？","bāo zi duō shao qián yí ge?","Bánh bao bao nhiêu tiền một cái?"),
            S("两块钱一个，五块钱三个。","liǎng kuài qián yí ge, wǔ kuài qián sān ge.","Hai đồng một cái, năm đồng ba cái."),
            S("我要三个。谢谢！","wǒ yào sān ge. xiè xie!","Cháu lấy ba cái. Cảm ơn ạ!"),
            S("有绿茶吗？","yǒu lǜ chá ma?","Có trà xanh không ạ?"),
            S("多少钱一杯？","duō shao qián yì bēi?","Bao nhiêu tiền một cốc?"),
            S("五十块？太贵了！","wǔ shí kuài? tài guì le!","50 đồng á? Đắt quá!")],
 numbers=[["一块","yí kuài",1],["两块","liǎng kuài",2],["五块","wǔ kuài",5],["十块","shí kuài",10],["二十块","èr shí kuài",20],["五十块","wǔ shí kuài",50],["一百块","yì bǎi kuài",100]],
 song=["你拍一，我拍一，一支铅笔一块一；","你拍二，我拍二，两支铅笔两块二；","你拍三，我拍三，三支铅笔三块三；",
       "你拍四，我拍四，四支铅笔四块四；","你拍五，我拍五，五支铅笔五块五！"],
 talk=[T("🥟 Con muốn hỏi bánh bao bao nhiêu tiền một cái","Con hỏi thế nào?","包子多少钱一个？",
         ["包子多少钱一个？","我要三个。","你买什么？","有包子吗？"]),
       T("🛒 Cô bán hàng hỏi: 你买什么？ Con muốn mua bánh bao","Con trả lời sao?","我买包子。",
         ["我买包子。","包子多少钱一个？","太贵了！","有绿茶吗？"]),
       T("🍵 Con muốn hỏi quán có trà xanh không","Con hỏi thế nào?","有绿茶吗？",
         ["有绿茶吗？","多少钱一杯？","我买茶。","茶好喝吗？"]),
       T("🧋 Con muốn hỏi giá một cốc","Con hỏi thế nào?","多少钱一杯？",
         ["多少钱一杯？","多少钱一个？","你买什么？","我要一杯。"],"Đồ uống đếm bằng 杯, bánh bao đếm bằng 个."),
       T("💸 Một cốc trà 50 đồng, con thấy đắt quá","Con nói gì?","太贵了！",
         ["太贵了！","真好喝！","我要三个。","不客气。"])],
 pool=None,
 cloze=[C("包子＿＿钱一个？","多少",["买","块","杯"],"Bánh bao bao nhiêu tiền một cái?"),
        C("两＿＿钱一个。","块",["本","只","杯"],"Hai đồng một cái.","🪙"),
        C("我要一＿＿茶。","杯",["块","本","只"],"Cháu lấy một cốc trà.","🍵"),
        C("你＿＿什么？","买",["钱","块","多少"],"Cháu mua gì?","🛒"),
        C("五十块？＿＿！","太贵了",["不客气","没关系","多少钱"],"50 đồng á? Đắt quá!"),
        C("有绿＿＿吗？","茶",["钱","块","买"],"Có trà xanh không ạ?","🍵"),
        C("这个多少＿＿？","钱",["块","杯","买"],"Cái này bao nhiêu tiền?")]),

# ───────────────────────────── Bài 7 ─────────────────────────────
dict(no=7, title="今天比昨天热。", sub="Thời tiết · so sánh 比 · 觉得",
 words=[W("冷","lěng","lạnh","🥶"), W("热","rè","nóng","🥵"), W("北京","Běi jīng","Bắc Kinh","🏯"), W("天气","tiān qì","thời tiết","🌤️"),
        W("纽约","Niǔ yuē","New York","🗽"), W("怎么样","zěn me yàng","thế nào","🤔"), W("比","bǐ","hơn, so với","⚖️"),
        W("昨天","zuó tiān","hôm qua","📅"), W("冰水","bīng shuǐ","nước đá","🧊"), W("觉得","jué de","cảm thấy, thấy","💭"),
        W("好喝","hǎo hē","ngon (đồ uống)","🥤")],
 phrases=[S("天气很好","tiān qì hěn hǎo","thời tiết rất đẹp"), S("天气怎么样","tiān qì zěn me yàng","thời tiết thế nào"), S("昨天很热","zuó tiān hěn rè","hôm qua rất nóng"),
          S("觉得很热","jué de hěn rè","thấy rất nóng"), S("很好喝","hěn hǎo hē","rất ngon (uống)"), S("不冷也不热","bù lěng yě bú rè","không lạnh cũng không nóng")],
 sentences=[S("北京天气怎么样？","Běi jīng tiān qì zěn me yàng?","Thời tiết Bắc Kinh thế nào?"),
            S("很好，不冷也不热。","hěn hǎo, bù lěng yě bú rè.","Rất đẹp, không lạnh cũng không nóng."),
            S("纽约呢？","Niǔ yuē ne?","Còn New York?"),
            S("纽约今天比昨天热。","Niǔ yuē jīn tiān bǐ zuó tiān rè.","New York hôm nay nóng hơn hôm qua."),
            S("我喜欢喝冰水。","wǒ xǐ huan hē bīng shuǐ.","Mình thích uống nước đá."),
            S("我觉得冰水比热水好喝。","wǒ jué de bīng shuǐ bǐ rè shuǐ hǎo hē.","Mình thấy nước đá ngon hơn nước nóng."),
            S("他们不热吗？","tā men bú rè ma?","Bố mẹ không thấy nóng à?"),
            S("我昨天去商店了。","wǒ zuó tiān qù shāng diàn le.","Hôm qua mình đi cửa hàng.")],
 numbers=[],
 song=["纽约天气怎么样？天气怎么样？","纽约比北京冷，冷，冷，冷，冷，冷。","悉尼天气怎么样？天气怎么样？","悉尼比北京热，热，热，热，热，热。"],
 talk=[T("☁️ Con muốn hỏi thời tiết Bắc Kinh thế nào","Con hỏi thế nào?","北京天气怎么样？",
         ["北京天气怎么样？","北京很冷。","今天比昨天热。","纽约呢？"]),
       T("🌤️ Bạn hỏi: 今天天气怎么样？ Hôm nay không lạnh cũng không nóng","Con trả lời sao?","不冷也不热。",
         ["不冷也不热。","今天比昨天热。","我觉得很冷。","很好喝。"]),
       T("🥵 Hôm nay nóng hơn hôm qua","Con nói thế nào?","今天比昨天热。",
         ["今天比昨天热。","今天比昨天冷。","昨天很热。","今天天气怎么样？"],"A 比 B + tính từ: A … hơn B."),
       T("🥶 Bạn hỏi thời tiết, hôm nay lạnh hơn hôm qua","Con trả lời sao?","今天比昨天冷。",
         ["今天比昨天冷。","今天比昨天热。","不冷也不热。","纽约呢？"]),
       T("🧊 Con thấy nước đá ngon hơn nước nóng","Con nói gì?","我觉得冰水比热水好喝。",
         ["我觉得冰水比热水好喝。","我觉得热水比冰水好喝。","我喜欢喝热水。","他们不热吗？"])],
 pool=None,
 cloze=[C("北京＿＿怎么样？","天气",["比","觉得","昨天"],"Thời tiết Bắc Kinh thế nào?"),
        C("今天＿＿昨天热。","比",["觉得","天气","怎么样"],"Hôm nay nóng hơn hôm qua."),
        C("今天天气＿＿？","怎么样",["比","昨天","冰水"],"Hôm nay thời tiết thế nào?"),
        C("我＿＿冰水比热水好喝。","觉得",["比","天气","昨天"],"Mình thấy nước đá ngon hơn nước nóng."),
        C("这杯茶很＿＿。","好喝",["天气","昨天","比"],"Cốc trà này rất ngon."),
        C("纽约很＿＿，北京很热。","冷",["天气","比","昨天"],"New York rất lạnh, Bắc Kinh rất nóng.","🥶"),
        C("我喜欢喝＿＿。","冰水",["天气","昨天","怎么样"],"Mình thích uống nước đá.","🧊"),
        C("今天很热，＿＿不热。","昨天",["天气","比","觉得"],"Hôm nay rất nóng, hôm qua không nóng.")]),

# ───────────────────────────── Bài 8 ─────────────────────────────
dict(no=8, title="马丁比我大三岁。", sub="Bạn bè · 比 + số · 也",
 words=[W("弟弟","dì di","em trai","👦"), W("妹妹","mèi mei","em gái","👧"), W("朋友","péng you","bạn, bạn bè","👫"),
        W("同学","tóng xué","bạn cùng lớp","🏫"), W("也","yě","cũng","➕"), W("学生","xué sheng","học sinh","🎒")],
 phrases=[S("好朋友","hǎo péng you","bạn thân"), S("我的同学","wǒ de tóng xué","bạn cùng lớp của mình"), S("小学生","xiǎo xué sheng","học sinh tiểu học"),
          S("也是学生","yě shì xué sheng","cũng là học sinh"), S("大三岁","dà sān suì","lớn hơn ba tuổi")],
 sentences=[S("哥哥比姐姐高。","gē ge bǐ jiě jie gāo.","Anh cao hơn chị."),
            S("我比弟弟、妹妹高。","wǒ bǐ dì di, mèi mei gāo.","Mình cao hơn em trai, em gái."),
            S("我们比大黄高很多。","wǒ men bǐ Dà huáng gāo hěn duō.","Chúng mình cao hơn Đại Hoàng nhiều lắm."),
            S("他们是我的好朋友。","tā men shì wǒ de hǎo péng you.","Họ là bạn thân của mình."),
            S("他们是同学，也是小学生。","tā men shì tóng xué, yě shì xiǎo xué sheng.","Họ là bạn cùng lớp, cũng là học sinh tiểu học."),
            S("马丁比我大三岁。","Mǎ dīng bǐ wǒ dà sān suì.","Martin lớn hơn mình ba tuổi."),
            S("苏珊比我大两岁。","Sū shān bǐ wǒ dà liǎng suì.","Susan lớn hơn mình hai tuổi."),
            S("我是学生，弟弟也是学生。","wǒ shì xué sheng, dì di yě shì xué sheng.","Mình là học sinh, em trai cũng là học sinh.")],
 numbers=[],
 song=[],
 talk=[T("👫 Con giới thiệu Susan và Martin là bạn thân của con","Con nói thế nào?","他们是我的好朋友。",
         ["他们是我的好朋友。","他们是我的弟弟。","我比他们高。","他们也是学生。"]),
       T("🎂 Martin lớn hơn con 3 tuổi","Con nói thế nào?","马丁比我大三岁。",
         ["马丁比我大三岁。","我比马丁大三岁。","马丁三岁。","马丁比我高。"],"A 比 B 大 + số tuổi: A lớn hơn B … tuổi."),
       T("🏫 Bạn hỏi Susan và Martin là ai; hai bạn ấy là bạn cùng lớp, cũng là học sinh tiểu học","Con trả lời sao?","他们是同学，也是小学生。",
         ["他们是同学，也是小学生。","他们是我的弟弟妹妹。","他们比我大。","他们不是学生。"]),
       T("📏 Con cao hơn em trai","Con nói thế nào?","我比弟弟高。",
         ["我比弟弟高。","弟弟比我高。","我也是学生。","我有一个弟弟。"]),
       T("👧 Bạn hỏi con có em không; con có một em gái","Con trả lời sao?","我有一个妹妹。",
         ["我有一个妹妹。","我有一个弟弟。","他们是我的同学。","我也是学生。"])],
 pool=None,
 cloze=[C("马丁＿＿我大三岁。","比",["也","同学","朋友"],"Martin lớn hơn mình ba tuổi."),
        C("他们是我的好＿＿。","朋友",["也","比","大"],"Họ là bạn thân của mình."),
        C("我是学生，弟弟＿＿是学生。","也",["比","朋友","同学"],"Mình là học sinh, em trai cũng là học sinh."),
        C("苏珊和马丁是＿＿。","同学",["比","也","大"],"Susan và Martin là bạn cùng lớp.","🏫"),
        C("我比＿＿高。","弟弟",["也","比","学生"],"Mình cao hơn em trai.","👦"),
        C("我有一个＿＿。","妹妹",["也","比","大"],"Mình có một em gái.","👧"),
        C("我们是小＿＿。","学生",["也","比","大"],"Chúng mình là học sinh tiểu học.")]),

# ───────────────────────────── Bài 9 ─────────────────────────────
dict(no=9, title="你今天做什么了？", sub="Đã làm gì · 了 / 没 · hoa quả",
 words=[W("香蕉","xiāng jiāo","chuối","🍌"), W("熊猫","xióng māo","gấu trúc","🐼"), W("水果","shuǐ guǒ","hoa quả","🍎"),
        W("了","le","rồi (đã làm xong)","✅"), W("画","huà","vẽ; bức tranh","🎨"), W("没有","méi yǒu","chưa, không (làm gì)","❌")],
 phrases=[S("吃水果","chī shuǐ guǒ","ăn hoa quả"), S("很多水果","hěn duō shuǐ guǒ","rất nhiều hoa quả"), S("画小鸟","huà xiǎo niǎo","vẽ chim nhỏ"),
          S("画画儿","huà huàr","vẽ tranh"), S("没吃香蕉","méi chī xiāng jiāo","chưa ăn chuối"), S("吃了","chī le","ăn rồi")],
 sentences=[S("你今天吃水果了吗？","nǐ jīn tiān chī shuǐ guǒ le ma?","Hôm nay con ăn hoa quả chưa?"),
            S("吃了什么水果？","chī le shén me shuǐ guǒ?","Ăn hoa quả gì rồi?"),
            S("我吃了一个苹果和一个香蕉。","wǒ chī le yí ge píng guǒ hé yí ge xiāng jiāo.","Con ăn một quả táo và một quả chuối rồi."),
            S("你今天做什么了？","nǐ jīn tiān zuò shén me le?","Hôm nay con làm gì rồi?"),
            S("我画画儿了。","wǒ huà huàr le.","Con vẽ tranh rồi."),
            S("我没画熊猫。","wǒ méi huà xióng māo.","Con không vẽ gấu trúc."),
            S("这只熊猫真漂亮！","zhè zhī xióng māo zhēn piào liang!","Con gấu trúc này đẹp thật!"),
            S("这是小狗！","zhè shì xiǎo gǒu!","Đây là chó con mà!")],
 numbers=[],
 song=["如果吃了香蕉，你就拍拍手。","如果没吃香蕉，你就跺跺脚。","如果吃了香蕉，你就拍拍手，拍拍手。","如果没吃香蕉，你就跺跺脚。"],
 talk=[T("🍎🍌 Mẹ hỏi: 吃了什么水果？ Con đã ăn một quả táo và một quả chuối","Con trả lời sao?","我吃了一个苹果和一个香蕉。",
         ["我吃了一个苹果和一个香蕉。","我没吃水果。","我吃苹果。","我要吃香蕉。"]),
       T("❓ Con muốn hỏi bạn hôm nay đã làm gì","Con hỏi thế nào?","你今天做什么了？",
         ["你今天做什么了？","你今天吃什么？","你要做什么？","你画熊猫了吗？"],"了 ở cuối câu: việc đã xảy ra rồi."),
       T("🎨 Bạn hỏi: 你今天做什么了？ Con đã vẽ tranh","Con trả lời sao?","我画画儿了。",
         ["我画画儿了。","我没画画儿。","我要画画儿。","我吃水果了。"]),
       T("🐼 Bố tưởng con vẽ gấu trúc, nhưng con không vẽ gấu trúc","Con nói sao?","我没画熊猫。",
         ["我没画熊猫。","我画熊猫了。","这只熊猫真漂亮！","我画小狗。"],"没 + động từ: chưa / không làm việc đó."),
       T("🍌 Mẹ hỏi: 你吃香蕉了吗？ Con chưa ăn","Con trả lời sao?","我没吃香蕉。",
         ["我没吃香蕉。","我吃香蕉了。","我没画熊猫。","吃了什么水果？"])],
 pool=None,
 cloze=[C("你今天吃什么＿＿？","了",["没","画","水果"],"Hôm nay con ăn gì rồi?"),
        C("我吃了一个＿＿。","香蕉",["熊猫","画","了"],"Con ăn một quả chuối rồi.","🍌"),
        C("我＿＿画熊猫。","没",["了","画","水果"],"Con không vẽ gấu trúc."),
        C("这只＿＿真漂亮！","熊猫",["水果","画","了"],"Con gấu trúc này đẹp thật!","🐼"),
        C("我今天吃了很多＿＿。","水果",["画","了","没"],"Hôm nay con ăn rất nhiều hoa quả.","🍎🍌"),
        C("我今天＿＿画儿了。","画",["没","吃","了"],"Hôm nay con vẽ tranh rồi."),
        C("我没＿＿香蕉。","吃",["了","水果","熊猫"],"Con chưa ăn chuối.")]),

# ───────────────────────────── Bài 10 ─────────────────────────────
dict(no=10, title="你怎么了？", sub="Hỏi thăm · 怎么了 · 疼 · 了 (đã khác trước)",
 words=[W("脚","jiǎo","bàn chân","🦶"), W("医院","yī yuàn","bệnh viện","🏥"), W("怎么了","zěn me le","bị sao thế?","😟"),
        W("疼","téng","đau","🤕")],
 phrases=[S("手怎么了","shǒu zěn me le","tay bị sao thế"), S("很疼","hěn téng","rất đau"), S("不疼","bù téng","không đau"),
          S("不疼了","bù téng le","hết đau rồi"), S("看医生","kàn yī shēng","đi khám bác sĩ"), S("脚疼","jiǎo téng","đau chân")],
 sentences=[S("明明，起床！","Míng ming, qǐ chuáng!","Minh Minh, dậy thôi!"),
            S("我今天不去学校了，可以吗？","wǒ jīn tiān bú qù xué xiào le, kě yǐ ma?","Hôm nay con không đi học được không ạ?"),
            S("你怎么了？","nǐ zěn me le?","Con bị sao thế?"),
            S("我脚疼！","wǒ jiǎo téng!","Con đau chân!"),
            S("我们去看医生。","wǒ men qù kàn yī shēng.","Mẹ con mình đi khám bác sĩ."),
            S("我不去医院，我去学校。","wǒ bú qù yī yuàn, wǒ qù xué xiào.","Con không đi bệnh viện, con đi học."),
            S("你脚不疼了？","nǐ jiǎo bù téng le?","Chân con hết đau rồi à?"),
            S("不疼了！","bù téng le!","Hết đau rồi ạ!"),
            S("家里没有牛奶了。","jiā li méi yǒu niú nǎi le.","Nhà hết sữa rồi.")],
 numbers=[],
 song=[],
 talk=[T("😣 Bạn trông không khoẻ","Con hỏi thăm thế nào?","你怎么了？",
         ["你怎么了？","你去哪儿？","你好吗？","你疼不疼？"]),
       T("🦶 Mẹ hỏi: 你怎么了？ Con bị đau chân","Con trả lời sao?","我脚疼！",
         ["我脚疼！","我手疼！","我不疼了。","我去医院。"]),
       T("🏥 Con bị đau, mẹ bảo mẹ con mình đi khám bác sĩ","Mẹ nói thế nào?","我们去看医生。",
         ["我们去看医生。","我们去学校。","你怎么了？","不疼了。"]),
       T("😊 Mẹ hỏi: 你脚不疼了？ Con đã hết đau","Con trả lời sao?","不疼了！",
         ["不疼了！","很疼！","我脚疼！","我不去医院。"],"了 cuối câu: đã khác trước — trước đau, giờ hết đau rồi."),
       T("🙅 Con không muốn đến bệnh viện, con muốn đi học","Con nói sao?","我不去医院，我去学校。",
         ["我不去医院，我去学校。","我去医院。","我不去学校了。","我们去看医生。"])],
 pool=None,
 cloze=[C("你＿＿了？","怎么",["疼","脚","医院"],"Con bị sao thế?"),
        C("我＿＿疼！","脚",["怎么","医院","了"],"Con đau chân!","🦶"),
        C("我们去看＿＿。","医生",["医院","疼","怎么"],"Mẹ con mình đi khám bác sĩ.","👩‍⚕️"),
        C("我不去＿＿，我去学校。","医院",["疼","怎么","脚"],"Con không đi bệnh viện, con đi học.","🏥"),
        C("我手不＿＿了。","疼",["脚","医院","怎么"],"Tay con hết đau rồi."),
        C("家里没有牛奶＿＿。","了",["疼","脚","怎么"],"Nhà hết sữa rồi."),
        C("你的手＿＿了？","怎么",["疼","医院","脚"],"Tay con bị sao thế?")]),

# ───────────────────────────── Bài 11 ─────────────────────────────
dict(no=11, title="我来北京一年了。", sub="Số 零 · thời lượng 分钟 / 年 · 以前",
 words=[W("零","líng","số không","0️⃣"), W("玩","wán","chơi","🎮"), W("分钟","fēn zhōng","phút","⏱️"), W("来","lái","đến","🚶"),
        W("年","nián","năm","📆"), W("学习","xué xí","học, học tập","📚"), W("汉语","Hàn yǔ","tiếng Trung","🇨🇳"),
        W("用","yòng","dùng","🔧"), W("打电话","dǎ diàn huà","gọi điện thoại","📞"), W("以前","yǐ qián","trước đây","⏪")],
 phrases=[S("三点零五","sān diǎn líng wǔ","3 giờ 05"), S("六零七房间","liù líng qī fáng jiān","phòng 607"), S("玩十分钟","wán shí fēn zhōng","chơi mười phút"),
          S("去朋友家玩","qù péng you jiā wán","đến nhà bạn chơi"), S("来北京","lái Běi jīng","đến Bắc Kinh"), S("一年","yì nián","một năm"),
          S("学习汉语","xué xí Hàn yǔ","học tiếng Trung"), S("汉语名字","Hàn yǔ míng zi","tên tiếng Trung"), S("用汉语","yòng Hàn yǔ","dùng tiếng Trung"),
          S("用铅笔写字","yòng qiān bǐ xiě zì","dùng bút chì viết chữ"), S("一年以前","yì nián yǐ qián","một năm trước")],
 sentences=[S("妈妈，几点了？","mā ma, jǐ diǎn le?","Mẹ ơi, mấy giờ rồi ạ?"),
            S("三点零五了。","sān diǎn líng wǔ le.","Ba giờ năm phút rồi."),
            S("我可以去那儿玩十分钟吗？","wǒ kě yǐ qù nàr wán shí fēn zhōng ma?","Con sang đó chơi mười phút được không ạ?"),
            S("我来北京一年了。","wǒ lái Běi jīng yì nián le.","Mình đến Bắc Kinh được một năm rồi."),
            S("我喜欢学习汉语。","wǒ xǐ huan xué xí Hàn yǔ.","Mình thích học tiếng Trung."),
            S("现在我会用汉语打电话了。","xiàn zài wǒ huì yòng Hàn yǔ dǎ diàn huà le.","Bây giờ mình biết gọi điện thoại bằng tiếng Trung rồi."),
            S("我的个子高了。","wǒ de gè zi gāo le.","Mình cao lên rồi."),
            S("朋友们说我比以前漂亮了！","péng you men shuō wǒ bǐ yǐ qián piào liang le!","Các bạn bảo mình xinh hơn trước rồi!")],
 numbers=[["零","líng",0],["一零五","yī líng wǔ",105],["二零三","èr líng sān",203],["六零七","liù líng qī",607],["八零一","bā líng yī",801],["五零九","wǔ líng jiǔ",509]],
 song=[],
 talk=[T("🕒 Con muốn hỏi mẹ mấy giờ rồi","Con hỏi thế nào?","妈妈，几点了？",
         ["妈妈，几点了？","妈妈，我可以玩吗？","现在三点。","妈妈，你呢？"]),
       T("🕞 Bạn hỏi: 几点了？ Đồng hồ chỉ 3 giờ 05","Con trả lời sao?","三点零五了。",
         ["三点零五了。","五点零三了。","三点了。","十分钟。"],"Phút dưới 10 phải đọc 零: 3:05 là 三点零五."),
       T("🎮 Con xin mẹ sang đó chơi mười phút","Con nói thế nào?","我可以去那儿玩十分钟吗？",
         ["我可以去那儿玩十分钟吗？","我玩了十分钟。","几点了？","我来北京一年了。"]),
       T("🏯 Con đến Bắc Kinh được một năm rồi","Con nói thế nào?","我来北京一年了。",
         ["我来北京一年了。","我一年来北京。","我去北京。","北京天气怎么样？"]),
       T("📞 Con khoe bây giờ con biết gọi điện bằng tiếng Trung rồi","Con nói gì?","我会用汉语打电话了。",
         ["我会用汉语打电话了。","我不会说汉语。","我喜欢学习汉语。","我用铅笔写字。"])],
 pool=None,
 cloze=[C("三点＿＿五了。","零",["年","玩","来"],"Ba giờ năm phút rồi."),
        C("我可以玩十＿＿吗？","分钟",["零","以前","汉语"],"Con chơi mười phút được không?"),
        C("我＿＿北京一年了。","来",["玩","用","零"],"Mình đến Bắc Kinh được một năm rồi."),
        C("我喜欢＿＿汉语。","学习",["来","年","零"],"Mình thích học tiếng Trung."),
        C("我会用＿＿打电话了。","汉语",["分钟","以前","年"],"Mình biết gọi điện bằng tiếng Trung rồi.","🇨🇳"),
        C("我比＿＿漂亮了。","以前",["分钟","汉语","零"],"Mình xinh hơn trước rồi."),
        C("我来北京一＿＿了。","年",["零","来","玩"],"Mình đến Bắc Kinh được một năm rồi.","📆"),
        C("我可以去朋友家＿＿吗？","玩",["零","年","以前"],"Con đến nhà bạn chơi được không?")]),
]

MANIFEST_NOTE = "Xin phép, giờ giấc, đồ vật, màu sắc, mua bán, so sánh 比, trợ từ 了"


def syllables(p):
    return [s for s in re.split(r"[\s,.?!;:，。？！]+", p) if s]


def hanzi(s):
    return [c for c in s if "一" <= c <= "鿿"]


def build_pinyin(L, texts_with_p, texts_plain):
    """Bảng chữ → phiên âm cho bài: ghép từ p của từ/câu (ưu tiên), còn lại tra pypinyin."""
    py = {}
    for h, p in texts_with_p:
        chars, syl = hanzi(h), syllables(p)
        if len(chars) == len(syl):
            for c, s in zip(chars, syl):
                py.setdefault(c, s.lower())
    py["不"], py["一"] = "bù", "yī"          # chữ biến điệu: ghi âm gốc như các bài YCT1
    allchars = set(c for t, _ in texts_with_p for c in hanzi(t)) | set(c for t in texts_plain for c in hanzi(t))
    for c, s in FIX.items():
        if c in allchars: py.setdefault(c, s)
    for t in texts_plain:
        for c, s in zip(hanzi(t), [x[0] for x in pinyin("".join(hanzi(t)), style=Style.TONE)]):
            py.setdefault(c, s)
    return py


def check(L):
    errs = []
    pool = L["pool"] or (L["words"] + [S(x["h"], x["p"], x["v"]) for x in L["phrases"]])
    if len(pool) < 5: errs.append("pool < 5")
    for c in L["cloze"]:
        if c["q"].count("＿＿") != 1: errs.append("cloze thiếu/thừa chỗ trống: " + c["q"])
        if c["a"] in c["o"] or len(c["o"]) != 3: errs.append("cloze lựa chọn sai: " + c["q"])
        if len(set(c["o"])) != 3: errs.append("cloze lựa chọn trùng: " + c["q"])
    for t in L["talk"]:
        if t["right"] not in t["opts"]: errs.append("talk đáp án không nằm trong opts: " + t["right"])
        if len(t["opts"]) != 4 or len(set(t["opts"])) != 4: errs.append("talk cần 4 lựa chọn khác nhau: " + t["right"])
    for s in L["sentences"]:
        if len(hanzi(s["h"])) != len(syllables(s["p"])) and "儿" not in s["h"]: errs.append("câu lệch số âm tiết: " + s["h"] + " / " + s["p"])
    for w in L["words"] + L["phrases"]:
        if len(hanzi(w["h"])) != len(syllables(w["p"])) and "儿" not in w["h"]:
            errs.append("từ lệch số âm tiết: " + w["h"] + " / " + w["p"])
    return errs


def build(L):
    pool = L["pool"] or [W(w["h"], w["p"], w["v"], w.get("e", "")) for w in L["words"]]
    if L["pool"] is None and len(pool) < 5:
        pool += [W(x["h"], x["p"], x["v"], "") for x in L["phrases"]]
    talk = []
    for t in L["talk"]:
        say = re.sub(r"[，。？！、]", "", t["right"])
        d = {"show": t["show"], "ask": t["ask"], "say": say, "right": t["right"], "opts": t["opts"]}
        if t.get("note"): d["note"] = t["note"]
        talk.append(d)
    sents = [dict(s, tok=list(s["h"])) for s in L["sentences"]]
    with_p = [(w["h"], w["p"]) for w in L["words"] + L["phrases"]] + [(s["h"], s["p"]) for s in L["sentences"]] + \
             [(n[0], n[1]) for n in L["numbers"]]
    plain = L["song"] + [t["right"] for t in L["talk"]] + [o for t in L["talk"] for o in t["opts"]] + \
            [c["q"].replace("＿＿", c["a"]) for c in L["cloze"]] + [o for c in L["cloze"] for o in c["o"]]
    return {
        "title": L["title"],
        "sub": L["sub"] + " · YCT标准教程2 bài %d" % L["no"],
        "pinyin": build_pinyin(L, with_p, plain),
        "words": L["words"] and [S(w["h"], w["p"], w["v"]) for w in L["words"]],
        "phrases": L["phrases"],
        "sentences": sents,
        "numbers": L["numbers"],
        "song": L["song"],
        "talk": talk,
        "games": {"pool": pool, "cloze": L["cloze"]},
        "audio": {},
    }


def main():
    os.makedirs(OUT, exist_ok=True)
    bad = 0
    for L in LESSONS:
        errs = check(L)
        for e in errs: print("Bài %d: %s" % (L["no"], e))
        bad += len(errs)
    if bad:
        print("Có %d lỗi dữ liệu, chưa ghi file." % bad); sys.exit(1)
    for L in LESSONS:
        d = build(L)
        path = os.path.join(OUT, "bai%d.json" % L["no"])
        with open(path, "w", encoding="utf-8") as f:
            json.dump(d, f, ensure_ascii=False, indent=1)
        print("ghi", os.path.relpath(path, ROOT), "| từ %d · cụm %d · câu %d · talk %d · pool %d · cloze %d · pinyin %d chữ" % (
            len(d["words"]), len(d["phrases"]), len(d["sentences"]), len(d["talk"]), len(d["games"]["pool"]), len(d["games"]["cloze"]), len(d["pinyin"])))
    mp = os.path.join(ROOT, "data", "manifest.json")
    man = json.load(open(mp, encoding="utf-8"))
    for lv in man["levels"]:
        if lv["id"] == "yct2":
            lv["note"] = MANIFEST_NOTE
            lv["lessons"] = [{"id": "bai%d" % L["no"], "no": L["no"], "title": L["title"], "sub": L["sub"]} for L in LESSONS]
    with open(mp, "w", encoding="utf-8") as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
    print("cập nhật data/manifest.json: YCT2 có %d bài" % len(LESSONS))


if __name__ == "__main__":
    main()
