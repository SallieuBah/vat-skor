# VAT Skor

Sanayi tesislerine A'dan G'ye enerji performans notu veren demo web sitesi. Proje özeti için `CLAUDE.md` dosyasına bakın.

## Komutlar

- `npm run dev` — geliştirme sunucusu (http://localhost:3000)
- `npm test` — notlama mantığının birim testleri
- `npm run build` — yayın derlemesi

## Varsayım değerleri

Sektör kıyas değerleri, eşikler, tasarruf oranları, enerji fiyatları ve emisyon faktörleri **tek bir dosyada** toplanmıştır:
`src/config/benchmarks.ts`. Hepsi şu an örnek değerlerdir ve VAT etüt verisiyle güncellenmelidir.

## Sunum modu

Jüri sunumu için sitenin içinde yönlendirmeli bir tur vardır.

- Başlatmak: alt bilgideki **Sunum modu** düğmesi, klavyede **P** tuşu ya da adrese `?sunum` eklemek (ör. `https://vat-skor.netlify.app/?sunum`).
- **→ / Boşluk / PageDown:** sonraki adım. **← / PageUp:** önceki adım. **Esc:** çıkış. Sunum kumandaları (clicker) da çalışır.
- Alt çubukta adım başlığı, ilerleme noktaları ve 10 dakikalık süre sayacı görünür (8. dakikada turuncu, 10. dakikada kırmızı).
- Tur kendi kendine formu doldurur, raporu açar, projeleri tek tek ekler, belgeyi gösterir ve QR koduyla biter.
