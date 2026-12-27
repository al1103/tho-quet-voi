"""Dung lai toan bo model trong assets/.

  blender --background --python blender/build.py

Hoac chay tung file: props.py / cat.py / people.py / room.py
"""
import subprocess, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPTS = ['props.py', 'cat.py', 'people.py', 'room.py', 'tea.py']

if __name__ == '__main__':
    exe = sys.argv[0] if sys.argv[0].endswith('.exe') else None
    import bpy
    exe = bpy.app.binary_path
    for s in SCRIPTS:
        p = os.path.join(HERE, s)
        if not os.path.exists(p):
            print('BO QUA (chua co):', s)
            continue
        print('=== dung', s)
        r = subprocess.run([exe, '--background', '--python', p], capture_output=True, text=True)
        tail = [l for l in r.stdout.splitlines() if 'EXPORTED' in l or 'Error' in l]
        print('\n'.join(tail) or r.stderr[-500:])
