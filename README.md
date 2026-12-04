# VAT Skor

Sanayi tesislerine A'dan G'ye enerji performans notu veren demo web sitesi. Proje özeti için `CLAUDE.md` dosyasına bakın.

## Komutlar

- `npm run dev` — geliştirme sunucusu (http://localhost:3000)
- `npm test` — notlama mantığının birim testleri
- `npm run build` — yayın derlemesi

## Varsayım değerleri

Sektör kıyas değerleri, eşikler, tasarruf oranları, enerji fiyatları ve emisyon faktörleri **tek bir dosyada** toplanmıştır:
`src/config/benchmarks.ts`. Hepsi şu an örnek değerlerdir ve VAT etüt verisiyle güncellenmelidir.
