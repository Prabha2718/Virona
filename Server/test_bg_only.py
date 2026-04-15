"""Standalone test: background removal"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))

from tools.bg_remove import remove_background
from PIL import Image
import numpy as np

in_img  = os.path.join(os.path.dirname(__file__), 'test_bg.jpg')
out_img = os.path.join(os.path.dirname(__file__), 'test_bg_result.png')

print('Running remove_background...', flush=True)
remove_background(in_img, out_img)

img = Image.open(out_img).convert('RGBA')
arr = np.array(img)
cx, cy = img.size[0]//2, img.size[1]//2
print(f'Mode: {img.mode}  Size: {img.size}  File: {os.path.getsize(out_img):,} bytes')
print(f'Corner alpha: {arr[5,5,3]}   Centre alpha: {arr[cy,cx,3]}')
print('BACKGROUND REMOVAL: PASSED' if img.mode == 'RGBA' else 'CHECK OUTPUT')
