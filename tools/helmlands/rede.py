"""A rede das Helmlands de 1370: fonte única dos lugares e das estradas. Pontos em 2400 x 1600.
Cada lugar: id, nome, x, y, tipo, grade (0, 1, 4 ou 9), casa, terreno em volta. novo=True: lugar criado para o jogo."""
W, H = 2400, 1600
N = [
 ('arabel','Arabel',1400,830,'cidade',9,'marliir'),
 ('flores','Cidade das Flores',1090,800,'vila',0,'darendaal'),
 ('eveningstar','Eveningstar',735,805,'cidade',9,'coroa'),
 ('tyrluk','Tyrluk',285,730,'cidade',9,'erdusking'),
 ('torrinville','Torrinville',640,440,'vila',0,'ambruar'),
 ('quedas','Gruta das Quedas',215,400,'ruina',0,None),
 ('solar','Solar Velho dos Staghunt',830,590,'solar',0,'staghunt'),
 ('redspring','Redspring',1060,590,'forte',4,'wyrvar'),
 ('sequoias','Clareira das Sequoias',1110,370,'passagem',0,None),
 ('bridlehold','Pastos de Bridlehold',1400,440,'vila',0,None),
 ('slingdyke','Slingdyke',1440,625,'torre',1,'coroa'),
 ('crag','Castelo Crag',1700,380,'forte',4,'emmarask'),
 ('lastrest','Lastrest',1960,250,'forte',4,'longbrooke'),
 ('passo','Passo dos Gnolls',2200,290,'passagem',0,None),
 ('wyvernwatch','Wyvernwatch',2220,520,'forte',4,'coroa'),
 ('wingaxe','Wingaxe',1820,600,'vila',0,'axehand'),
 ('border','Border Outpost',1790,790,'torre',1,'coroa'),
 ('estalagem','Estalagem Queimada',1570,510,'ruina',0,None),
 ('bospir','Bospir',1880,985,'vila',0,'darstan'),
 ('yeoman','Yeoman Bridge',1830,1210,'ponte',0,'stonetower'),
 ('cais','Cais do Wyvern',2020,1430,'vila',0,None),
 ('blisterfoot','Blisterfoot',1330,1090,'vila',0,'loround'),
 ('aunkspear','Aunkspear',1420,1400,'cidadela',0,'aunkspear'),
 ('knightswood','Knightswood',890,1250,'vila',0,'brassfinger'),
 ('dhedluk','Dhedluk',390,1190,'vila',0,'dracohorn'),
 ('collinwood','Collinwood',300,960,'aldeia',0,None),
 ('clareira','Clareira Sem Nome',220,1410,'ruina',0,None),
 ('stag','Stag Steads',640,1440,'solar',0,'eldroon'),
 ('vau','Vau do Starwater',985,1040,'passagem',0,None),
 ('campo','Campo Sem Pássaros',2130,900,'vila',0,None),
 ('plungepool','Ponte do Plungepool',500,790,'ponte',0,'coroa'),
 ('vale','Vale da Tempestade',430,545,'aldeia',0,None),
 ('porta','Porta de Grodd',2230,715,'portal',0,None),
]
# (de, para, tipo): real = estrada; trilha; dificil = serra ou mata fechada
E = [('arabel','flores','real'),('arabel','redspring','trilha'),('arabel','slingdyke','real'),('arabel','wingaxe','trilha'),('arabel','border','real'),('arabel','bospir','trilha'),('arabel','blisterfoot','real'),
 ('flores','eveningstar','real'),('flores','redspring','trilha'),('flores','vau','trilha'),
 ('eveningstar','plungepool','real'),('plungepool','tyrluk','real'),('eveningstar','solar','trilha'),('eveningstar','vau','trilha'),
 ('solar','redspring','trilha'),('solar','torrinville','trilha'),('torrinville','vale','trilha'),('vale','quedas','dificil'),('vale','plungepool','trilha'),('quedas','tyrluk','dificil'),
 ('redspring','sequoias','dificil'),('sequoias','bridlehold','dificil'),('sequoias','torrinville','dificil'),('bridlehold','slingdyke','trilha'),('bridlehold','crag','trilha'),
 ('slingdyke','estalagem','real'),('estalagem','crag','real'),('crag','lastrest','trilha'),('lastrest','passo','trilha'),('passo','wyvernwatch','dificil'),
 ('estalagem','wingaxe','trilha'),('wingaxe','wyvernwatch','dificil'),('wingaxe','border','trilha'),('border','campo','trilha'),('border','wyvernwatch','trilha'),('campo','bospir','trilha'),('wyvernwatch','porta','dificil'),('porta','campo','dificil'),
 ('bospir','yeoman','trilha'),('yeoman','cais','trilha'),('yeoman','aunkspear','trilha'),('yeoman','blisterfoot','trilha'),('blisterfoot','aunkspear','real'),('cais','aunkspear','trilha'),
 ('vau','knightswood','dificil'),('vau','blisterfoot','trilha'),('knightswood','stag','trilha'),('knightswood','aunkspear','trilha'),('stag','dhedluk','trilha'),('stag','clareira','dificil'),('dhedluk','clareira','dificil'),('dhedluk','collinwood','trilha'),('collinwood','tyrluk','trilha'),('dhedluk','plungepool','trilha'),('dhedluk','knightswood','trilha')]
RIOS = {
 'Rio Plungepool': [(190,425),(300,500),(345,620),(440,700),(500,790),(560,900),(520,1010),(545,1120),(500,1260),(520,1370),(400,1480),(370,1600)],
 'Rio Starwater': [(900,280),(860,380),(915,480),(740,640),(700,740),(735,850),(700,950),(790,1040),(930,1040),(1050,1130),(1010,1230),(1130,1340),(1120,1470),(1190,1600)],
 'Rio Sword': [(1290,330),(1310,450),(1270,560),(1340,680),(1380,760),(1480,870),(1610,900),(1680,1010),(1790,1090),(1830,1210),(1900,1290),(2010,1330)],
}
I = {n[0]: i for i, n in enumerate(N)}
if __name__ == '__main__':
    assert len(I) == len(N); g = {k: set() for k in I}
    for a, b, t in E: g[a].add(b); g[b].add(a)
    v, f = {'arabel'}, ['arabel']
    while f:
        for k in g[f.pop()]:
            if k not in v: v.add(k); f.append(k)
    assert v == set(I); print(len(N), 'lugares', len(E), 'estradas; saídas de Arabel:', len(g['arabel']))
