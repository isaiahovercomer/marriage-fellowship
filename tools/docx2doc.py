#!/usr/bin/env python3
"""把 Word（.docx）信息轉成信息選讀用的資料檔 docs/<id>.json。只重新排版，不改動文字。
用法：python3 tools/docx2doc.py <id> <檔案.docx>
段落類型：ttl 篇題｜lb 小標（前言：、讀經：）｜o1 大點（壹、）｜o2 中點（一、）｜o3 小點（1.）｜sc 經文（暗紅）｜ds 敘述（深藍）
"""
import sys, json, re, docx
BIG='壹貳參叁肆伍陸柒捌玖拾'; MID='一二三四五六七八九十'
def tidy(t):
    t=t.replace('\u3000',' ').strip()
    t=re.sub(r'(?<=[\u3000-\u303f\u3400-\u9fff\uff00-\uffef「」『』：])[ \t]+(?=[\u3000-\u303f\u3400-\u9fff\uff00-\uffef「」『』])','',t)   # 中文之間多出來的空白
    return re.sub(r'[ \t]{2,}',' ',t)
def split_verse(t):
    """經文段：出處＋「經文」是暗紅，後面的說明另成一段深藍。回傳 (經文, 說明)；不是經文段回傳 None。"""
    m=re.match(r'^[^「」：]{2,24}[節章]：「',t)
    if not m: return None
    depth=0
    for i,ch in enumerate(t):
        if ch=='「': depth+=1
        elif ch=='」':
            depth-=1
            if depth==0: return t[:i+1],t[i+1:].strip()
    return None
def convert(path):
    out=[]; first=True
    for p in docx.Document(path).paragraphs:
        t=tidy(p.text)
        if not t: continue
        bold=any(r.bold for r in p.runs if r.text.strip())
        if first: out.append(['ttl','',t]); first=False; continue
        m=re.match(r'^([%s]{1,3})、\s*(.+)$'%BIG,t)
        if m and bold: out.append(['o1',m.group(1),m.group(2)]); continue
        m=re.match(r'^([%s]{1,3})、\s*(.+)$'%MID,t)
        if m and bold: out.append(['o2',m.group(1),m.group(2)]); continue
        m=re.match(r'^(\d{1,2})[\.．、]\s*(.+)$',t)
        if m and bold: out.append(['o3',m.group(1),m.group(2)]); continue
        if bold and len(t)<=8 and t.endswith('：'): out.append(['lb','',t]); continue
        v=split_verse(t)
        if v:
            out.append(['sc','',v[0]])
            if v[1]: out.append(['ds','',v[1]])
            continue
        out.append(['ds','',t])
    return out
if __name__=='__main__':
    did,path=sys.argv[1],sys.argv[2]
    blocks=convert(path)
    json.dump({'id':did,'blocks':blocks},open(f'docs/{did}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    from collections import Counter
    print(did,len(blocks),dict(Counter(b[0] for b in blocks)),'chars',sum(len(b[2]) for b in blocks))
