from PIL import Image, ImageEnhance
p=r'C:\Users\L16S\.dsh\attachments\v1\objects\64\64bbc9690c274a1455055fa9c6d1bf741af75272aad063309539ce52f2d2eebc'
im=Image.open(p).convert('RGB'); px=im.getdata(); from collections import Counter; c=Counter(px); print('top colors',c.most_common(6)); print('range',im.getextrema());
crop=im.crop((0,50,520,220)).resize((1040,340)); crop=ImageEnhance.Brightness(crop).enhance(3.0); crop.save('tests_output_crop_zoom.png')
