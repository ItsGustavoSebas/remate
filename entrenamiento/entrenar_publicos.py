# Entrena la MobileNetV2 de tres salidas (etapa, defectos, producto) con datos públicos CC BY 4.0, en Colab con GPU.
# Es la versión que se corrió el 5-dic-2026 vía el MCP de Colab. Los datos se bajan a /content/datos:
#   agrifresh/  AgriFreshNET (Mendeley 42m5tb7yv9)          banana, tomate, naranja→mandarina, papaya: fresca/semi/podrida
#   agml_*.parquet  Fresh and Rotten Fruits (AgML, HF)      8 frutas, fresca/podrida
#   papa/       PotatoCare (Mendeley 7vm7xskfg4)             sana, podredumbres, golpes
#   verduras/   Verduras de Bangladés (Mendeley b9rvg4f2st)  cebolla y papa, solo el producto
#   moho/       Wikimedia Commons, categorías de moho en fruta (licencia por archivo en licencias.json)
# Un defecto sin etiqueta (-1) no cuenta en la pérdida.
# v2 (EXPERIMENTO, no publicada): mosaicos con vecinas y moho de Commons. Ve el moho en fotos públicas (29/30), pero
# en cajas reales marca moho en bananas sanas y no reconoce el tomate. La publicada en public/modelo es la v1: este mismo
# script sin el bloque de moho ni los mosaicos. Métricas de la v2 en entrenamiento/metricas-v2-experimento.json.
import os, io, glob, random, time
os.environ['TF_USE_LEGACY_KERAS'] = '1'
import numpy as np, tensorflow as tf, tf_keras as keras, pyarrow.parquet as pq
from PIL import Image
random.seed(7); np.random.seed(7); tf.random.set_seed(7)
ETAPAS = ['verde', 'punto', 'madura', 'pasada']
DEFECTOS = ['moho', 'podredumbre', 'golpe', 'herida', 'plaga', 'verdeo', 'brote']
PRODUCTOS = ['banana', 'tomate', 'mandarina', 'papaya', 'papa', 'cebolla']
LADO, D = 96, '/content/datos'

def img(b):
    im = Image.open(b if isinstance(b, str) else io.BytesIO(b)).convert('RGB')
    w, h = im.size; s = min(w, h)
    return np.asarray(im.crop(((w-s)//2, (h-s)//2, (w-s)//2+s, (h-s)//2+s)).resize((LADO, LADO)), np.uint8)

def defe(**k):  # -1 = desconocido
    return np.array([k.get(d, -1) for d in DEFECTOS], np.float32)

X, E, DF, P, FU = [], [], [], [], []
def add(x, etapa, d, prod, fuente):
    X.append(x); E.append(ETAPAS.index(etapa)); DF.append(d); P.append(PRODUCTOS.index(prod) if prod else -1); FU.append(fuente)

PROD = {'banana': 'banana', 'tomato': 'tomate', 'orange': 'mandarina', 'papaya': 'papaya'}
for c in glob.glob(f'{D}/agrifresh/*/*'):
    n = os.path.basename(c).lower(); prod = next((v for k, v in PROD.items() if k in n), None)
    if not prod: continue
    if n.startswith('rotten'): etapa, d = 'pasada', defe(podredumbre=1)
    elif n.startswith('semi'): etapa, d = 'madura', defe()
    else: etapa, d = 'punto', defe(podredumbre=0, moho=0)
    for f in glob.glob(f'{c}/*'): add(img(f), etapa, d, prod, 'agrifresh')
for f in sorted(glob.glob(f'{D}/agml_*.parquet')):
    for _, r in pq.read_table(f).to_pandas().iterrows():
        prod = PROD.get(str(r['fruit_type']).lower())
        rot = int(r['label']) == 1
        add(img(r['image']['bytes']), 'pasada' if rot else 'punto', defe(podredumbre=1) if rot else defe(podredumbre=0, moho=0), prod, 'agml')
for c in glob.glob(f'{D}/papa/**/', recursive=True):
    n = os.path.basename(c.rstrip('/')).lower(); fs = [f for f in glob.glob(f'{c}*') if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    if not fs: continue
    if 'healthy' in n: etapa, d = 'punto', defe(podredumbre=0, moho=0, golpe=0)
    elif 'rot' in n: etapa, d = 'pasada', defe(podredumbre=1)
    elif 'bruis' in n: etapa, d = 'punto', defe(golpe=1, podredumbre=0, moho=0)
    else: continue
    for f in fs: add(img(f), etapa, d, 'papa', 'potatocare')
for c in glob.glob(f'{D}/verduras/**/', recursive=True):
    n = os.path.basename(c.rstrip('/')).lower()
    prod = 'cebolla' if 'onion' in n else 'papa' if 'potato' in n else None
    if not prod: continue
    for f in [f for f in glob.glob(f'{c}*') if f.lower().endswith(('.jpg', '.jpeg', '.png'))][:600]: add(img(f), 'punto', defe(), prod, 'verduras')
# Moho de Commons: el producto sale del nombre si se puede; la podredumbre no se sabe.
import json as _json
NOMBRES = {'banan': 'banana', 'tomat': 'tomate', 'orange': 'mandarina', 'mandarin': 'mandarina', 'clementin': 'mandarina', 'tangerin': 'mandarina',
           'lemon': 'mandarina', 'citrus': 'mandarina', 'papaya': 'papaya', 'potato': 'papa', 'onion': 'cebolla'}
lic = _json.load(open(f'{D}/moho/licencias.json')) if os.path.exists(f'{D}/moho/licencias.json') else {}
for nombre, info in lic.items():
    t = (info['titulo'] + ' ' + info['categoria']).lower()
    if 'microscop' in t: continue  # fotos de microscopio: no se parecen a lo que ve un teléfono
    prod = next((v for k, v in NOMBRES.items() if k in t), None)
    try: add(img(f'{D}/moho/{nombre}'), 'pasada', defe(moho=1), prod, 'commons-moho')
    except Exception as e: print('salto', nombre, e)
print('total', len(X), flush=True)

X = np.stack(X); E = np.array(E); DF = np.stack(DF); P = np.array(P); FU = np.array(FU)
# shortcut: separación al azar por imagen; AgriFreshNET fotografía las mismas frutas varios días, así que puede haber fuga.
idx = np.random.permutation(len(X)); corte = int(len(X) * 0.15); pru, ent = idx[:corte], idx[corte:]

def mosaico(i):
    # Como un recorte de la app: la fruta al centro y pedazos de vecinas del mismo producto en los bordes.
    mismo = np.where((P == P[i]) & (FU != 'commons-moho'))[0] if P[i] >= 0 else np.arange(len(X))
    t = np.zeros((3 * LADO, 3 * LADO, 3), np.uint8)
    for k in range(9):
        y, x = divmod(k, 3)
        t[y*LADO:(y+1)*LADO, x*LADO:(x+1)*LADO] = X[i] if k == 4 else X[np.random.choice(mismo)]
    lado = np.random.randint(LADO + 8, int(LADO * 1.45)); c0 = (3 * LADO - lado) // 2
    return np.asarray(Image.fromarray(t[c0:c0+lado, c0:c0+lado]).resize((LADO, LADO)), np.uint8)
extra = [i for i in ent if np.random.rand() < .5]
X = np.concatenate([X, np.stack([mosaico(i) for i in extra])]); E = np.concatenate([E, E[extra]]); DF = np.concatenate([DF, DF[extra]])
P = np.concatenate([P, P[extra]]); FU = np.concatenate([FU, FU[extra]]); ent = np.concatenate([ent, np.arange(len(X) - len(extra), len(X))])
print('con mosaicos', len(ent), 'para entrenar', flush=True)

def ys(i): return {'etapa': keras.utils.to_categorical(E[i], 4), 'defectos': DF[i], 'producto': keras.utils.to_categorical(np.maximum(P[i], 0), 6)}
def sw(i): return {'etapa': np.ones(len(i), np.float32), 'defectos': np.ones(len(i), np.float32), 'producto': (P[i] >= 0).astype(np.float32)}
def bce(y, p):
    k = tf.cast(y >= 0, tf.float32); y0 = tf.maximum(y, 0.)
    return tf.reduce_sum(keras.backend.binary_crossentropy(y0, p) * k * (1. + y0), -1) / tf.maximum(tf.reduce_sum(k, -1), 1.)

base = keras.applications.MobileNetV2(input_shape=(LADO, LADO, 3), alpha=0.35, include_top=False, weights='imagenet'); base.trainable = False
entrada = keras.Input((LADO, LADO, 3)); x = keras.layers.Rescaling(2., offset=-1.)(entrada); x = base(x, training=False)
x = keras.layers.GlobalAveragePooling2D()(x); x = keras.layers.Dropout(.3)(x)
m = keras.Model(entrada, [keras.layers.Dense(4, activation='softmax', name='etapa')(x),
                          keras.layers.Dense(7, activation='sigmoid', name='defectos')(x),
                          keras.layers.Dense(6, activation='softmax', name='producto')(x)])
aum = keras.Sequential([keras.layers.RandomFlip('horizontal_and_vertical'), keras.layers.RandomRotation(.1), keras.layers.RandomBrightness(.15, value_range=(0, 1))])
def ds(i, lote=64):
    d = tf.data.Dataset.from_tensor_slices((X[i], ys(i), sw(i))).shuffle(len(i), seed=7).batch(lote)
    return d.map(lambda a, b, c: (aum(tf.cast(a, tf.float32) / 255., training=True), b, c)).prefetch(4)
def comp(lr):
    m.compile(keras.optimizers.Adam(lr), loss={'etapa': 'categorical_crossentropy', 'defectos': bce, 'producto': 'categorical_crossentropy'},
              loss_weights={'etapa': 1., 'defectos': 2., 'producto': .5}, metrics={'etapa': 'accuracy', 'producto': 'accuracy'})
t0 = time.time()
comp(1e-3); m.fit(ds(ent), epochs=10, verbose=2)
base.trainable = True
for c in base.layers[:-30]: c.trainable = False
comp(1e-5); m.fit(ds(ent), epochs=10, verbose=2)
print('entrenado en', round(time.time() - t0), 's', flush=True)
keras.Model(m.inputs, m.outputs).save('/content/remate.h5', include_optimizer=False)
np.savez_compressed('/content/datos_prueba.npz', X=X[pru], E=E[pru], DF=DF[pru], P=P[pru], FU=FU[pru])
print('LISTO', flush=True)
