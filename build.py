"""Build a standalone studio without distributing any local binary assets."""
import base64, hashlib, io, json, math, random, struct, wave
from pathlib import Path

BASE = Path(__file__).resolve().parent

def source(name):
    return (BASE/'studio'/name).read_text(encoding='utf-8')

def b64(data):
    return base64.b64encode(data).decode('ascii')

def tone():
    rng = random.Random(55)
    samples = []
    rate = 24000
    strikes = [(.18,1),(.65,.65),(1.05,.92),(1.32,.39),(3.26,.56),(3.96,.88),(4.45,.67),(5,1),(5.53,.5)]
    for i in range(rate*6):
        t = i/rate
        def wave_at(hz):
            return math.sin(2*math.pi*t*hz)
        amplitude = .005*rng.uniform(-1,1)
        for start, weight in strikes:
            if 0 < t-start < .4:
                amplitude += weight*math.exp(-22*(t-start))*(.12*rng.uniform(-1,1)+.54*wave_at(114)+.21*wave_at(286))
        if 1.5 < t < 3:
            amplitude += math.sin(math.pi*(t-1.5)/1.5)**2*(.35*wave_at(215)+.28*wave_at(323)+.1*wave_at(645))
        samples.append(int(amplitude*26700))
    buf = io.BytesIO()
    with wave.open(buf,'wb') as out:
        out.setparams((1,2,rate,0,'NONE','NONE'))
        out.writeframes(struct.pack('<%dh'%len(samples),*samples))
    bands = [samples[j*len(samples)//128:(j+1)*len(samples)//128] for j in range(128)]
    levels = [(sum(n*n for n in band)/len(band))**.25 for band in bands]
    peak = max(levels)
    return buf.getvalue(), [round(v/peak,3) for v in levels]

def sound_js(audio=True):
    raw, envelope = tone()
    js = 'const sampleEnvelope='+json.dumps(envelope)+',sampleHash="'+hashlib.sha256(raw).hexdigest()+'"'
    if audio:
        js += ',sampleWave="data:audio/wav;base64,'+b64(raw)+'"'
    return js+';'

def studio():
    bag = (BASE/'store/assets/tote.svg').read_bytes()
    # Embed only the appearance component so offline artwork does not load shop code.
    ui = (BASE/'store/ui.css').read_text(encoding='utf-8')
    styles = ui[ui.index('/* Shared appearance.'):ui.index('/* End of shared appearance */')]
    js = (BASE/'store/shared.js').read_text(encoding='utf-8')
    control = js[:js.index('// End of shared appearance')]
    head = source('head').replace('<style>', '<style>\n'+styles)
    head = head.replace('</head>', '<script>'+control+'</script></head>')
    return '\n'.join([head,source('art.js'),source('people.js'),source('lettering.js'),
        source('press.js'),sound_js(),source('retail.js'),source('live.js'),
        'const canvasBase64="'+b64(bag)+'";',source('card.js'),source('app.js'),source('record.js'),
        '</script></body></html>'])


def painter():
    """Use the same drawing and audio code in the store and studio."""
    def before(name, marker):
        text = source(name)
        if marker not in text:
            raise ValueError("missing JS boundary in "+name)
        return text.split(marker,1)[0]
    return '\n'.join([source('art.js'), source('people.js'),
        before('lettering.js','function typePanel'), sound_js(False),
        source('live.js').splitlines()[0],before('retail.js','const fresh='),
        before('card.js','const bagUrl='),
        "async function extract(file){"+before('app.js','async function useAudio').split('async function extract(file){',1)[1],
        source('catalog.js')]).encode('utf8')

if __name__ == '__main__':
    out = BASE/'dist'/'studio.html'
    out.parent.mkdir(exist_ok=True)
    out.write_text(studio(),encoding='utf-8')
    print(out)
