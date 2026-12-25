"""Synthesize short voice lines for the studio. Usage: python tts.py input.json outdir
Input: {"voice":"en-US-AvaNeural","rate":"+3%","lines":[{"id":"s1","text":"..."}]}
Writes <outdir>/<id>.mp3 and <outdir>/tts.json with per-line status/duration. Per-line failures never abort the batch.
"""
import asyncio, json, os, subprocess, sys
import edge_tts


def probe(path):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', path], text=True)
    return float(out.strip())


async def synth(line, voice, rate, outdir):
    mp3 = os.path.join(outdir, line['id'] + '.mp3')
    last = None
    for attempt in range(1, 4):
        try:
            comm = edge_tts.Communicate(line['text'], voice, rate=rate)
            audio = bytearray()
            async for chunk in comm.stream():
                if chunk['type'] == 'audio':
                    audio.extend(chunk['data'])
            if len(audio) < 500:
                raise RuntimeError('empty tts result')
            with open(mp3, 'wb') as f:
                f.write(audio)
            return {'id': line['id'], 'mp3': mp3, 'duration': probe(mp3), 'text': line['text']}
        except Exception as e:
            last = str(e)
            await asyncio.sleep(1.2)
    return {'id': line['id'], 'error': last, 'text': line['text']}


async def main():
    inp, outdir = sys.argv[1], sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    spec = json.load(open(inp, encoding='utf8'))
    voice = spec.get('voice', 'en-US-AvaNeural')
    rate = spec.get('rate', '+3%')
    lines = await asyncio.gather(*[synth(line, voice, rate, outdir) for line in spec['lines']])
    json.dump({'lines': lines}, open(os.path.join(outdir, 'tts.json'), 'w', encoding='utf8'), indent=2)
    print('tts lines:', len(lines), 'ok:', sum(1 for l in lines if not l.get('error')))


if __name__ == '__main__':
    asyncio.run(main())
