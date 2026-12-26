"""Put this month's question set into streak/bank. Usage: STREAK_KEY=... python3 tools/streak_rotate.py [YYYY-MM]
Six encrypted sets of 1,500 questions run in turn, starting with set1 in January 2027."""
import datetime,gzip,json,os,subprocess,sys
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ist=datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=5,minutes=30)
y,m=map(int,(sys.argv[1] if len(sys.argv)>1 else ist.strftime('%Y-%m')).split('-'))
n=((y-2027)*12+m-1)%6+1
raw=subprocess.run(['openssl','enc','-d','-aes-256-cbc','-pbkdf2','-iter','200000','-pass','env:STREAK_KEY','-in',f'{root}/tools/streak_sets/set{n}.enc'],capture_output=True,check=True).stdout
parts=json.loads(gzip.decompress(raw))
qs=[q for p in parts for q in p]
assert len(parts)==10 and len(qs)>=1400 and all(len(q['options'])==4 and 0<=q['ans']<4 and q['exp'] for q in qs),'set failed its check'
for i,p in enumerate(parts):
    with open(f'{root}/streak/bank/{i:02d}.json','w') as f:f.write('[\n'+',\n'.join(json.dumps(q,ensure_ascii=False,separators=(',',':')) for q in p)+'\n]')
print(f'{y}-{m:02d}: set{n}, {len(qs)} questions')
