#!/usr/bin/env python3
"""把 ezoe.work 的《初信造就》簡體網頁（另存為 <來源目錄>/live-2026-<篇號>.html）轉成站內閱讀資料檔 <輸出目錄>/cx-<篇號>.json（繁體）。
只轉字形與排版（含恢復本／職事慣用字修正），不改動文字內容。用法：python3 tools/ezoe2doc.py <來源目錄> <輸出目錄>
"""
import re, json, sys
from html.parser import HTMLParser
from collections import Counter
import opencc
CC = opencc.OpenCC('s2tw')
# 恢復本／職事慣用字修正（簡轉繁後套用）
FIX = [
 ('裡面','裏面'),('裡頭','裏頭'),('這裡','這裏'),('那裡','那裏'),('哪裡','哪裏'),
 ('矇頭','蒙頭'),('矇恩','蒙恩'),('矇召','蒙召'),('宣佈','宣布'),
 ('臺灣','台灣'),('臺','台'),('汙','污'),('叄','參'),('什麼','甚麼'),('舍己','捨己'),('台風','颱風'),('痴','癡'),
]
def fix(t):
    t = CC.convert(t)
    for a,b in FIX: t = t.replace(a,b)
    t = t.replace('裡','裏')
    t = re.sub(r'(?<!十)(?<![0-9０-９一二三四五六七八九千百])里(?!路)', '裏', t)   # 方位的「里」→「裏」；保留「二十里」這類里程
    t = t.replace('“','「').replace('”','」').replace('‘','『').replace('’','』')
    t = t.replace('\u3000',' ').strip()
    t = re.sub(r'[ \t]{2,}',' ',t)
    return t
class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.stack=[]; s.out=[]; s.inmain=False; s.chap=[]
    def handle_starttag(s,tag,attrs):
        a=dict(attrs)
        if tag=='div':
            kind=None
            if a.get('class')=='main': s.inmain=True; kind='main'
            elif a.get('id')=='chap1': kind='chap'
            elif a.get('id')=='c': kind='c'
            elif (a.get('class') or '') in ('cn1','cn2','cn3'): kind=a.get('class')
            elif s.stack and s.stack[-1][0] in ('cn1','cn2','cn3') and list(a)==['style']: kind='num'
            s.stack.append([kind,[]])
        elif tag=='br' and s.stack: s.stack[-1][1].append('\n')
    def handle_endtag(s,tag):
        if tag=='div' and s.stack:
            kind,txt=s.stack.pop()
            t=''.join(txt).strip()
            if kind=='chap': s.chap.append(t)
            elif kind in ('c','cn1','cn2','cn3'): s.out.append((kind,t))
            if kind=='main': s.inmain=False
            elif s.stack and kind in ('num',):
                s.stack[-1][1].append(t+' ')
    def handle_data(s,d):
        if s.stack: s.stack[-1][1].append(d)
BIG='壹貳參叁肆伍陸柒捌玖拾'; MID='一二三四五六七八九十'
def blocks_for(path):
    p=P(); p.feed(open(path,encoding='utf-8').read())
    title=' '.join(fix(c) for c in p.chap)
    out=[['ttl','',title]]
    for k,t in p.out:
        t=fix(t)
        if not t: continue
        if k=='cn1':
            m=re.match(r'^([%s]{1,3})\s+(.+)$'%BIG,t)
            out.append(['o1',m.group(1),m.group(2)] if m else ['lb','',t]); continue
        if k=='cn2':
            m=re.match(r'^([%s]{1,3})\s+(.+)$'%MID,t)
            out.append(['o2',m.group(1),m.group(2)] if m else ['lb','',t]); continue
        if k=='cn3':
            m=re.match(r'^(\d{1,2})\s+(.+)$',t)
            out.append(['o3',m.group(1),m.group(2)] if m else ['lb','',t]); continue
        out.append(['ds','',t])
    return out, p.out
# 讀經段落：照站內既有格式，「讀經：」標為 lb，其後的經文段標為 sc（暗紅）
def mark_scripture(blocks):
    for i,b in enumerate(blocks):
        if b[0]=='ds' and b[2]=='讀經：':
            b[0]='lb'; j=i+1
            while j<len(blocks) and blocks[j][0]=='ds' and '：「' in blocks[j][2][:16] and blocks[j][2].rstrip().endswith('」'):
                blocks[j][0]='sc'; j+=1
    return blocks

if __name__=='__main__':
    src, outdir = sys.argv[1], sys.argv[2]
    for n in (30,31,32):
        did='cx-%d'%n
        blocks, raw = blocks_for('%s/live-2026-%d.html'%(src,n))
        blocks=mark_scripture(blocks)
        json.dump({'id':did,'blocks':blocks},open('%s/%s.json'%(outdir,did),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
        print(did, blocks[0][2], len(blocks), dict(Counter(b[0] for b in blocks)), 'chars', sum(len(b[2]) for b in blocks), 'raw paras', len([r for r in raw if r[0]!='?']))
