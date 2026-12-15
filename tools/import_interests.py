#!/usr/bin/env python3
"""Import selected public-facing fields from Letterboxd and Goodreads exports."""
import argparse
import csv
import io
import json
from pathlib import Path, PurePosixPath
import zipfile

CONFIG = Path(__file__).resolve().parents[1] / 'data' / 'interests.json'


def film_rows(text):
    rows = list(csv.reader(io.StringIO(text)))
    for i, row in enumerate(rows):
        if 'Name' in row and 'Year' in row:
            return [dict(zip(row, r)) for r in rows[i+1:] if r]
    raise ValueError('No Letterboxd film table found')


def films(path, custom_lists=False):
    entries = {}
    with zipfile.ZipFile(path) as archive:
        for name in archive.namelist():
            if name.endswith('/'):
                continue
            parts = PurePosixPath(name).parts
            filename = parts[-1].lower()
            if any(p in ('deleted', 'orphaned') for p in parts[:-1]):
                continue
            if tuple(parts[-2:]) == ('likes', 'films.csv'):
                group = 'Liked'
            elif 'likes' in parts[:-1]:
                continue
            elif filename in ('watched.csv', 'watchlist.csv', 'ratings.csv') and 'lists' not in parts[:-1]:
                group = {'watched.csv': 'Watched', 'watchlist.csv': 'Watchlist', 'ratings.csv': 'Rated'}[filename]
            elif custom_lists and 'lists' in parts[:-1] and filename.endswith('.csv'):
                group = 'List: ' + PurePosixPath(name).stem.replace('-', ' ')
            else:
                continue
            for row in film_rows(archive.read(name).decode('utf-8-sig')):
                title, year = (row.get('Name') or '').strip(), (row.get('Year') or '').strip()
                if not title:
                    continue
                entry = entries.setdefault((title.casefold(), year), {'title': title, 'subtitle': year, 'url': '', 'groups': []})
                uri = row.get('Letterboxd URI') or row.get('URL') or ''
                if uri.startswith('https://') and not entry['url']:
                    entry['url'] = uri
                if group not in entry['groups']:
                    entry['groups'].append(group)
                if row.get('Rating'):
                    entry['rating'] = row['Rating']
    return sorted(entries.values(), key=lambda row: (row['title'].casefold(), row['subtitle']))


def books(path):
    result = []
    with open(path, encoding='utf-8-sig', newline='') as source:
        reader = csv.DictReader(source)
        if not {'Title', 'Author'}.issubset(reader.fieldnames or []):
            raise ValueError('Expected a Goodreads library export with Title and Author columns')
        for row in reader:
            if not row.get('Title'):
                continue
            groups = list(dict.fromkeys(g.strip() for g in [row.get('Exclusive Shelf') or '', *(row.get('Bookshelves') or '').split(',')] if g.strip()))
            entry = {'title': row['Title'], 'subtitle': row.get('Author') or '', 'groups': groups, 'url': ''}
            if (row.get('Book Id') or '').isdigit():
                entry['url'] = 'https://www.goodreads.com/book/show/' + row['Book Id']
            if row.get('My Rating') not in (None, '', '0'):
                entry['rating'] = row['My Rating']
            result.append(entry)
    return sorted(result, key=lambda row: row['title'].casefold())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--letterboxd', type=Path, help='Letterboxd ZIP export')
    parser.add_argument('--include-custom-lists', action='store_true', help='Include all custom lists only after checking their privacy')
    parser.add_argument('--goodreads', type=Path, help='Goodreads CSV export')
    args = parser.parse_args()
    if not (args.letterboxd or args.goodreads):
        parser.error('Supply at least one export')
    config = json.loads(CONFIG.read_text(encoding='utf-8'))
    if args.letterboxd:
        config['films'] = films(args.letterboxd, args.include_custom_lists)
        print(f"Imported {len(config['films'])} films")
    if args.goodreads:
        config['books'] = books(args.goodreads)
        print(f"Imported {len(config['books'])} books")
    CONFIG.write_text(json.dumps(config, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('Updated data/interests.json. Review before publishing.')


if __name__ == '__main__':
    main()
