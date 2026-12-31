from pathlib import Path
import subprocess,sys
folder=Path(__file__).resolve().parent
for name in ['step_01_download.py','step_02_clean.py','step_03_replay.py']:
    print('\n'+name,flush=True)
    subprocess.run([sys.executable,str(folder/name)],cwd=folder,check=True)
print('Figure:',folder/'results'/'replay.png')
