#!/usr/bin/env python3
import datetime, hashlib, json, pathlib, urllib.request

sources = {
    'Zinzengrinsen': 'https://www.zinzengrinsen.at/',
    'ESN Graz': 'https://graz.esnaustria.org/events/',
    'Calendario ESN': 'https://codeberg.org/generino/kidecal/raw/branch/main/e8645460-a652-45a7-9a1f-586d9cc13634/events.ics',
    'USI Graz': 'https://musi.uni-graz.at/',
    'Inscripción USI': 'https://sportinstitut.uni-graz.at/de/anmeldung/',
    'Universidad': 'https://online.uni-graz.at/kfu_online/vag.veranstaltungen?corg=1',
}
path = pathlib.Path('guia-erasmus/seguimiento/fuentes.json')
try: previous = json.loads(path.read_text(encoding='utf-8'))
except (OSError, ValueError): previous = {}
now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
result = {}
for name, url in sources.items():
    old = previous.get(name, {})
    try:
        req = urllib.request.Request(url, headers={'User-Agent':'GrazErasmusGuide/1.0'})
        with urllib.request.urlopen(req, timeout=30) as response:
            body = response.read(5000000)
        if name == 'Calendario ESN' and not body.lstrip().startswith(b'BEGIN:VCALENDAR'):
            raise ValueError('La respuesta no es un calendario iCalendar válido')
        digest = hashlib.sha256(body).hexdigest()
        result[name] = {'url':url, 'ultimo_intento':now, 'ultima_consulta_correcta':now, 'estado':'cambio detectado' if old.get('hash') and old['hash'] != digest else 'consultada', 'hash':digest}
    except Exception as exc:
        result[name] = {**old, 'url':url, 'ultimo_intento':now, 'estado':'pendiente de comprobación', 'error':str(exc)[:180]}
path.write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
