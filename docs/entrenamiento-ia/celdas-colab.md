# Celdas del notebook de Colab

Celdas que se corrieron en Google Colab (GPU T4) el 5-dic-2026, en orden y con su propósito. Este archivo lo cita la implementación del modelo, en [README.md](README.md).

**Cómo se corrieron:**
- Desde Claude Code, con el MCP de Colab. Las tareas largas (descargas y entrenamiento) se lanzan **en segundo plano** y otra celda revisa su registro. Si una celda espera a un proceso largo, Colab bloquea las demás.
- **Una celda de seguimiento se reusó** con distintos comandos; aquí aparece una sola vez (celda 6).
- **Modelo publicado:** es la v1, que es el script de la celda 4 **sin** el bloque de moho de Commons ni los mosaicos.

Para repetirlo: abrir un cuaderno nuevo con GPU T4 (*Entorno de ejecución → Cambiar tipo de entorno de ejecución*) y correr las celdas en este orden.

---

## Celda 1. Comprobar la GPU

**Para qué:** confirmar que el entorno tiene GPU (T4), la versión de TensorFlow y el espacio en disco. Sin GPU, el entrenamiento tarda 10 a 20 veces más.

```python
!nvidia-smi --query-gpu=name,memory.total --format=csv || echo SIN_GPU
!python -c "import tensorflow as tf;print(tf.__version__)"
!df -h /content | tail -1
```

## Celda 2. Descargar AgriFreshNET y Fresh and Rotten Fruits

**Para qué:** bajar los dos conjuntos de frutas.
- AgriFreshNET viene como un zip de 332 MB desde la API pública de Mendeley.
- Fresh and Rotten Fruits son 4 archivos parquet desde Hugging Face.

Los dos son CC BY 4.0.

```python
%%bash
set -e
mkdir -p /content/datos && cd /content/datos
wget -q -O agrifresh.zip "https://data.mendeley.com/public-files/datasets/42m5tb7yv9/files/7b216853-8f3b-47fd-b1ae-df88a367a1d1/file_downloaded"
unzip -q -o agrifresh.zip -d agrifresh
for i in 0 1 2 3; do wget -q -O agml_$i.parquet "https://huggingface.co/datasets/Project-AgML/fresh_rotten_fruit_classification/resolve/main/raw/train-0000$i-of-00004.parquet"; done
du -sh /content/datos/*
```

## Celda 3. Descargar papa y cebolla (en segundo plano)

**Para qué:** bajar PotatoCare (95 MB, papa sana, podrida y golpeada) y Verduras de Bangladés (2 GB, de donde salen las cebollas y las papas). Se lanza con `nohup` para no bloquear el cuaderno, y el avance queda en `bajar.log`.

```python
%%bash
cd /content/datos
cat > bajar.sh <<'EOF'
set -x
wget -q -O papa.zip "https://data.mendeley.com/public-files/datasets/7vm7xskfg4/files/13c8e34b-e667-493c-9a6e-28c812548f90/file_downloaded" && unzip -q -o papa.zip -d papa
wget -q -O verduras.zip "https://data.mendeley.com/public-files/datasets/b9rvg4f2st/files/815e9f04-3d17-4eaa-9998-c81aeabfd78f/file_downloaded" && unzip -q -o verduras.zip -d verduras
echo LISTO
EOF
nohup bash bajar.sh > bajar.log 2>&1 &
echo lanzado
```

## Celda 4. Escribir el script de entrenamiento

**Para qué:** dejar en `/content/entrenar.py` el script que:
1. carga las imágenes y las lleva a 96 × 96 con un recorte cuadrado al centro;
2. traduce las etiquetas de cada conjunto a etapa, defectos y producto (−1 si se desconoce);
3. separa el 15 % para prueba;
4. arma la MobileNetV2 con tres salidas;
5. entrena en dos fases (cabezas, y después ajuste fino);
6. guarda `remate.h5` y las imágenes de prueba.

El contenido es [`entrenamiento/entrenar_publicos.py`](../../entrenamiento/entrenar_publicos.py), que no se repite aquí. La celda empieza con `%%writefile /content/entrenar.py`.

La versión del repositorio es la v2, que suma dos bloques: «Moho de Commons» y `mosaico()`. Para obtener la v1 publicada, se quitan esos dos bloques.

## Celda 5. Lanzar el entrenamiento y preparar el conversor a TF.js

**Para qué:**
- Correr el entrenamiento en segundo plano, con el registro en `entrenar.log`.
- Crear un entorno aparte (`virtualenv`) con `tensorflowjs`, para no romper el TensorFlow de Colab.

`subprocess.Popen(..., start_new_session=True)` evita que la celda se quede esperando. La primera vez se usó `!(... &)` y la celda bloqueó el cuaderno hasta que terminó el entrenamiento.

```python
import subprocess
subprocess.Popen('cd /content && python entrenar.py > entrenar.log 2>&1', shell=True, start_new_session=True,
                 stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
subprocess.Popen('pip -q install virtualenv && rm -rf /content/tfjs && virtualenv -q /content/tfjs && /content/tfjs/bin/pip -q install tensorflowjs setuptools',
                 shell=True, start_new_session=True, stdout=open('/content/tfjs.log', 'w'), stderr=subprocess.STDOUT)
print('lanzado')
```

## Celda 6. Seguir el avance

**Para qué:** ver cómo van los procesos en segundo plano: últimas líneas del registro, uso de GPU y memoria.

```python
import subprocess
print(subprocess.run('grep -E "total|mosaicos|entrenado|LISTO|Error|Epoch 10" /content/entrenar.log | tail -8; '
                     'ps aux | grep -c "[e]ntrenar.py"; nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader; free -g | head -2',
                     shell=True, capture_output=True, text=True).stdout)
```

## Celda 7. Evaluar sobre la prueba y calibrar el umbral de duda

**Para qué:** medir el modelo con las imágenes que no vio.
- Aciertos de etapa y de producto, con intervalo de Wilson, y una línea base sin IA (decir siempre la etapa más común).
- Por defecto: cuántos ve, cuántas falsas alarmas da y el umbral de duda calibrado para ver al menos el 95 % de lo real.
- Solo cuenta como «aprendido» un defecto con al menos 10 positivos y 10 negativos conocidos; eso sale en `meta.json`.

Escribe `metricas.json`.

```python
%%writefile /content/evaluar.py
import os, json
os.environ['TF_USE_LEGACY_KERAS'] = '1'
import numpy as np, tf_keras as keras
ETAPAS = ['verde', 'punto', 'madura', 'pasada']
DEFECTOS = ['moho', 'podredumbre', 'golpe', 'herida', 'plaga', 'verdeo', 'brote']
PRODUCTOS = ['banana', 'tomate', 'mandarina', 'papaya', 'papa', 'cebolla']
def wilson(k, n, z=1.96):
    if not n: return (0., 0.)
    p = k/n; d = 1+z*z/n; c = p+z*z/(2*n); r = z*np.sqrt(p*(1-p)/n+z*z/(4*n*n)); return (round(max(0, (c-r)/d), 3), round(min(1, (c+r)/d), 3))
m = keras.models.load_model('/content/remate.h5', compile=False)
d = np.load('/content/datos_prueba.npz'); X = d['X'].astype(np.float32)/255.
pe, pd, pp = m.predict(X, batch_size=256, verbose=0)
res = {'n': int(len(X)), 'fuentes': {k: int(v) for k, v in zip(*np.unique(d['FU'], return_counts=True))}}
ok = int((pe.argmax(1) == d['E']).sum()); res['etapa'] = {'aciertos': ok, 'ic': wilson(ok, len(X))}
res['etapa_base_mayoritaria'] = int((d['E'] == np.bincount(d['E']).argmax()).sum())
k = d['P'] >= 0; okp = int((pp.argmax(1)[k] == d['P'][k]).sum()); res['producto'] = {'aciertos': okp, 'n': int(k.sum()), 'ic': wilson(okp, int(k.sum()))}
res['producto_por_clase'] = {PRODUCTOS[c]: [int(((pp.argmax(1) == c) & (d['P'] == c)).sum()), int((d['P'] == c).sum())] for c in range(6)}
def calibrar(p, r, minimo=.95):
    for u in [.5, .45, .4, .35, .3, .25, .2, .15, .1, .05]:
        if (p[r] >= u).mean() >= minimo: return u
    return .05
umbrales, defs, entrenados = {}, {}, []
for j, nombre in enumerate(DEFECTOS):
    conocido = d['DF'][:, j] >= 0; real = d['DF'][:, j] == 1
    if real.sum() < 10 or (conocido & ~real).sum() < 10: continue
    entrenados.append(nombre)
    u = calibrar(pd[:, j], real) if nombre in ('moho', 'podredumbre', 'verdeo') else .5
    if nombre in ('moho', 'podredumbre', 'verdeo'): umbrales[nombre] = u
    visto = pd[:, j] >= u
    vp = int((visto & real).sum()); fn = int((~visto & real).sum()); fp = int((visto & conocido & ~real).sum())
    defs[nombre] = {'reales': vp+fn, 've': vp, 'recall_ic': wilson(vp, vp+fn), 'falsas_alarmas': fp, 'de_sanas': int((conocido & ~real).sum()), 'umbral': u}
res['defectos'] = defs; res['umbrales'] = umbrales; res['entrenados'] = entrenados
print(json.dumps(res, indent=1, ensure_ascii=False))
json.dump(res, open('/content/metricas.json', 'w'), ensure_ascii=False, indent=1)
```

Para correrla: `!cd /content && python evaluar.py`.

## Celda 8. Convertir a TensorFlow.js y descargar

**Para qué:** pasar `remate.h5` al formato que carga la app (`model.json` + `group1-shard1of1.bin`).

El conversor oficial no corre en el Python 3.13 de Colab, así que se tomaron tres atajos dentro del entorno aparte:
- se reemplazaron los alias viejos de numpy (`np.object`, `np.bool`);
- se agregó `setuptools`;
- se llama directo a la conversión de h5, con módulos vacíos en lugar de `tensorflow_hub` y `tensorflow_decision_forests`, que no se usan para esto.

Después escribe `umbrales.json` y `meta.json` (los defectos que la red aprendió) y descarga el zip, que va a `public/modelo/`.

```python
import subprocess, json, shutil
subprocess.run(r'''grep -rlE "np\.(object|bool)\b" /content/tfjs/lib/python3.13/site-packages/tensorflowjs | xargs sed -i -E 's/np\.object\b/object/g; s/np\.bool\b/bool/g' ''', shell=True, executable='/bin/bash')
open('/content/convertir.py', 'w').write(r'''
import sys, types
for m in ["tensorflow_hub", "tensorflow_decision_forests"]: sys.modules[m] = types.ModuleType(m)  # no se usan para convertir un h5
import h5py
from tensorflowjs.converters import keras_h5_conversion as kc
topo, pesos = kc.h5_merged_saved_model_to_tfjs_format(h5py.File("/content/remate.h5", "r"))
kc.write_artifacts(topo, pesos, "/content/modelo")
print("ok")
''')
print(subprocess.run('cd /content && rm -rf modelo && mkdir modelo && tfjs/bin/python convertir.py 2>&1 | tail -1; ls -la modelo',
                     shell=True, capture_output=True, text=True, executable='/bin/bash').stdout)
res = json.load(open('/content/metricas.json'))
json.dump(res['umbrales'], open('/content/modelo/umbrales.json', 'w'))
json.dump({'defectos': res['entrenados'], 'datos': 'AgriFreshNET, Fresh and Rotten Fruits (AgML), PotatoCare, Verduras de Bangladés; CC BY 4.0', 'fecha': '2026-12-05'},
          open('/content/modelo/meta.json', 'w'), ensure_ascii=False)
shutil.copy('/content/metricas.json', '/content/modelo/metricas.json')
shutil.make_archive('/content/modelo_remate', 'zip', '/content/modelo')
from google.colab import files; files.download('/content/modelo_remate.zip')
```

---

## Celdas del experimento v2 (no publicado)

### Celda 9. Bajar fotos de moho de Wikimedia Commons

**Para qué:**
- Recorrer la categoría «Fruit mold» y sus subcategorías de moho (Penicillium, Botrytis y otras), y bajar una miniatura de 320 px de cada foto.
- Guardar solo las fotos con licencia CC o de dominio público, con su autor y enlace en `licencias.json` (copiado a `entrenamiento/licencias-moho.json`).
- Ir despacio, con pausas y reintentos, porque Commons responde 429 si se le pide muy rápido.

```python
%%writefile /content/moho.py
import json, os, re, time, requests
S = requests.Session(); S.headers['User-Agent'] = 'rescate-abasto-hackathon/0.1 (educational)'
API = 'https://commons.wikimedia.org/w/api.php'
def q(**p):
    for intento in range(5):
        r = S.get(API, params={**p, 'format': 'json', 'action': 'query'}, timeout=30)
        if r.status_code == 429: time.sleep(10 * (intento + 1)); continue
        r.raise_for_status(); time.sleep(0.5); return r.json()
    raise RuntimeError('429')
MOHO = re.compile(r'mold|mould|penicillium|botrytis|rhizopus|alternaria|moldy|mouldy|monilinia|fungal|fungi on', re.I)
cola, vistos, archivos = ['Category:Fruit mold', 'Category:Moldy food', 'Category:Penicillium digitatum', 'Category:Penicillium italicum', 'Category:Botrytis cinerea on fruits'], set(), {}
while cola and len(vistos) < 80:
    c = cola.pop(0)
    if c in vistos: continue
    vistos.add(c); cont = {}
    while True:
        try: r = q(list='categorymembers', cmtitle=c, cmlimit=500, cmtype='file|subcat', **cont)
        except Exception as e: print('salto', c, e); break
        for m in r.get('query', {}).get('categorymembers', []):
            if m['ns'] == 14 and MOHO.search(m['title']): cola.append(m['title'])
            elif m['title'].lower().endswith(('.jpg', '.jpeg', '.png')): archivos[m['title']] = c
        if 'continue' in r: cont = r['continue']
        else: break
os.makedirs('/content/datos/moho', exist_ok=True)
lic, titulos = {}, list(archivos)
for i in range(0, len(titulos), 40):
    r = q(prop='imageinfo', titles='|'.join(titulos[i:i+40]), iiprop='url|extmetadata', iiurlwidth=320)
    for p in r['query']['pages'].values():
        ii = (p.get('imageinfo') or [{}])[0]; md = ii.get('extmetadata', {})
        l = md.get('LicenseShortName', {}).get('value', '')
        if not ii.get('thumburl') or not re.search(r'CC|Public domain|PD', l, re.I): continue
        nombre = re.sub(r'[^\w.-]', '_', p['title'][5:])[:120]
        b = S.get(ii['thumburl'], timeout=30); time.sleep(0.3)
        if b.ok:
            open(f'/content/datos/moho/{nombre}', 'wb').write(b.content)
            lic[nombre] = {'titulo': p['title'], 'licencia': l, 'autor': re.sub('<[^>]+>', '', md.get('Artist', {}).get('value', ''))[:120],
                           'categoria': archivos[p['title']], 'url': ii.get('descriptionurl')}
json.dump(lic, open('/content/datos/moho/licencias.json', 'w'), ensure_ascii=False, indent=1)
print('LISTO', len(lic), 'fotos')
```

Se lanza en segundo plano, igual que la celda 5: `subprocess.Popen('cd /content && python moho.py > moho.log 2>&1', ...)`. Resultado: 192 fotos de 15 categorías; se usaron 184, porque se sacaron las 8 de microscopio.

### Celda 10. Reentrenar (v2)

**Para qué:** correr la celda 4 con los dos bloques de la v2:
- el moho de Commons, con etapa pasada, moho = 1 y el producto deducido del nombre de la foto;
- los mosaicos para la mitad de las fotos de entrenamiento: la fruta al centro de una grilla de 3 × 3 de su mismo producto, recortada con un margen al azar, como un recorte de caja.

Se lanza y se sigue con las celdas 5 y 6, y se evalúa y convierte con las celdas 7 y 8. Duró 515 s y entrenó con 18.918 imágenes. Resultados en el [README](README.md#3-experimento-v2-no-publicado).

### Celda 11. Cajas de referencia para el modelo de aptitud

**Para qué:** armar 204 cajas de 12 a 20 frutas con fotos de **prueba**, que la red no vio.
- **Rasgos:** se calculan con lo que predice la red, como en la app.
- **Destino:** se decide con el contenido real y las tolerancias Codex. Con algo podrido o con moho va a compost; con hasta 10 % de golpes, a personas; con más, a animales.

El archivo `cajas_codex.json` se evalúa en el repositorio con `node --experimental-strip-types entrenamiento/aptitud_codex.ts`.

```python
%%writefile /content/cajas.py
import os, json
os.environ['TF_USE_LEGACY_KERAS'] = '1'
import numpy as np, tf_keras as keras
ETAPAS = ['verde', 'punto', 'madura', 'pasada']
DEFECTOS = ['moho', 'podredumbre', 'golpe', 'herida', 'plaga', 'verdeo', 'brote']
PRODUCTOS = ['banana', 'tomate', 'mandarina', 'papaya', 'papa', 'cebolla']
rng = np.random.default_rng(7)
m = keras.models.load_model('/content/remate.h5', compile=False)
d = np.load('/content/datos_prueba.npz'); pe, pd, pp = m.predict(d['X'].astype(np.float32) / 255., batch_size=256, verbose=0)
umb = json.load(open('/content/metricas.json'))['umbrales']
pres = np.stack([pd[:, j] >= umb.get(n, .5) for j, n in enumerate(DEFECTOS)], 1)
real = d['DF'] == 1
cajas = []
for k in range(240):
    p = rng.integers(0, 6)
    pool = np.where(d['P'] == p)[0]
    sanas = pool[(d['DF'][pool, 1] == 0) & (d['DF'][pool, 2] != 1)]
    malas = pool[real[pool, 1] | real[pool, 2]]
    moho = np.where(d['FU'] == 'commons-moho')[0]
    if len(sanas) < 10: continue
    n = rng.integers(12, 21); tipo = rng.choice(['sana', 'pocas', 'muchas', 'moho'], p=[.35, .25, .25, .15])
    malas_n = 0 if tipo == 'sana' or not len(malas) else (1 if tipo == 'pocas' else int(n * rng.uniform(.15, .5)))
    u = list(rng.choice(sanas, n - malas_n)) + (list(rng.choice(malas, malas_n)) if malas_n else [])
    if tipo == 'moho' and len(moho): u[:rng.integers(1, 3)] = list(rng.choice(moho, 2))[:2]
    u = np.array(u)
    if (real[u, 0] | real[u, 1]).any(): destino = 'compost'
    elif real[u, 2].sum() / n <= .10: destino = 'personas'
    else: destino = 'animales'
    etapas = {e: int((pe[u].argmax(1) == i).sum()) for i, e in enumerate(ETAPAS)}
    defectos = {nm: int(pres[u, j].sum()) for j, nm in enumerate(DEFECTOS)}
    dano = float((pres[u, 1] | pres[u, 2]).mean())
    cajas.append({'id': f'codex-{k}', 'destino': destino, 'conjunto': 'prueba' if k % 4 == 3 else 'entrenar', 'quien': 'referencia-codex',
                  'rasgos': {'producto': PRODUCTOS[p], 'kilos': 18, 'etapas': etapas, 'defectos': defectos, 'dudas': 0, 'afectado': dano, 'dano': dano, 'hora': 17}})
json.dump(cajas, open('/content/modelo/cajas_codex.json', 'w'))
```
