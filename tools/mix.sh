#!/bin/bash
# v13 配乐 = v12 + Gemini 精修：2:50.5 剪接交叉淡化拉长到 2.5s，弦乐进场前 5s 先低通（2.2kHz）再打开；后段推高少 1 dB；
# 2:19.2–2:21.2 锁屏低频脉冲压低 5.5 dB，让钢琴进在干净的呼吸里。
# 用法：bash mix_v13.sh <Says.flac> <Experience.flac> <sfx.wav> [总增益dB]
Y="$1"; E="$2"; FX="$3"; G="${4:-0}"
TMP="${TMPDIR:-/tmp}/v13_mix.wav"
ffmpeg -v error -y -i "$Y" -i "$E" -i "$FX" -filter_complex "\
[0:a]atrim=329.6:423.5,asetpts=PTS-STARTPTS,aresample=48000,asetrate=50854.24,aresample=48000,atempo=0.9438743,volume='pow(10,(-11.5+1.5*min(t/79.2,1))/20)':eval=frame,afade=t=in:d=1.2,afade=t=out:st=89.5:d=3.5:curve=qsin,adelay=29000|29000,apad[s1];\
[1:a]atrim=0:32.03,asetpts=PTS-STARTPTS,aresample=48000,volume='pow(10,(2+2*t/31)/20)':eval=frame,afade=t=in:d=3:curve=qsin,afade=t=out:st=29.53:d=2.5:curve=qsin,adelay=139700|139700,apad[e1];\
[1:a]atrim=197.53:216.98,asetpts=PTS-STARTPTS,aresample=48000,volume='pow(10,(if(lt(t,12.25),-8+4*t/12.25,-4+1*min((t-12.25)/5.2,1)))/20)':eval=frame,asplit[ea][eb];\
[ea]lowpass=f=2200:p=2,afade=t=out:st=2.5:d=3:curve=qsin[eal];[eb]afade=t=in:st=2.5:d=3:curve=qsin[ebh];\
[eal][ebh]amix=inputs=2:normalize=0,afade=t=in:d=2.5:curve=qsin,afade=t=out:st=18.95:d=0.5:curve=qsin,adelay=169230|169230,apad[e2];\
[1:a]atrim=279:294.8,asetpts=PTS-STARTPTS,aresample=48000,volume=2dB,afade=t=in:d=2.0,afade=t=out:st=11.8:d=4.0,adelay=198200|198200,apad[e3];\
[2:a]aresample=48000,volume='if(between(t,139.2,141.7),pow(10,-5.5*min(min((t-139.2)/0.5,1),(141.7-t)/0.5)/20),1)':eval=frame[fx];\
[fx][s1][e1][e2][e3]amix=inputs=5:normalize=0:duration=first,volume=${G}dB,alimiter=limit=0.84:attack=5:release=60:level=false[mix]" -map "[mix]" -c:a pcm_s24le "$TMP"
echo "$TMP"
