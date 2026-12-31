from pathlib import Path
import hashlib, tarfile
from urllib.request import urlopen

folder = Path(__file__).resolve().parent/'raw'
folder.mkdir(exist_ok=True)
stem = 'Zang_et_al_2018_AJ_156_236_data'
url = 'https://kmtnet.kasi.re.kr/ulens/kmtnet_data_archive/data_tarballs/'+stem+'.tar.gz'
archive = folder / (stem+'.tar.gz')
expected = '235cee54c784896fdc9d4bd2b9bc4794d45eb5d9ed508fd145ba5db3f7d2b8f9'
if archive.exists():
    data = archive.read_bytes()
else:
    print('KASI:', url, flush=True)
    with urlopen(url,timeout=75) as response:
        data = response.read(25_000_000)
if hashlib.sha256(data).hexdigest() != expected:
    raise SystemExit('Archive checksum mismatch. Check the KASI source before extraction.')
if not archive.exists():
    archive.write_bytes(data)
with tarfile.open(archive,'r:gz') as tar:
    for site in ('KMTA','KMTC','KMTS'):
        name = site + '_I.pysis.mag'
        member = tar.getmember(stem+'/photometry/'+name)
        if not member.isfile() or member.size > 1_000_000:
            raise ValueError(name)
        buf = tar.extractfile(member).read()
        (folder/name).write_bytes(buf)
        print(name, len(buf.splitlines()), 'rows')
print('Data:', folder)
