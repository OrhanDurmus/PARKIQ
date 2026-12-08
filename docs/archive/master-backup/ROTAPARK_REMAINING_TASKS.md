# ROTAPARK kalan işler

## Doğrulanan ve kapanan alt işler

- Android API 36 yerel Java, kaynak ve manifest derlemesi.
- Yerel MapLibre ağsız iki vektör oturumu ve canvas temizliği.
- Rota kapanışında iptal, kesişimde yön oku, etkin TTS tekrarını önleme ve oynatma başlangıç sınırı.
- Favori ve park konumunda hesap ayırma, Azure D1 kotası, KV abonelik yazma kapısı ve D1 sahiplik.
- Destek tokenı 90 günlük geçerlilik ve atomik tek itiraz. Topluluk cursor ve hesap başına D1 kota kaynak/test çalışması.
- Yerel PostgreSQL delege yetki yarışı, SHIELD arşiv Access ve yazma fixture’ları, workerd D1 ve silme talebi fixture.

## Açık kabul ve araştırma

- **Mapbox.** Maven erişimi, Navigation 3.35.2 / Maps 11.35.2 NDK 27 gerçek çözümleme, offline yüzey probu, online vektör stili, Navigation ortak runtime ve B tasarım köprüsü. Tarihsel render piksel artefaktı ve kesin EGL/stil ayrımı. [Mapbox raporu](ROTAPARK_MAPBOX_REPORT.md)
- **Cihaz.** Android 16 giriş/izin, tekrarlanan gerçek sürüş, GPS yön, kamera, rota sapması, FPS ve uzun sürüş belleği. Azure/cihaz Türkçe ses telaffuzu, OTP/OAuth, bildirim teslimi ve telefon/tablet kabulü. [Cihaz listesi](ROTAPARK_DEVICE_ACCEPTANCE.md)
- **Güvenlik ve saklama.** SHIELD ana dal uyumu, AAL2/Access konfigürasyonu, eski yönetim uçları, PostgreSQL+D1 yetki iptali. Destek tokenı yenileme ve yerel süre sonu gösterimi. Hesap silme yürütücüsü ve kontrollü veri saklama.
- **Yayın.** Yetkili ortamda D1 kota ve gerekli diğer migration’ları kontrollü hazırlama, eski kota satırı temizliği ve sağlayıcı kotası. İmzalı Android AAB ve mağaza kontrolleri, native iOS ve TestFlight. [Yayın raporu](ROTAPARK_RELEASE_READINESS.md)
- **Denetim ve akıllı özellikler.** Kalan ayrıntılı davranış kapsamı ve bulunamayan 120 maddelik önceki kayıt. Belediye tarifesi, doluluk güncelliği ve giriş koordinatı kaynak doğrulaması. ETA için geçmiş veri yeterliliği ve doğruluk ölçümü. Alternatif park için doluluk ve rota sözleşmesi, kullanıcı seçimi ve tek Türkçe uyarı. [Kapsam matrisi](ROTAPARK_AUDIT_COVERAGE.md)

## Dördüncü aşama

Bu aşamada GeoJSON güncelleme birleştirme, Türkçe mesafe komutu, SHIELD arşiv PostgreSQL 17.11 uyumluluk/AAL2 ve silme kuyruğu ön kontrolü doğrulandı. Çalıştırılabilir silme/temizlik, ana dala çapraz veri tabanı SHIELD entegrasyonu, ETA/doluluk ve alternatif rota, fiyat/işletme davranış denetimi ve kalan ayrıntılı inceleme açık. Fiziksel cihaz ve dış sağlayıcı kanıtları ayrıca bekliyor.

## Nihai kaynak onarımı

Nihai aşamada kapanan kaynak alt işleri: host-bound Access, yerel silme çekirdeği, temkinli ETA, açık ve müsait işletmeye kullanıcı onaylı alternatif, geçersiz fiyat bastırma, geçerli destek erişimi rotasyonu, iOS varlık hazırlığı. Açık işler: ana dalda SHIELD AAL2/çapraz DB lease entegrasyonu, kalıcı silme adaptörleri, süresi dolmuş token için kimlik doğrulamalı geri kazanım, tam davranış denetimi, iOS native giriş/API ve mağaza, sağlayıcı ve cihaz kabulleri. Mapbox kayıtlı erişim engeliyle ayrı açık.

## EV sağlayıcı erişimi

Mevcut Overpass uç noktalarında HTTP 429 ve DNS çözümleme hatası gözlendi. EV katmanı geçici kesinti mesajı gösterir, hatadan sonra yeni denemeye izin verir ve başarısız istekte istasyon ya da doluluk oluşturmaz. Otopark, hesap ve rota akışları EV sonucuna bağlı değildir. Sağlayıcı erişimi ve canlı EV katmanı fiziksel STAGING kabulünde açık kalır.

## SM-X130 ağ ve navigasyon kabulü

Aynı eski APK ve tablette mobil paylaşım, açılış, GPS, otomatik otopark, üyelik, yönetim yönlendirmesi ve native navigasyon ekranı için kullanıcı kabulü sağladı. Wi-Fi yolunun DNS, TLS, yönlendirme ve filtreleme bileşenleri açık. DNS zorlaması yapılmayacak. Gerçek sürüşte akıcılık, kamera, ok ve sapma bekliyor. Ses fiziksel kabulü açık.

Sonraki görsel iyileştirme listesi. Native vektör haritasında sokak isimleri ve bina ayrıntıları eksik. Üst ölçek Android durum çubuğuyla çakışıyor. Bu aşamada tasarım değişmedi.
