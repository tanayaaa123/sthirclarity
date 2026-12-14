import pdfplumber,json,re
ch=[];part="Start here";last=0
def add(b): ch[-1]["blocks"].append(b)
import sys
with pdfplumber.open(sys.argv[1]) as pdf:
  for pg in pdf.pages:
    pg=pg.filter(lambda o: not (o['object_type'] in ('rect','curve') and o['height']>500))
    tabs=pg.find_tables(); items=[(t.bbox[1],'table',t) for t in tabs]
    for l in pg.extract_text_lines():
      if any(t.bbox[1]-1<=l['top']<=t.bbox[3] for t in tabs) or re.match(r'^\d+ / \d+$',l['text']): continue
      items.append((l['top'],'line',l))
    prev=-99
    for top,k,o in sorted(items,key=lambda x:x[0]):
      if k=='table':
        r=[[(c or '').replace('\n',' ') for c in x] for x in o.extract()]
        if ch:
          b=ch[-1]["blocks"]
          if b and b[-1]['t']=='table' and b[-1]['head']==r[0]: b[-1]['rows']+=r[1:]
          else: add({'t':'table','head':r[0],'rows':r[1:]})
        prev=-99; continue
      s=o['text'];size=o['chars'][0]['size']
      if size>20: continue
      if size>15:
        if s.startswith('Part '): part=s; continue
        ch.append({'title':s,'part':part,'blocks':[]}); prev=-99; continue
      if not ch: continue
      b=ch[-1]["blocks"]
      start=top-prev>21 or re.match(r'^\d\. ',s)
      cont=prev==-99 and b and b[-1]['t']!='table' and not re.search(r'[.!?"”:]$',b[-1]['text'])
      if b and b[-1]['t']!='table' and (cont or (not start and prev!=-99)): b[-1]['text']+=' '+s
      else: add({'t':'p','text':s})
      prev=top
for c in ch:
  for b in c['blocks']:
    if b['t']=='p':
      for key,t in (('Say this:','say'),('The fear:','fear'),('Try it:','try')):
        if b['text'].startswith(key): b['t']=t;b['text']=b['text'][len(key):].strip().strip('"')
json.dump(ch,open(sys.argv[2],"w"),ensure_ascii=False)
print(len(ch),[c['title'][:14] for c in ch])
