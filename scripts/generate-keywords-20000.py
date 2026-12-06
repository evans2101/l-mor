"""Generate a supplemental, deduplicated Indonesian search-intent research bank."""
import csv
import io
import random
import re
import unicodedata
from collections import Counter
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'outputs/lmor-seo-2026-11-20/LMOR-500000-keywords.zip'
DESTINATION = ROOT / 'outputs/lmor-seo-tambahan/LMOR-20000-Keyword-Tambahan.csv'

LOCATIONS = (
    'jakarta barat', 'jakarta selatan', 'jakarta pusat', 'jakarta timur', 'jakarta utara',
    'tangerang', 'tangerang selatan', 'bekasi', 'depok', 'bogor', 'bandung',
    'cimahi', 'cirebon', 'karawang', 'semarang', 'solo', 'yogyakarta', 'sleman',
    'surabaya', 'sidoarjo', 'malang', 'kediri', 'denpasar', 'medan', 'palembang',
    'padang', 'pekanbaru', 'batam', 'pontianak', 'balikpapan', 'samarinda',
    'banjarmasin', 'makassar', 'manado',
)

RETAIL = {
    'kaos premium': {
        'path': '/kaos-premium/', 'quota': 5000,
        'items': ('kaos premium', 'kaos katun premium', 'kaos combed 240 gsm', 'kaos oversized premium',
                  'kaos washed cotton', 'kaos relaxed fit', 'kaos unisex premium', 'kaos premium lmor',
                  'kaos katun tebal', 'kaos lengan pendek premium'),
        'audiences': ('pria', 'wanita', 'pasangan', 'mahasiswa', 'penggemar streetwear', 'dewasa'),
        'use': ('dipakai sehari hari', 'jalan santai', 'akhir pekan', 'ngampus', 'liburan',
                'outfit minimalis', 'layering', 'outfit monokrom', 'cuaca panas', 'hadiah'),
        'questions': ('bahan yang adem', 'beda cotton combed dan washed cotton', 'cara membaca gsm',
                      'pilih ukuran oversized', 'cara merawat katun', 'beda oversized dan relaxed fit'),
    },
    'kemeja': {
        'path': '/kemeja/', 'quota': 4000,
        'items': ('kemeja oxford', 'kemeja katun oxford', 'kemeja resort', 'kemeja linen cotton',
                  'kemeja boxy', 'kemeja kerah terbuka', 'kemeja casual premium', 'kemeja lmor',
                  'kemeja regular fit', 'kemeja smart casual'),
        'audiences': ('pria', 'unisex', 'pekerja kantoran', 'mahasiswa', 'dewasa', 'anak muda'),
        'use': ('kerja santai', 'akhir pekan', 'liburan', 'meeting informal', 'makan malam',
                'padu padan chino', 'padu padan denim', 'acara semi formal', 'outfit minimalis', 'hadiah'),
        'questions': ('beda oxford dan linen', 'cara mengukur bahu', 'pilih ukuran kemeja',
                      'cara merawat kemeja katun', 'beda boxy dan regular fit', 'cara memadukan dengan chino'),
    },
    'celana kantor': {
        'path': '/celana-kantor/', 'quota': 4000,
        'items': ('celana kantor pria', 'celana chino kantor', 'celana chino straight fit', 'celana kerja chino',
                  'celana chino stretch', 'celana smart casual', 'chino khaki pria', 'chino navy pria',
                  'celana chino lmor', 'celana kantor straight fit'),
        'audiences': ('pekerja kantoran', 'karyawan baru', 'pria dewasa', 'anak magang', 'profesional muda'),
        'use': ('kerja harian', 'meeting informal', 'kantor smart casual', 'outfit kantor minimalis',
                'padu padan oxford', 'padu padan polo', 'hadiah', 'perjalanan kerja',
                'kantor dengan dress code santai', 'transisi dari kantor ke acara santai'),
        'questions': ('beda chino dan celana formal', 'cara mengukur pinggang', 'pilih panjang celana',
                      'cara merawat stretch twill', 'cara memadukan dengan oxford', 'warna netral yang mudah dipadukan'),
    },
}
PROGRAMS = {
    'reseller': ('/join-reseller/', 3500, (
        'reseller fashion', 'reseller pakaian', 'reseller kaos premium', 'reseller kaos katun',
        'reseller kaos oversize', 'reseller kemeja', 'reseller kemeja oxford', 'reseller celana',
        'reseller celana chino', 'reseller pakaian pria', 'reseller fashion unisex', 'reseller pakaian kasual',
    )),
    'dropshipper': ('/join-dropshipper/', 3500, (
        'dropshipper fashion', 'dropship pakaian', 'dropship kaos premium', 'dropship kaos katun',
        'dropship kaos oversized', 'dropship kemeja', 'dropship kemeja oxford', 'dropship celana',
        'dropship celana chino', 'dropship pakaian pria', 'dropship fashion unisex', 'dropship pakaian kasual',
    )),
}
SEEDS = {
    'kaos premium': ('kaos premium harga murah', 'jual kaos murah kualitas premium',
                     'beli kaos premium harga terjangkau lmor', 'kaos premium harga murah lmor',
                     'jual kaos combed 240 gsm lmor', 'harga kaos premium lmor'),
    'kemeja': ('jual kemeja', 'jual kemeja lmor', 'jual kemeja oxford pria lmor',
               'jual kemeja premium online', 'jual kemeja linen cotton lmor'),
    'celana kantor': ('celana kantor', 'jual celana kantor', 'celana kantor lmor',
                     'celana kantor pria chino lmor', 'jual celana chino untuk kerja'),
    'reseller': ('join reseller lmor', 'daftar reseller lmor', 'gabung reseller kaos lmor',
                 'cara daftar reseller lmor', 'syarat reseller lmor', 'jadi reseller kemeja lmor'),
    'dropshipper': ('join dropshipper lmor', 'daftar dropshipper lmor', 'gabung dropshipper kaos lmor',
                    'cara daftar dropshipper lmor', 'syarat dropshipper lmor', 'join dropship lmor'),
}


def normalize(text):
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKC', text).casefold())


def retail_terms(config):
    for item in config['items']:
        for prefix in ('beli', 'jual', 'cari', 'toko', 'tempat beli', 'rekomendasi'):
            for location in LOCATIONS:
                yield (f'{prefix} {item} di {location}', 'transaksional', 'lokasi pencari')
            for audience in config['audiences']:
                for context in config['use']:
                    yield (f'{prefix} {item} untuk {audience} saat {context}', 'transaksional', 'kebutuhan pemakaian')
        for context in config['use']:
            for value in ('harga terjangkau', 'harga ramah di kantong', 'harga bersahabat'):
                yield (f'{item} {value} untuk {context}', 'komersial', 'harga dan penggunaan')
            yield (f'cocok tidak {item} untuk {context}', 'komersial', 'kebutuhan pemakaian')
        for question in config['questions']:
            yield (f'{item} panduan {question}', 'informasi', 'bahan ukuran dan perawatan')
        for location in LOCATIONS:
            yield (f'harga {item} online untuk pembeli di {location}', 'transaksional', 'harga dan lokasi')
        for audience in config['audiences']:
            yield (f'bandingkan ukuran {item} untuk {audience}', 'informasi', 'panduan ukuran')


def partner_terms(mode, products):
    channels = ('shopee', 'tokopedia', 'tiktok shop', 'instagram', 'whatsapp', 'marketplace', 'toko online')
    audiences = ('pemula', 'mahasiswa', 'pemilik toko', 'penjual online', 'pekerja sampingan',
                 'pengusaha pakaian', 'kreator konten')
    for item in products:
        for prefix in ('daftar', 'join', 'cara jadi', 'gabung', 'program'):
            for location in LOCATIONS:
                yield (f'{prefix} {item} untuk penjual di {location}', 'kemitraan', 'lokasi calon mitra')
            for channel in channels:
                for audience in audiences:
                    yield (f'{prefix} {item} lewat {channel} untuk {audience}', 'kemitraan', 'kanal dan calon mitra')
        for issue in ('cara kerja', 'syarat pendaftaran', 'modal awal', 'sistem retur',
                      'cara menentukan harga jual', 'cara memilih pemasok', 'cara promosi', 'jadwal pengiriman'):
            yield (f'{issue} {item}', 'informasi', 'operasional kemitraan')
            for location in LOCATIONS:
                yield (f'{issue} {item} bagi penjual di {location}', 'informasi', 'operasional kemitraan')
    for issue in ('harga mitra', 'syarat', 'cara daftar', 'alur pesanan', 'katalog', 'kontak',
                  'jadwal pendaftaran', 'koleksi yang tersedia', 'ketentuan retur'):
        yield (f'{issue} {mode} lmor', 'kemitraan', 'pencarian brand')


def generate():
    with ZipFile(SOURCE) as archive, archive.open('LMOR-500000-keywords.csv') as source:
        reader = csv.DictReader(io.TextIOWrapper(source, encoding='utf-8-sig', newline=''))
        old_keys = {normalize(row['keyword']) for row in reader}
    assert len(old_keys) == 500_000
    occupied = old_keys.copy()
    counts = Counter()
    rows = []

    for index, (topic, config) in enumerate(RETAIL.items()):
        candidates = list(retail_terms(config))
        random.Random(20261206 + index).shuffle(candidates)
        for term, intent, subtopic in [(term, 'transaksional', 'kata kunci inti') for term in SEEDS[topic]] + candidates:
            if counts[topic] >= config['quota']:
                break
            key = normalize(term)
            if key not in occupied:
                occupied.add(key)
                counts[topic] += 1
                rows.append((term, topic, intent, subtopic, config['path'], 'P1' if term in SEEDS[topic] else 'P2', 'belum diukur'))

    for index, (topic, (path, quota, items)) in enumerate(PROGRAMS.items()):
        candidates = list(partner_terms(topic, items))
        brand = [entry for entry in candidates if entry[2] == 'pencarian brand']
        candidates = [entry for entry in candidates if entry[2] != 'pencarian brand']
        random.Random(20261216 + index).shuffle(candidates)
        for term, intent, subtopic in [(term, 'kemitraan', 'kata kunci inti') for term in SEEDS[topic]] + brand + candidates:
            if counts[topic] >= quota:
                break
            key = normalize(term)
            if key not in occupied:
                occupied.add(key)
                counts[topic] += 1
                rows.append((term, topic, intent, subtopic, path, 'P1' if 'lmor' in term else 'P2', 'belum diukur'))

    expected = {topic: config['quota'] for topic, config in RETAIL.items()} | {
        topic: config[1] for topic, config in PROGRAMS.items()
    }
    assert dict(counts) == expected and len(rows) == 20_000, counts
    new_keys = {normalize(row[0]) for row in rows}
    assert len(new_keys) == 20_000 and not new_keys.intersection(old_keys)
    rows.sort(key=lambda row: (row[5], row[1]))
    DESTINATION.parent.mkdir(parents=True, exist_ok=True)
    with DESTINATION.open('w', encoding='utf-8-sig', newline='') as output:
        writer = csv.writer(output)
        writer.writerow(('keyword', 'cluster', 'niat_pencarian', 'subtopik', 'url_target',
                         'prioritas_editorial', 'status_volume_pencarian'))
        writer.writerows(rows)
    print('20.000 keyword unik | 0 duplikasi terhadap 500.000 keyword lama')
    print(dict(counts))
    print(DESTINATION)


if __name__ == '__main__':
    generate()
