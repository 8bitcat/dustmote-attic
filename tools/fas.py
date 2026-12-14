# Sätter fas + fasText i konceptfilen så att Carl ser läget i Kontrolltornet.
import json, sys
p = 'D:/GamesProjects/studio/fabrik/koncept/k-202612132017-3.json'
d = json.load(open(p, encoding='utf-8'))
d['fas'] = sys.argv[1]
d['fasText'] = sys.argv[2] if len(sys.argv) > 2 else ''
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('fas =', d['fas'], '|', d['fasText'])
