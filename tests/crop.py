from PIL import Image, ImageEnhance
p=r'C:\Users\L16S\.dsh\attachments\v1\objects\64\64bbc9690c274a1455055fa9c6d1bf741af75272aad063309539ce52f2d2eebc'
im=Image.open(p).convert('RGB'); print(im.size)
crop=im.crop((0,0,700,500)); crop.save('tests_output_crop.png')
crop2=ImageEnhance.Brightness(crop).enhance(4.0); crop2.save('tests_output_crop_bright.png')
print('saved')
