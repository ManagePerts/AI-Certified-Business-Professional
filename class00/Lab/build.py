import json
d=open(r"C:/Users/X1/AppData/Local/Temp/claude/5c26d21b309c16c6/8b6d8733-6f97-48f4-9432-29c7f4737b3c/scratchpad/agg.json",encoding='utf-8').read()
open('applicant-insights.html','w',encoding='utf-8').write(open('template.html',encoding='utf-8').read().replace('__DATA__',d))
