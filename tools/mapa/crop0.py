from PIL import Image
im=Image.open('/tmp/claude-0/s/466473674924/scratchpad/mapa/cormyr-original.jpg').convert('RGB')
im.crop((560,40,1100,400)).resize((1620,1080),Image.LANCZOS).save('/tmp/claude-0/s/466473674924/scratchpad/mapa/work/c1.png')
im.crop((1040,40,1600,413)).resize((1680,1119),Image.LANCZOS).save('/tmp/claude-0/s/466473674924/scratchpad/mapa/work/c2.png')
