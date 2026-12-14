"""Render the Japanese readings locally. Voice credit: VOICEVOX:四国めたん."""
from pathlib import Path
import csv, sys, os, subprocess, time, random, io, wave, hashlib, json

base=Path(__file__).resolve().parent
kit=Path(os.getenv('VOLT_VOICEVOX',base/'vv5'))
sys.path.insert(0,str(kit/'runtime'))
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
library=next((kit/'bin').rglob('voicevox_onnxruntime.dll'))
s=Synthesizer(Onnxruntime.load_once(filename=str(library)), OpenJtalk(kit/'open_jtalk_dic_utf_8-1.11'),acceleration_mode='CPU',cpu_num_threads=5)
with VoiceModelFile.open(kit/'0.vvm') as model: s.load_voice_model(model)
profiles={
 'hush':(2,.97,.015,.87, .82),
 'soft':(0,1.02,.012,.98,.88),
 'plain':(2,1.115,.018,1.03,.97),
 'alert':(2,1.18,.024,1.13,1),
 'snap':(6,1.17,.013,1.09,1),
 'smile':(0,1.13,.022,1.16,.98),
 'fast':(6,1.225,.025,1.18,1),
 'dry':(2,1.09,-.007,.91,.93)
}
out=base.parent/'voice'
ff=base/'node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
cache=kit/'rendered.json'
prev=json.loads(cache.read_text()) if cache.exists() else {}
def dub(key,profile,text):
    dest=out/(key+'.mp3')
    style,speed,pitch,tone,volume=profiles[profile]
    sig=hashlib.sha1((str(profiles[profile])+text).encode()).hexdigest()
    if dest.exists() and prev.get(key)==sig:return
    r=random.Random(key)
    q=s.create_audio_query(text,style)
    q.speed_scale=speed+r.uniform(-.025,.026)
    q.pitch_scale=pitch+r.uniform(-.005,.005)
    q.intonation_scale=tone
    q.pre_phoneme_length=.045
    q.post_phoneme_length=.12
    q.volume_scale=volume
    for phr in q.accent_phrases:
        if phr.pause_mora:
            phr.pause_mora['vowel_length']=r.uniform(.24,.36) if profile in ['hush','soft'] else r.uniform(.13,.215)
    audio=s.synthesis(q,style)
    secs=len(audio)/48000
    subprocess.run([str(ff),'-v','error','-y','-f','wav','-i','pipe:0','-af','highpass=f=80,acompressor=threshold=0.14:ratio=2:attack=14:release=130:makeup=1.3,alimiter=limit=0.91:level=false','-ar','24000','-b:a','80k',str(dest)],input=audio,check=True)
    prev[key]=sig
    cache.write_text(json.dumps(prev))
    print(key,round(secs,2),q.kana,flush=True)
with open(out/'凛-日语配音.tsv',encoding='utf-8-sig') as f:
    rows=list(csv.reader(f,delimiter='\t'))[1:]
for key,face,profile,cue,cn,jp in rows:
    if len(sys.argv)==1 or key in sys.argv[1:]:dub(key,profile,jp)
