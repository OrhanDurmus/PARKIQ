# ROTAPARK bulgu kaydı

Satır numaraları, aksi belirtilmedikçe başlangıç commit’i `09d25d3` içindir. Ön rapor 120 maddeyi tematik olarak birleştirmiş. Tekil 120 maddelik kayıt, sağlanan rapor ve erişilen geçmişte bulunamadı. Aşağıdaki sayılar yalnız bu çalışmanın kayıtlarına aittir.

| ID · alan | Sınıf · önem | Kaynak ve kök neden | Düzeltme veya kabul kriteri | Durum |
| --- | --- | --- | --- | --- |
| F01 · A01/A04/A22 | Güvenlik açığı · Kritik | `package.json:21`, `index.html:191`, `scripts/prepare-mobile.cjs:32`. MapLibre 5.6.2 kritik npm duyurusunun etkilenen aralığında. | 6.19.0 sabit. Yerel modül ve worker, Chromium örnek çizimi, npm audit ve gerçek Android WebView çizimi. [GHSA-jrc7-96c5-q579](https://github.com/advisories/GHSA-jrc7-96c5-q579) | Kaynak onarıldı. Cihaz açık. |
| F02 · A01 | Kesin kaynak hatası · Yüksek | `src/android-mobile.js:62`. HTML kontrolü giriş uçlarıyla sınırlı. Diğer uçlar HTML’yi ayrıştırmaya veya oynatmaya çalışabiliyordu. | HTML/XHTML köprüde anlamlı Türkçe hataya dönüşür. JSON hata yanıtları ve ses akışı korunur. | VM testi geçti. |
| F03 · A02 | Kesin kaynak hatası · Yüksek | `index.html:929–945`. Geçici üye erişim hatası token sağlayıcısını kalıcı kapatıyor. Gecikmeli rol yanıtı güncel hesaba yetişebiliyor. | Her istek güncel oturumu doğrular. Giriş ve rol yenilemesi eski sonuçları bırakır. Ağ geri gelince yeniden dene. | Token yaşam döngüsü testi geçti. Cihaz akışı açık. |
| F04 · A07/A21 | Kesin kaynak hatası · Yüksek | `ev-charging.js:13–29`. Birincil zaman aşımı hem birincil hem yedek sinyali iptal ediyor. `cache` süresiz ve sınırsız. | İstek başına 18 sn süre sınırı, ortak kullanıcı iptali, en fazla 20 bölge, 5 dk TTL ve 250 istasyon. Başarısızlık yüklemeyi kapatır. | Zaman aşımı, iptal, TTL ve servis hatası testleri geçti. |
| F05 · A05/A21 | Kesin kaynak hatası · Yüksek | `navigation-voice.js:9–11`. İptal ağ isteğini ve blob URL’sini bırakıyor. Yeni Azure isteği sırasında eski cihaz sesi sürebilir. | İstek, ses ve URL birlikte iptal edilir. Boyut ve içerik türü doğrulanır. Eski hata durumu yeni anonsu etkileyemez. | Ses yaşam döngüsü testi geçti. Gerçek ses açık. |
| F06 · A04/A21 | Kesin kaynak hatası · Yüksek | `index.html:275–309`. Renderer, işaretçi ve gecikmeli çizim navigasyon kapanışından sonra yaşıyor. | Renderer, işaretçi, zamanlayıcı ve animasyon karesi kapatılır. Eski callback ikinci oturumu etkileyemez. | İki sentetik renderer oturumu geçti. |
| F07 · A08/A09/A14 | Güvenlik açığı · Yüksek | `supabase/migrations/20261110_rotapark_roles.sql:14–43`. Eski rol tabanlı RPC’ler üyelik engelini rol çözümünde görmüyor. | Ortak rol sorgusu engelli personele normal kullanıcı rolü döndürür. Aktif kurucu/yönetici erişimi ve transaction geri alma test edilir. | Önceki sürüm izole SQL’de başarısız, düzeltme geçti. Canlı uygulama açık. |
| F08 · A11 | Kesin kaynak hatası · Yüksek | `functions/api/business.js:15–16`. Başvuru ve konum iki ayrı yazma. İkinci hata ilk satırı telafi işlemine bırakıyor. | Tek D1 batch, konum yazma hatasında iki kayıt da geri alınır. | SQLite davranış testi geçti. D1 ortamı açık. |
| F09 · A12 | Kesin kaynak hatası · Yüksek | `functions/api/contact-support.js:4–15`. Ayrı yazmalar erişim anahtarı eksik kayıt bırakabilir. JSON null işlenmiyor. | İstek ve token tek D1 batch’te. Hatalı gövde 400. KV işaretçisi hatası kaydedilmiş kullanıcı tokenını kaybettirmez. | SQLite davranış testi geçti. D1/KV eşzamanlı kota açık. |
| F10 · A11/A16 | Kesin kaynak hatası · Yüksek | `functions/api/business-occupancy.js:17–27`. Doluluk/kapasite/saat yazıldıktan sonra fiyat doğrulanıyor ve geçmiş ayrı yazılıyor. | Ön doğrulama ve yazma anında token, onay, kapasite kontrolü. Doluluk, kapasite, saat, fiyat ve geçmiş tek D1 batch. | SQLite geçti. D1 ortamı açık. |
| F11 · A10 | Güvenlik açığı · Yüksek | `functions/api/push-subscription.js:19–25`. Eski KV aboneliğinde endpoint anahtarıyla sahiplik kontrolü olmadan kayıt yazılıyor. | Sahip değişimini önle ve gerçek D1/KV geçiş durumunu doğrula. Sentetik iki kullanıcı sahiplik testi. | Açık. D1 ve KV ayrı doğrulanmalı. |
| F12 · A05/A22 | Mimari risk · Yüksek | `functions/api/tts.js:7–21`. Azure çağrısından önce uygulama kotası ve upstream süre sınırı görünmüyor. | Upstream 5 sn timeout, ses içerik türü ve Türkçe ondalık SSML düzeltildi. Atomik istek ve harcama kotası açık. | Kısmi onarım. |
| F13 · A02/A14 | Güvenlik riski · Yüksek | `functions/api/otp-preflight.js:3–12`. Ön kontrol, kimlik doğrulanmadan engel durumunu döndürüyor. | Kullanıcı desteği korunarak engel durumu ve kota gereksinimini anonim yanıt sözleşmesiyle yeniden tasarla. | Açık. |
| F14 · A09/A14/A15 | Mimari risk · Yüksek | `supabase/migrations/20261119030000_staff_permissions.sql:115–130` genel rol tablosuna bakıyor. `20261121090000_staff_member_tasks.sql:12–19` yetkiyi yazma kilidinden önce okuyor. | Rol ve kişisel izinlerin önceliği belirlenir. İptal/yazma eşzamanlı testinde iptal sonrasındaki işlem reddedilir. | Açık. SHIELD’de ilgili adaylar var. |
| F15 · A19/A25 | Güvenlik ve veri izolasyonu riski · Yüksek | `index.html:224,428`. Park Yerim ve favoriler cihaz düzeyinde sabit anahtarlarla saklanıyor. | İki hesap ve misafir arasında açık veri sahipliği. Eski kayıtlar güvenli ele alınır. | Açık. |
| F16 · A24 | Eksik özellik · Orta | Git ağacında `ios/` yok. `scripts/prepare-mobile.cjs:26` yerel SDK ve STAGING köprüsünü Android’e bağlıyor. | macOS’ta iOS hedefi, yerel SDK, konum, Apple giriş ve cihaz doğrulaması. | Açık. |
| F17 · A27 | Eksik yayın hazırlığı · Yüksek | Oluşturulan `android/variables.gradle` Android hedefini 35 olarak veriyor. | Google Play için API 36 ön kontrolü ve daha sonra yetkili AAB doğrulaması. | Açık. |
| V01 · A01/A10 | Yanlış pozitif · Orta | `functions/api/_middleware.js:1–68` ve `tests/android-local-startup.test.mjs`. Genel CORS yok iddiası mevcut STAGING izin listesiyle uyuşmuyor. | Kullanılan her yöntemi, izin ve cihaz teslimatı ayrı doğrulanır. İzinli mobil testleri ve TTS OPTIONS geçti. | Genel iddia kapandı. Bildirim cihaz testi açık. |
| V02 · A04/A29 | Mükerrer · Orta | A04 yönlendirme ve A29 SDK geçişi aynı rota ve cihaz kabul kriterlerine dayanıyor. | Ortak rota yaşam döngüsü ve cihaz senaryosu. Mapbox geçişi ayrıca SDK render ve sağlayıcı testini gerektirir. | Ortak takip. |
| V03 · A03/A04/A05/A26 | Fiziksel cihaz doğrulaması · Yüksek | GPS, WebView ve sürüş örnekleri. | [Cihaz kabul listesi](ROTAPARK_DEVICE_ACCEPTANCE.md). | Açık. |
| V04 · A02/A16/A29 | Canlı servis doğrulaması · Yüksek | OTP teslimi, OAuth, fiyat kaynakları ve Mapbox sağlayıcı erişimi. | Staging test hesapları, belediye tarife kanıtı, kapsamı doğrulanmış Mapbox erişimi. | Açık. |

## İkinci aşama

| ID · alan | Kanıt ve kök neden | Sonuç |
| --- | --- | --- |
| F11 · A10 | Eski KV POST sahiplik ve eşzamanlılık garantisi vermiyordu. Temiz D1 şemasında kayıt işleyicisinin beklediği `owner_id` yoktu. | KV POST 410, mevcut sahip doğrulamalı silme korunuyor. D1 temiz/upgrade şeması, atomik iki hesap ve eski kayıt anahtar ispatı testli. |
| F12 · A05 | Anonim Azure isteği için sağlayıcıdan önce ortak harcama kapısı yoktu. | D1 atomik 30/dakika ve 500/gün, 2 KiB gövde. Kota yoksa Azure çağrısı yok. Gerçek sağlayıcı teslimi açık. |
| F14 · A09/A14 | Üye görevleri ve engel kaldırma RPC’leri yazma kilidinden önce yetkiyi okuyordu. | Yetki iptali, kişi bazlı ret ve yazma PostgreSQL’de doğrulandı. D1/Access yolları açık. |
| F15 · A19/A25 | Tarayıcıdaki iki eski anahtar hesabı tanımıyordu. Gecikmiş GPS sonucu farklı hesabın kaydına yazılabiliyordu. | Hesap UUID’si veya misafir kapsamı, belirsiz durumda kilit, nesil denetimi. Sahibi bilinmeyen kayıtlar korunuyor ve gösterilmiyor. |
| F17 · A27 | Capacitor 7 temiz proje şablonu API 35 hedefliyordu. | API 36 ve uyumlu AGP hazırlık adımında sabitleniyor. Native derleme ve cihaz açık. |
| F18 · A03/A04 | Rota zamanlayıcısı HTTP başlıklarında kalkıyordu. Kapanış ve gecikmiş GPS sonucu etkin rota isteğiyle birlikte yönetilmiyordu. | Gövdeyle birlikte zaman sınırı, kapanışta iptal ve GPS nesil denetimi. |
| F19 · A04/A21 | MapLibre’ın idle olayı ya da 3,2 sn zamanlayıcısı boş raster görüntüyü öne çıkarabiliyordu. | Geçerli raster tile ve idle görülene kadar Leaflet görünür. 5 sn içinde başarısız renderer bırakılır. |

## Üçüncü aşama

| ID · alan | Kanıt ve kök neden | Sonuç |
| --- | --- | --- |
| F20 · A04 | `index.html` yön oku daha önce en yakın geometriyi hareket yönünü gözetmeden seçiyordu. Kesişimde ters yöne hizalanabiliyordu. | Güvenilir heading ile en çok 8 m mesafe eşdeğeri bağ kırma. Uzak segment tercih edilmiyor. Sentetik kesişim testi geçti. |
| F21 · A05 | `navigation-voice.js` aynı etkin komutta medya isteğini yeniden başlatabiliyor, `play()` başlangıcı bekleyebiliyordu. | Etkin komutu birleştirme, 2,5 sn oynatma başlangıç sınırı, bir kez yedek ses ve blob temizliği. |
| F22 · A12 | `support-status.js` erişim tokenının yaşını değerlendirmiyordu. `blocked-support.js` itiraz ve erişim kaydını ayrı yazıyordu. | 90 gün TTL, geçersiz zaman reddi, KV eski okuması karşısında atomik tek D1 kabulü. |
| F23 · A13 | `community-parking.js` ilk KV listesini kesiyor ve eventual-consistent KV sayaçlarına dayanıyordu. | 150 kayıtlık cursor, arayüzde üç sayfa sınırı, hesap başına atomik 5/saat D1 kabulü. Migration kaynakta. |

## Dördüncü aşama

| ID · alan | Kanıt | Sonuç |
| --- | --- | --- |
| F24 · A04/A21 | `index.html` aynı GPS turunda rota GeoJSON’unu iki kez aktarabiliyor ve rota başını doğrusal arıyordu. Kamera, 16 ms kare varsayımıyla güncelleniyordu. | Tek güncelleme noktası, 5 m değişim eşiği, binary arama ve geçen süreye dayalı 70 ms kamera örneklemesi. |
| F25 · A05 | `speakTurkish` mesafe kısaltmalarını ve noktalı ondalığı doğrudan ses motoruna veriyordu. | `1.5 km` → “1,5 kilometre”, `80 m` → “80 metre”. Azure/cihaz komut sözleşmesi testli. |
| F26 · A25 | Silme istek kuyruğunda yürütücü öncesi toplu uygunluk görünümü yoktu. | Salt okunur sınıflandırma ve açık oturum sayımı eklendi. Yürütme ve diğer veri depoları açık. |

## Nihai kaynak onarımı

F27: Yönetim API’lerinde host’a bağlı Access katmanı eklendi. F28: İşletme veritabanı yoksa 503 dönüyor ve geçersiz fiyat null kalıyor. F29: Destek erişimi kullanıcı kontrollü atomik rotasyon ve kayıp yanıtın aynı tokenla tekrarını destekliyor. F30: ETA tahmini üç ayrı benzer gün olmadan gösterilmiyor. Mevcut boşluk ile tahmin ayrı sunuluyor.
