# VAT Skor — Proje Özeti (CLAUDE.md)

Bu dosya, Claude Code'un her oturumda okuyacağı proje bağlamıdır. Projeye yeni başlayan biri (insan ya da Claude) önce bunu okumalı.

## 1. Proje nedir?

**VAT Skor**, sanayi tesislerine A'dan G'ye **enerji performans notu** veren bir web platformudur. Kredi notu gibi düşünülebilir: tek bir harf, arkasında sektörel kıyaslama.

- **Çıkış noktası:** Türkiye'de binaların Enerji Kimlik Belgesi var, fabrikaların yok. Fabrikalar rakiplerine göre ne kadar verimli olduklarını bilmiyor. Bankalar yeşil kredi verirken projenin gerçekten tasarruf ettireceğini ölçemiyor. İhracat alıcıları da tedarikçilerinden karbon ve enerji verisi istiyor.
- **Çözüm:** Tesis verilerini girer. Platform tesisi sektördeki benzerleriyle kıyaslar, not verir ve "A'ya çıkmak için şu projeler" yol haritasını çıkarır.
- **Şirket:** VAT Enerji ("Verimlilik Artırıcı Teknolojiler"). Enerji etüdü ve verimlilik projeleri yapan bir firma.
- **Proje sahibi:** Mohamed Bah, VAT Enerji'de Enerji Etüt ve Proje Mühendisi.

## 2. Bağlam: VAT Innovation Challenge

- Şirket içi yenilik yarışması. Sunum tarihi **4 Ocak 2027 Pazartesi**, her katılımcıya **10 dakika**, jüri karşısında bireysel sunum.
- Jüri kriterleri:
  1. Yenilikçilik ve özgünlük
  2. Ticari potansiyel ve satışa dönüştürülebilirlik
  3. Teknik ve operasyonel uygulanabilirlik
  4. Müşteri ihtiyaçlarına sunduğu çözüm
  5. VAT Enerji'nin büyümesine katkı
- **Hedef:** Slayt yerine jüriye **çalışan bir demo web sitesi** göstermek. Demo, 1 Ocak 2027'den önce sorunsuz çalışır durumda olmalı.
- Daha önce hazırlanmış bir slayt sunumu var. Hikâye akışı aşağıda (bölüm 4), demo da bu hikâyeyi izlemeli.

## 3. İş modeli (demo sayfasında anlatılacak)

Dört gelir kanalı:

1. **Fabrika öder:** not ve yıllık yenileme ücreti.
2. **Banka öder:** yeşil kredi dosyası başına değerlendirme ya da kurumsal abonelik.
3. **Projeler satılır:** yol haritasındaki her proje VAT'ın mevcut hizmetlerinden biridir, bu da mevcut ciroyu büyütür. En güçlü kanal budur.
4. **İzleme yenilenir:** notunu korumak isteyen tesis her yıl geri gelir.

**Rekabet avantajı (veri çarkı):** Daha çok tesis → daha zengin veri → daha doğru kıyaslama → banka ve alıcılardan daha çok güven → daha çok tesis. Rakip yazılımı kopyalayabilir, ama VAT'ın yıllardır biriken etüt verisini kopyalayamaz.

**Slogan:** "Binaların kimliği var. Artık fabrikaların da notu olacak. Ve bu notu VAT verecek."

## 4. Demo kapsamı (MVP)

Jüri önünde yaklaşık 10 dakikada gezilecek dört ekran:

1. **Açılış sayfası:** Slogan, sorun (fabrika, banka ve ihracat alıcısının soruları), A–G enerji etiketi görseli, "Tesisini notla" butonu.
2. **Veri giriş formu:**
   - Sektör seçimi (demo için: Seramik, Süt ve süt ürünleri, Otomotiv yan sanayi)
   - Yıllık üretim miktarı (ton ya da adet)
   - Yıllık elektrik tüketimi (kWh)
   - Yıllık doğalgaz tüketimi (Sm³)
   - İsteğe bağlı alanlar: basınçlı hava sistemi var mı, atık ısı geri kazanımı var mı, enerji izleme sistemi var mı
   - "Örnek tesisle doldur" butonu, demo sırasında hız kazandırır.
3. **Sonuç raporu:**
   - Büyük harfle genel not (ör. C), renkli A–G etiketi
   - Alt skorlar: elektrik, ısıl enerji, karbon yoğunluğu, uygulamalar
   - Sektör ortalamasına göre konum ("sektör ortalamasının %X üzerinde tüketim")
   - **"A'ya giden yol" tablosu:** önerilen projeler, not etkisi, tahmini yıllık kazanç
   - "Raporu PDF olarak indir" ya da "Bankayla paylaş" butonu (demo için görsel yeterli)
4. **İş modeli sayfası:** Dört gelir kanalı, veri çarkı görseli, 90 günlük pilot planı.

**Kapsam dışı (şimdilik):** Kullanıcı girişi, gerçek veritabanı, ödeme, gerçek PDF üretimi. Bunlar sonraki aşamada eklenecek.

## 5. Notlama metodolojisi (ilk taslak)

Basit, açıklanabilir ve jüriye anlatılabilir olmalı. Kara kutu yapay zekâ kullanılmayacak.

**Temel gösterge: Özgül Enerji Tüketimi (ÖET)**

```
toplam enerji (kWh) = elektrik (kWh) + doğalgaz (Sm³) × doğalgaz alt ısıl değeri (kWh/Sm³)
ÖET = toplam enerji / üretim miktarı   (kWh/ton ya da kWh/adet)
```

**Sektörel kıyaslama:** Her sektör için bir ÖET dağılımı tutulur: en iyi %10, medyan, en kötü %10.

**Genel not:** Tesisin ÖET'inin sektör medyanına oranına göre verilir.

| Not | ÖET / sektör medyanı |
|---|---|
| A | ≤ 0,75 |
| B | 0,75 – 0,90 |
| C | 0,90 – 1,05 |
| D | 1,05 – 1,20 |
| E | 1,20 – 1,35 |
| F | 1,35 – 1,50 |
| G | > 1,50 |

**Alt skorlar:**
- **Elektrik:** elektrik ÖET'i, sektör elektrik medyanına göre
- **Isıl enerji:** ısıl ÖET, sektör ısıl medyanına göre
- **Karbon yoğunluğu:** tCO₂ / üretim birimi
  - Doğalgaz için IPCC varsayılan emisyon faktörü: 56.100 kg CO₂/TJ
  - Şebeke elektriği faktörü config dosyasında parametre olarak tutulur, güncel resmî değer girilir.
- **Uygulamalar (bonus):** atık ısı geri kazanımı, enerji izleme sistemi gibi iyi uygulamalar için küçük puan iyileştirmesi.

**Yol haritası:** Kural tabanlı olacak. Örnekler:
- Atık ısı geri kazanımı yoksa ve sektör seramikse → "Fırın atık ısı geri kazanımı" önerisi
- Basınçlı hava sistemi varsa → "Basınçlı hava kaçak taraması" önerisi

Her öneri için tahmini tasarruf yüzdesi config dosyasında tutulur.

> ⚠️ **ÖNEMLİ: Veri dürüstlüğü.** Sektör benchmark değerleri, eşikler, tasarruf yüzdeleri, enerji fiyatları ve elektrik emisyon faktörü şu an **örnek/varsayım** değerlerdir.
> - Hepsi tek bir config dosyasında (ör. `src/config/benchmarks.ts`) toplanmalı.
> - Arayüzde "Demo verisi — gerçek değerler VAT etüt veritabanından gelecek" notu görünmeli.
> - Uydurma istatistik, kaynak ya da müşteri adı **kullanılmamalı**.
> - Proje sahibi bu değerleri kendi etüt verisiyle güncelleyecek.

## 6. Teknik tercihler

- **Altyapı:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Görseller:** A–G etiketi ve grafikler için SVG ya da Recharts
- **Notlama mantığı:** Arayüzden bağımsız, saf TypeScript fonksiyonları olarak `src/lib/scoring/` altında. Böylece ileride mobil uygulamada ve sunucuda aynen kullanılabilir.
- **Testler:** Notlama fonksiyonları için birim testleri (Vitest)
- **Yayın:** Netlify. GitHub deposuna bağlanır, her güncellemede site otomatik yenilenir. Netlify, Next.js projelerini otomatik tanır. Gerekirse depo kök dizinine bir `netlify.toml` eklenir (build komutu: `npm run build`).
- **Sonraki aşama:** Supabase (kullanıcı hesapları, kayıtlı raporlar, tesis veritabanı)
- **Mobil uygulamaya geçiş yolu:**
  1. Önce PWA: telefona "uygulama gibi" kurulabilen web sitesi
  2. Sonra gerekirse Capacitor ya da Expo (React Native) ile mağaza uygulaması
  - Bu yüzden notlama mantığı arayüzden ayrı tutulmalı ve tasarım mobil uyumlu (responsive) olmalı.
- **Dil:** Arayüz Türkçe. Kod, değişken adları ve commit mesajları İngilizce olabilir.

## 7. Tasarım yönü

- **Renkler:**
  - Koyu lacivert zemin: `#0c1a26`
  - Açık krem: `#f3f0e8`
  - Vurgu yeşili: `#2fb36b`
  - Turuncu: `#f28c28`
- **A–G etiket renkleri:**
  - A `#1a9850`
  - B `#66bd63`
  - C `#a6d96a`
  - D `#fee08b`
  - E `#fdae61`
  - F `#f46d43`
  - G `#d73027`
- **Yazı tipleri:** Başlıklar Space Grotesk, metin Inter
- **His:** Güven veren, kurumsal ama modern. Buzdolabı ve bina enerji etiketlerini çağrıştıran A–G görseli markanın imzası.
- **Ekran:** Jüri sunumu projektörde yapılacak. Büyük yazılar, yüksek kontrast, sade ekranlar.

## 8. İlk oturum: başlangıç adımları

Proje, bu dosyanın yüklendiği boş bir Claude Code oturumunda başlıyor. Henüz GitHub deposu yok. İlk oturumda sırasıyla:

1. Next.js + TypeScript + Tailwind projesini oluştur ve bu `CLAUDE.md` dosyasını proje kök dizinine koy.
2. Git deposunu başlat ve ilk commit'i at.
3. Proje sahibinin GitHub hesabında `vat-skor` adında bir depo oluştur (ya da proje sahibinin oluşturduğu depoya bağlan) ve kodu oraya gönder (push).
   - GitHub bağlantısı ya da yetki gerekiyorsa proje sahibine ne yapması gerektiğini sade Türkçe ile adım adım söyle.
4. Ardından Aşama 1 demosuna geç. Önce notlama mantığı ve testleri, sonra ekranlar.
5. Demo çalışınca proje sahibine Netlify'a nasıl bağlayacağını adım adım anlat: Netlify → Add new site → Import from GitHub → `vat-skor`.

## 9. Çalışma kuralları (Claude Code için)

- Küçük, anlaşılır adımlarla ilerle. Her anlamlı adımda commit at.
- Notlama mantığı değiştiğinde testleri güncelle ve çalıştır.
- Varsayım değerleri asla koda gömme, config dosyasında tut.
- Proje sahibi yazılımcı değil, enerji mühendisi. Yaptığın değişiklikleri sade Türkçe ile özetle.
- Emin olmadığın bir sektör verisi gerektiğinde uydurma. Config'e yer tutucu koy ve özette belirt.

## 10. Yol haritası

1. **Aşama 1, demo (Aralık 2026):** Bölüm 4'teki dört ekran, örnek verilerle, Netlify'da yayında.
2. **Aşama 2, sunuma hazırlık:** Gerçek VAT etüt verisiyle benchmark güncellemesi (anonim), demo provası.
3. **Aşama 3, yarışma sonrası:** Supabase ile kayıt, rapor saklama, PDF çıktısı, banka paylaşım bağlantısı.
4. **Aşama 4:** PWA, ardından mobil uygulama.
