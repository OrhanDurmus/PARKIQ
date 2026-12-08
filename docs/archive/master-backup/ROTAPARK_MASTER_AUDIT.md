# ROTAPARK MASTER AUDIT — ön denetim ve onarım kaydı
26 Kasım 2026 | Kaynak: 09d25d3e958611f2ad624bed80762aeba1a4b3b3
Durum: AÇIK. 120 önceki inceleme maddesi kesin hata sayısı değildir. Bu belge bunların tematik konsolidasyonudur; birebir 120 maddelik kanıt matrisi henüz tamamlanmadı. Testler bu denetimde çalıştırılmadı. Canlı ortam ve fiziksel cihaz doğrulanmadı.

## Değişmez kurallar
Yalnız ayrı özel dal; main, Beta, Production, SHIELD yedeği ve kurtarma dalına yazma. Deploy, migration, APK üretimi yok. Her onarım için kaynak kanıtı, regresyon testi, commit ve uzak SHA doğrulaması. Cihaz kabulü olmadan tamamlandı deme. 9c8a6cd kurtarılamadı; tam eşdeğerlik bilinmiyor.

## Birleştirilmiş görev kaydı
Tür: H= kaynakta gözlenen hata/eksiklik, R=risk veya tasarım kararı, D=doğrulama gereksinimi. Öncelik P0 yayın engeli, P1 önemli, P2 sonraki özellik. Her satır açık.
| ID | Alan | Tür / öncelik | Kaynak ve iş | Kabul |
|---|---|---|---|---|
| A01 | Android | D/P0 | src/android-mobile.js, scripts/prepare-mobile.cjs: yerel SDK, HTTPS, STAGING köprüsü, 15s sınır, HTML yanıt reddi; kırılgan metin dönüşümleri | gerçek WebView ağ kaydı, iki açılış, çevrimdışı dönüş |
| A02 | Üyelik | R/D/P0 | account/index.html, otp-preflight.js, member-access.js: doğrudan SDK çağrıları, zaman sınırı, OTP engel sorgusu, PKCE | gerçek OTP, Google, Apple, oturum, engel, çıkış |
| A03 | GPS | D/P0 | src/android-mobile.js, index.html: düşük/hassas doğruluk denemeleri, izin reddi, zaman aşımı | gerçek cihazda iki açılış, izin ve konum senaryoları |
| A04 | Navigasyon | R/D/P0 | index.html, nav-b-design.js: eski oturum callback, heading recovery, kamera, rota; eski nav-cockpit.js varlığı tek başına hata değil | iki sürüş başlangıcı, rota dışı, durdur/başlat, ok ve kamera |
| A05 | Ses | R/P1 | navigation-voice.js, functions/api/tts.js: cihaz fallback, iptal, blob yaşam döngüsü, upstream süre sınırı ve kota | gerçek Azure/cihaz Türkçe ses, hata ve iptal |
| A06 | Otopark | R/D/P0 | functions/api/parking.js, business-parking.js: radius sözleşmesi, eksik veri, DDL GET, tarama maliyeti | üç şehir, hata/boş/kısmi ayrımı, ölçüm |
| A07 | EV | H/P0 | ev-charging.js: ortak abort timeout fallback engeli, sınırsız cache | timeout sonrası ikinci servis, loading kapanması, cache sınırı |
| A08 | Yönetici | R/P1 | staff/tasks/tasks.mjs, prepare-mobile.cjs, API middleware: Android yönetim ekranları kasıtlı hariç; güvenli mimari gerekli | yetkili ekran, yetkisiz erişim reddi |
| A09 | Moderatör | R/P1 | staff permissions SQL ve API: kişisel izinler, yazma yarışı | rol matrisi ve eşzamanlı iptal |
| A10 | Bildirim | R/D/P1 | nearby-push.js, push-subscription.js, workers/nearby-push-worker.js: eski abonelik sahipliği, web push cihaz desteği; CORS iddiası tekrar kontrol edilmeli | 1km, kendi bildirimi hariç, gerçek teslim |
| A11 | İşletme | H/R/P1 | business.js, business-occupancy.js, issue-access.js: ayrı yazmalar, kısmi güncelleme, oran sınırı, token yenileme | atomik güncelleme, yetki ve kötü giriş |
| A12 | Destek | R/P1 | contact-support.js, support-status.js, index.html: ayrı yazmalar, token süresi ve localStorage, 15 kayıt sınırı | erişim izolasyonu, saklama politikası, hata kurtarma |
| A13 | Topluluk | R/P1 | community-parking.js, my-reports.js, staff/parking-reports.js, parking-accuracy-report.js: KV kota, sayfalama, aktör kaydı | sahiplik, sayfalama, yarış testleri |
| A14 | SQL/RLS | R/D/P0 | supabase/migrations: eski rol/engel/kişisel izin fonksiyonları; canlı şema ayrı doğrulanmalı | RLS, grant, kurucu, engelli, kişisel deny matrisi |
| A15 | SHIELD | D/P0 | ayrı SHIELD yedeği; kontrollü uyumluluk, otomatik birleştirme yok | fingerprint, izole restore ve izin matrisi |
| A16 | Tarifeler | R/P1 | index.html, data/izelman-tariffs.json, ispark-occupancy.js: kaynak/tarih/isim eşleme ve zaman damgası kontrolü | resmî tarife, kimlik, timezone testleri |
| A17 | ETA | D/P2 | index.html: varış doluluk motoru tespit edilmedi; tüm ağaçta doğrula | geçmiş snapshot, tahmin kalibrasyonu, belirsizlik |
| A18 | Alternatif | D/P2 | index.html: 45s alternatif otopark kontrolü tespit edilmedi | güvenli alternatif önerisi, güncel doluluk |
| A19 | Favoriler | R/P1 | index.html: koordinat kimliği, cihaz bazlı localStorage, veri biçimi | kalıcı ID, hesap izolasyonu; senkronizasyon ürün kararı |
| A20 | Marka | D/P1 | themes/android-header.css, orijinal varlıklar | Git blob karşılaştırması, telefon/tablet görünümü |
| A21 | Performans | R/D/P1 | index.html, ev-charging.js, navigation-voice.js: cache sınırı, ağ, bellek | ölçülmüş açılış, FPS, bellek, uzun sürüş |
| A22 | Bağımlılık | R/P1 | package-lock.json, index.html, android-build.yml: master CDN, SRI, audit kapalı, Actions tag | npm audit, lisans, sabit sürüm ve CI |
| A23 | Test | D/P0 | scripts/check-android-master.sh, tests/*.test.mjs: statik ve sentetik testler, ayrı SQL testleri | tüm testleri yeniden çalıştır, gerçek davranış testi |
| A24 | iOS | H/D/P1 | prepare-mobile.cjs, capacitor.config.json: Android'e özel API ve vendor dönüşümü, mjs dışlama, native iOS yok | Xcode paketleme, izin, API ve gerçek iPhone |
| A25 | KVKK | D/P0 | account-deletion SQL, yerel depolama, servisler: silme talebi var, yürütücü yok | veri envanteri, saklama/silme, hukuki inceleme |
| A26 | Cihaz | D/P0 | ROTAPARK_MASTER_CHECKLIST.md: fiziksel kabul açık | ADB/WebView teşhis, gerçek test; cihaz erişimi gerekli |
| A27 | Mağaza | D/P0 | docs/mobile-store-release-plan.md eski; imzalı paket, gizlilik beyanı, test hesabı doğrulanmadı | güncel mağaza kontrol listesi, kapalı test |
| A28 | Rapor | D/P0 | bu belge | uzak SHA, tam kanıt matrisi, mükerrer kayıtların ayrımı |

## Uygulama sırası
A01 → A02 → A03 → A06/A07 → A04 → A05; A14/A15 güvenlik yayın kapısı; ardından A08–A13, A16/A19, A17/A18, A20–A23, A25–A27. A26 cihaz erişimi sağlandığında ilk teşhis aşamasında kullanılır, sona ertelenmez. Yeni özellikler çekirdek stabilizasyonundan sonra.
## Açık sınırlamalar
Önceki raporlardaki bazı riskler kesin hata gibi ifade edildi; özellikle CORS, doğrudan RPC, eski dosya varlığı, cihaz bazlı tercih ve eksik özellik iddiaları yeniden doğrulanmalı. 193 dosyanın tamamının satır satır incelendiği iddia edilmiyor. Önceki kontrol listesi 110 Node + 8 Python testini bildiriyor; bağımsız tekrar yok. Fiziksel cihaz, canlı servis, npm audit, mağaza ve hukuki doğrulama açık.

## 26 Kasım 2026 stabilizasyon kaydı

Ana kaynak ve SHIELD GitHub’da özel, PARKIQ herkese açık. Kaynak yedek dalı `09d25d3e958611f2ad624bed80762aeba1a4b3b3`, denetim dalı `07ba9d413d157ddbd06efa09f857c56d582538b0` olarak çözüldü. Denetim belgesi `c6ec774a27275af99dab67a552cffbada12b8502` ile doğrulanmış kaynaktan açılan çalışma dalına aktarıldı. Kaynak onarım ucu GitHub’dan `fa7fa6cb4b8cf493d4afdea5af6f88292eff6a6f` olarak tekrar okundu. Belge düzenlemesinin güncel SHA’sı dalın commit geçmişindedir. [Özel çalışma dalı](https://github.com/OrhanDurmus/rotapark-fcm-test-source/tree/fix/rotapark-master-final-stabilization)

193 dosya envanterlendi, 45 dosya hedefli incelendi ve 148 dosyanın ayrıntılı kapsamı açık. On kaynak bulgusunda onarım, bir bulguda kısmi onarım, bir mükerrer kapsam ve bir yanlış pozitif genel iddia kaydedildi. 120 maddelik önceki tekil kayıt bulunamadı. Tam dosya matrisi ve sınıflandırma [kapsam](ROTAPARK_AUDIT_COVERAGE.md) ve [bulgu](ROTAPARK_FINDINGS_REGISTER.md) kayıtlarında.

Başlangıçtaki 110 Node ve 8 Python vakası bağımsız tekrarlandı. Son kaynak ucunda 121 Node ve 8 Python geçti. Android sync, Chromium renderer ve yerel kabuk, izole hesap silme ve personel PostgreSQL testleri ile SQLite transaction regresyonları geçti. npm audit bir kritik bulgudan sıfıra indi. [Test sonuçları](ROTAPARK_TEST_RESULTS.md) · [Onarım raporu](ROTAPARK_REPAIR_REPORT.md)

PARKIQ’daki tarih ekli Mapbox dalı ve CI kayıtları bulundu. Maps 11.16.0 çizim kontrolü ve ayrı Navigation 3.34.4 derlemesi doğrulandı. Ortak runtime ve fiziksel sürüş açık. Ses sözleşmesi otomatik testli, cihazda Türkçe kalite ve gerçek Azure teslimatı açık. [Mapbox](ROTAPARK_MAPBOX_REPORT.md) · [Performans](ROTAPARK_PERFORMANCE_REPORT.md)

A01–A29 güncel durumları ve kalan kabul koşulları [ana kontrol listesinde](ROTAPARK_MASTER_CHECKLIST.md). [Güvenlik ve SHIELD](ROTAPARK_SECURITY_REPORT.md) · [Cihaz kabulü](ROTAPARK_DEVICE_ACCEPTANCE.md) · [Yayın hazırlığı](ROTAPARK_RELEASE_READINESS.md) · [Kalan işler](ROTAPARK_REMAINING_TASKS.md)

## İkinci aşama

Başlangıç commit’i `cc34ec2d196093b98797fdec1398f1eac606e33e`. İlk aşamanın 10 onarımı korundu. İkinci aşama ilk onarım kontrol noktası `737c18635bcfec7e3b863646a50b98b4f00d2210` olarak GitHub’dan doğrulandı. Son kaynak ucu `0d31c7e01e51a225e2395ab54939a861cfe55ce3`.

Önceki 148 açık dosyada dosya bazlı yapı/sözleşme kontrolü tamamlandı, bunların 16’sında ayrıca hedefli akış incelendi. Ayrıntılı davranış denetiminin kalan kısmı [kapsam matrisinde](ROTAPARK_AUDIT_COVERAGE.md).

Rota istekleri kapanışta iptal ediliyor ve raster tile yüklenmeden MapLibre görünümü açılmıyor. Favori ve park konumu hesaplara ve misafire ayrı saklanıyor. Azure çağrısı yerel atomik kotaya, KV aboneliği salt sahip doğrulamalı silmeye alındı. Delege personel işlemlerinde yetki iptali yerel PostgreSQL üzerinde seri hale getirildi. Android API 36 proje hazırlığı geçti. [Onarım raporu](ROTAPARK_REPAIR_REPORT.md) · [Test sonuçları](ROTAPARK_TEST_RESULTS.md)

Mapbox 11.34.4 çizim sorunu aynı emülatör matrisinde Maps tek başınayken de görülüyor. Piksel artefaktı erişimi engelli ve ortak native çalışma tekrar edilemedi. [Mapbox raporu](ROTAPARK_MAPBOX_REPORT.md)

## Üçüncü aşama

Başlangıç `17a248ff74214915154a8f25aaddca1cf7f5e68c`. Önceki onarımlar Git geçmişinde korundu. Üçüncü aşama son kaynak ucu `af0fefce18cce27a8abcfa719decddbadb1566f3`.

API 36 için Java ve Android kaynak derlemesi geçti. Neural TTS akışında aynı etkin komut birleştirildi ve oynatma başlangıcı zaman sınırı aldı. İki ağsız Chromium vektör oturumu tamamlandı. Kesişen rota parçalarında güvenilir hareket yönü, yakın geometri adayları arasında yön okunu belirliyor. Destek tokenı süreli, itiraz bileti tek kullanımlı. Toplulukta sınırlı KV cursor ve atomik D1 hesap kotası hazır. [Testler](ROTAPARK_TEST_RESULTS.md) · [Onarımlar](ROTAPARK_REPAIR_REPORT.md)

Mapbox NDK 27 sürüm eşleşmesi sağlayıcı belgesinde doğrulandı. Maven erişimi 403 verdi. Native Mapbox render, gerçek sürüş, Azure ses kalitesi ve SHIELD ana dal entegrasyonu açık. [Mapbox incelemesi](ROTAPARK_MAPBOX_REPORT.md) · [Kalan işler](ROTAPARK_REMAINING_TASKS.md)

## Dördüncü aşama

Başlangıç `8abf6f1e15ae5890e2ac6b5264c583cd2ba2d129`. Kaynak ucu `5b2fa18de2689d93d46bb289572fd3197dae2453`. Rota çizimi ve Türkçe mesafe okunuşu düzenlendi. Silme kuyruğuna salt okunur toplu uygunluk ön kontrolü eklendi. Önceki kaynak onarımları korundu. [Onarım raporu](ROTAPARK_REPAIR_REPORT.md) · [Test sonuçları](ROTAPARK_TEST_RESULTS.md)

## Nihai kaynak onarımı

Başlangıç `1a5c1e2f5dca0f440c961a0a068c2e1174cab305`. SHIELD Access, sentetik silme çekirdeği, işyeri doluluk tahmini ve alternatif rota, fiyat doğrulama, iOS varlık paketi ve destek tokenı rotasyonu kaynakta işlendi. Mapbox kayıtlı erişim engeliyle açık. Önceki onarımlar Git geçmişinde korundu.
