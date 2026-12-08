# ROTAPARK Master stabilizasyon kontrol listesi

Kaynak `09d25d3e958611f2ad624bed80762aeba1a4b3b3`. Denetim `07ba9d413d157ddbd06efa09f857c56d582538b0`. Çalışma dalı `fix/rotapark-master-final-stabilization` özel ana depoda. Aşağıdaki tablo 26 Kasım 2026 çalışmasının güncel durumudur. Tarihsel kontroller ayrı bölümde duruyor.

| ID | Alan | Durum | Kanıt ve yapılan iş | Kalan kabul |
| --- | --- | --- | --- | --- |
| A01 | Android | Üçüncü aşama doğrulandı · alt kapsam | API 36 Java, kaynaklar ve manifest native derlemede geçti | Android 16 cihaz açılışı ve ekran uyumu |
| A02 | Üyelik | İkinci aşama doğrulandı · alt kapsam | Hesap A → B → misafir → A Chromium oturum geçişi | Gerçek OTP, OAuth ve profil |
| A03 | GPS | Üçüncü aşama doğrulandı · alt kapsam | Kesişimde güvenilir heading yön okuna bağlanıyor | Gerçek GPS, kamera ve sürüş |
| A04 | Navigasyon | Üçüncü aşama doğrulandı · alt kapsam | Ağsız iki vektör oturumu, 5 m çizim eşiği, kesişim ve iptal | Native Mapbox, sürüş ve rota sapması |
| A05 | Türkçe ses | Üçüncü aşama doğrulandı · alt kapsam | Türkçe mesafe komutu, etkin anons birleştirme ve 2,5 sn oynatma sınırı | Gerçek Azure süreleri ve Türkçe telaffuz |
| A06 | Otopark | Denetlenen akışta otomatik test başarılı | Dört veri durumu ve üç STAGING kataloğu yerelle aynı | Resmî kaynak, koordinat ve üç şehir cihaz testi |
| A07 | EV | Onarıldı | F04 · Fallback, iptal, TTL, katman | Gerçek servis, operatör ve rota |
| A08 | Yönetici | İkinci aşama doğrulandı · alt kapsam | Delege RPC yetki kontrolü kilitten sonra | Eski yönetim yolları ve canlı Access |
| A09 | Moderatör | İkinci aşama doğrulandı · alt kapsam | Delege işlem ve yetki iptali yerel PostgreSQL’de seri | SHIELD AAL2 ve yönetim işleyicisi uyumu |
| A10 | Bildirim | İkinci aşama doğrulandı · alt kapsam | KV kayıt yazımı kapalı, D1 sahiplik koşulu ve temiz şema | Gerçek abonelik/iptal ve cihaz teslimi |
| A11 | İşletme | İkinci aşama doğrulandı · alt kapsam | Yerel workerd D1 işletme ve doluluk geçti | Gerçek D1 şema ve token yaşam döngüsü |
| A12 | Destek | Üçüncü aşama doğrulandı · alt kapsam | 90 gün erişim süresi ve tek kullanımlık D1 itiraz kaydı | Kayıt saklama, iptal/yenileme ve cihazda süre sonu görünümü |
| A13 | Topluluk | Üçüncü aşama doğrulandı · alt kapsam | KV cursor, sınırlı harita sayfası, D1 hesap kotası | Canlı migration ve Yer Var/Yok teslimi |
| A14 | Supabase SQL/RLS | Üçüncü aşama doğrulandı · alt kapsam | Yerel yetki iptali yarışı ve hesap silme talebi fixture tekrar geçti | Canlı şema ve RPC sürümleri |
| A15 | SHIELD | Üçüncü aşama doğrulandı · alt kapsam | SHIELD arşivi Access, 17.11 uyumluluk, AAL2 ve rol yarışı geçti | AAL2, host eşlemesi ve ana dala çapraz DB uyumu |
| A16 | Tarifeler | Canlı servis doğrulaması bekliyor | Üç katalog STAGING 200, F10 | Yetkili tarife, zaman dilimi, güncellik |
| A17 | ETA doluluk | Bekliyor | Geçmiş veri yeterliliği ve doğruluk ölçümü açık | Sentetik geçmiş tahmini hazır, canlı veri kalibrasyonu |
| A18 | Alternatif rota | Bekliyor | Çekirdek test kapısına bağlı | 45 sn kaynak kontrolü ve tercihli öneri hazır, cihaz kabulü |
| A19 | Favoriler ve Park Yerim | İkinci aşama doğrulandı · alt kapsam | Favori ve park konumu UUID/misafir kapsamlı, Chromium geçişi geçti | Cihazda iki hesap ve çevrimdışı başlangıç |
| A20 | Marka | Fiziksel cihaz testi bekliyor | Dört Git blob’u tarihsel markayla aynı | Sistem açılış, B arayüzü, telefon/tablet |
| A21 | Performans | Üçüncü aşama doğrulandı · alt kapsam | Yerel iki vektör oturumunda 562/172 ms ve canvas temizliği | Android kare süreleri ve uzun sürüş belleği |
| A22 | Bağımlılık | Otomatik test başarılı | F01 · npm audit kritik 1 → 0, CDN sürümü sabit | Actions SHA, geçmiş sır ve lisans incelemesi |
| A23 | Derleme ve test | Üçüncü aşama doğrulandı · alt kapsam | 143 Node, 8 Python, API 36 native Java ve Chromium fixture | Cihaz, imzalı paket ve canlı sağlayıcı kabulü |
| A24 | iOS | Harici bağımlılık nedeniyle engellendi | F16 · native hedef bulunmadı | macOS/Xcode, iPhone, TestFlight |
| A25 | KVKK | Üçüncü aşama doğrulandı · alt kapsam | Silme talebi ve salt okunur kuyruk ön kontrolü izole testli | Yürütücü, saklama süreleri ve gerçek veri işlemleri |
| A26 | Cihaz kabul hazırlığı | Fiziksel cihaz testi bekliyor | Tek kabul listesi hazır | Gerçek telefon, tablet, STAGING test hesabı |
| A27 | Mağaza | Üçüncü aşama doğrulandı · alt kapsam | API 36 Java derleme ve birleşik manifest geçti | İmzalı AAB, cihaz kabulü ve iOS |
| A28 | Kalıcı denetim | Üçüncü aşama doğrulandı · alt kapsam | Topluluk, destek ve iki navigasyon alt akışı incelendi | Kalan satır satır davranış denetimi |
| A29 | Mapbox | Erişim engeli | Maven CONNECT 403. NDK 27 çifti sağlayıcı belgelerinde uyumlu | Emülatörde Mapbox render nedeni, ortak runtime ve B entegrasyonu |

Kök neden, dosya ve kabul ölçütü [bulgu kaydında](ROTAPARK_FINDINGS_REGISTER.md). Değişiklik ve regresyon [onarım raporunda](ROTAPARK_REPAIR_REPORT.md). Uzak dal ve aşama commit’leri [ana denetim raporunda](ROTAPARK_MASTER_AUDIT.md).

## Tarihsel kurtarma kontrol listesi

Aşağıdaki kayıt önceki aşamaya aittir. Bu çalışmanın tekrarları için güncel test raporunu kullan.

Android geliştirme dalı `fix/android-master-stabilization`. Temel yerel açılış `59c3148`, STAGING entegrasyonu `35aae7f`. Canlı STAGING dağıtımı `c7b50ad5-1e7f-4b14-b149-ae5df7e49822`, geri dönüş noktası `d71923ad-642d-4ddb-a5ce-0119d3d3fd17`. Dağıtım yalnızca STAGING CORS dosyasını ve üç eksik belediye kataloğunu içeriyor.

Her değişiklikte `npm ci`, `npm run mobile:android:sync` ve `bash scripts/check-android-master.sh` çalıştır. CI aynı adımları uygular. İlgili gerçek STAGING ve cihaz testlerini yeniden çalıştır, ölçülen sonucu aşağıya yaz. Sentetik test sonuçları cihaz veya canlı servis onayı yerine geçmez. Son APK'da `python scripts/verify-android-apk.py <apk>`, Android imza doğrulaması ve SHA-256 zorunlu.

## Kaynak ve marka

| Gereksinim | Kaynak | Sonuç ve durum |
| --- | --- | --- |
| Dallar, önceki düzeltmeler ve gerileme | Yerel Git geçmişi, `scripts/check-android-master.sh` | `59c3148` ve `35aae7f` dalın ataları. Önceki aşamada altı API ile sınırlanan CORS, mevcut mobil işlevler için yerelde genişletildi. |
| Onaylı logo, başlatıcı ve açılış | `rotapark-icon-512.png`, `rotapark-icon-192.png`, `scripts/prepare-android.cjs`, `index.html` | Mevcut siyah-altın varlık Android başlatıcı ve sistem açılışına bağlandı. 192/512 PNG dosyaları `6c99bcd` Git blob’larıyla, üst JPG ve SVG `2b13848` Git blob’larıyla bayt bayt karşılaştırıldı. 512 PNG’nin üretilen native kaynak kopyası da birebir. Cihaz görünümü bekliyor. |
| Siyah-altın, İstanbul silüeti ve sahte kontroller | `themes/rotapark-ilk-eskiz-ust-gorsel.jpg`, `themes/android-header.css` | Onaylı görselin üst şeridi CSS ile görünümden çıkarıldı, silüet ve alt bölüm korundu. Menü, Hesabım ve bildirim gerçek DOM kontrolleri. |
| Telefon, dik ve yatay tablet, durum çubuğu | `themes/android-header.css`, `capacitor.config.json` | Chromium 360×800, 800×1280 ve 1280×800 ekranlarında düğme boyutu, çakışma ve bant testi geçti. Android sistem çubuğu ve ekran kesiti fiziksel doğrulaması bekliyor. |

## Açılış, API ve üyelik

| Gereksinim | Kaynak | Sonuç ve durum |
| --- | --- | --- |
| Paket içi açılış, ilk/ikinci açılış, Access yönlendirmesi, siyah/beyaz ekran ve sonsuz yükleme | `capacitor.config.json`, `scripts/prepare-mobile.cjs`, `src/android-mobile.js` | Yerel HTTPS ve uzak başlangıç adresinin yokluğu regresyon testinde geçti. Önceki 59c3148 APK'sı tablette iki kez açılmıştı. Bu adayın cihaz açılışları ve hata senaryoları bekliyor. |
| STAGING hedefi, tanıtım adresinin kaldırılması, JSON ve Türkçe ağ hataları | `scripts/prepare-mobile.cjs`, `src/android-mobile.js`, `account/index.html` | Yerel STAGING hedefi ve HTML yanıtının anlaşılır şekilde reddi geçti. Canlı altı temel API'nin JSON, CORS ve olumsuz istek kontrolleri geçti. |
| Ek kullanıcı uçları | `functions/api/_middleware.js`, `tests/android-local-startup.test.mjs` | Bildirim, destek, topluluk raporu, kişisel rapor, doğruluk bildirimi, yürüme ve TTS için yöntem ve başlık izinleri yerel testte geçti. Canlı ek 12 yöntem/yol ön isteği 204. Eski 405 sonuçları giderildi. Android yerel WebView'de web push doğrulanmadı. Yönetim/personel/SHIELD yolları hariç. |
| OTP gönderme/doğrulama ve hesap engeli | `account/index.html`, `functions/api/otp-preflight.js`, `functions/api/member-access.js` | Canlı sentetik e-posta ön kontrolü önceki dağıtımda 200, bu denetimde geçersiz e-posta 400 ve oturumsuz üye erişimi 401. Gerçek OTP, engelli test hesabı ve doğrulama bekliyor. |
| Google/Apple ve PKCE | `account/index.html`, `src/android-mobile.js`, `scripts/android-native/RotaparkAuth.java` | Yerel callback işleme ve tekrar reddi testli. Hatalı PKCE dönüşü Türkçe bildirilir ve giriş dönüşü uygulama kaynağıyla sınırlıdır. Sağlayıcı dönüş izin listesi ve gerçek Google/Apple akışı doğrulanmadı. |
| Oturum, çıkış, profil | `account/index.html`, `functions/api/member-access.js` | Chromium sentetik testinde OTP, oturumun korunması, profil güncelleme, yeniden doğrulama, silme talebi kabulü, çıkış ve engelli hesabın oturum kapatması geçti. Gerçek hesapla oturum geri yükleme, çıkış, profil ve e-posta güncelleme bekliyor. |
| Hesap silme | `account/index.html`, `supabase/account-deletion/`, `tests/account-deletion-*.sql` | Kullanıcıya açık, yeniden OTP doğrulamalı silme **talebi** yerelde hazır. SQL henüz canlıda uygulanmadı, bu yüzden canlıda panel kapalı. Oturum, OTP süresi, hesap sahipliği, kurucu/personel, engel ve rol atama/engelleme referansları, doğrudan yazma reddi ve idempotency izole PostgreSQL’de geçti. Silme işleminin kendisi ve kayıt saklama/temizleme onayı açık. |

## Konum, otopark ve navigasyon

| Gereksinim | Kaynak | Sonuç ve durum |
| --- | --- | --- |
| Native izinler, Konumum, ilk/ikinci konum ve izin reddi | `scripts/prepare-android.cjs`, `src/android-mobile.js`, `index.html` | Kaba/hassas manifest izinleri yerel projede var. Konumum, açılış ve izin diyalogu Android konum yardımcısını kullanır. Sentetik zaman aşımı ve düşük doğrulukta ikinci istek, uygun ilk konum ve izin reddinde tekrar denememe doğrulandı. Gerçek GPS, iki açılış ve reddedilmiş izin altında cihaz davranışı bekliyor. |
| İstanbul, Ankara, İzmir | `functions/api/parking.js`, `data/parking-turkiye.json`, `data/parking.json` | Canlı 5 km sorguları sırasıyla 1.314, 905 ve 790 JSON kaydı döndürdü. |
| İSPARK, İZELMAN, ANPARK, EV, fiyat ve doluluk | `index.html`, `data/parking-*.json`, `data/izelman-tariffs.json`, `ev-charging.js`, `functions/api/ispark-occupancy.js` | Yerel Android paketi belediye kataloglarını içeriyor. Önceki dağıtımda katalog dosyaları eksikti. Şimdi üçü 200 JSON, SHA-256 değerleri kaynakla aynı. İSPARK 234, İZELMAN 82 ve ANPARK 23 kayıt. Canlı tarifede 32 satır var. EV filtresi, fiyat doğruluğu ve gerçek zamanlı doluluk uçtan uca doğrulanmadı. |
| İşaretler, detay, arama, favoriler, en yakın otopark | `index.html`, `tests/app-smoke.test.mjs`, `tests/rotapark-smoke.cjs` | Üç boyutta sentetik pin çizimi ve mevcut regresyonlar geçti. Gerçek verilerle cihaz etkileşimleri bekliyor. |
| Park yerimi kaydet, Yer Var/Yok, veri hatası | `index.html`, `functions/api/community-parking.js` | Hata ve boş liste ayrı kod yollarında. Topluluk API regresyonları geçti. Cihazda saklama, gerçek yazma ve silme bekliyor. |
| B tasarımı, uydu, 3D binalar | `nav-b-design.js`, `nav-cockpit.js`, `index.html` | Onaylı akışın kaynak dosyaları bu dalda değiştirilmedi. Mevcut navigasyon regresyonları geçti. Cihazda tasarım ve uydu görünümü bekliyor. |
| İki navigasyon başlangıcı, yön oku, titreşim, rota dışı, kamera, Türkçe ses, yeniden rota, durdurma | `index.html`, `navigation-voice.js`, `functions/api/walking-route.js`, `functions/api/tts.js` | Yerel kod regresyonları geçti. Canlı yürüyüş ve TTS ön istekleri 204. Gerçek hareket/rota ve ses onayı bekliyor. |

## İzolasyon ve teslim

| Gereksinim | Kaynak | Sonuç ve durum |
| --- | --- | --- |
| STAGING, Access ve yetki izolasyonu | `functions/api/_middleware.js`, `tests/android-local-startup.test.mjs`, `scripts/verify-android-apk.py` | CORS tam host, kaynak ve yol kapsamlı. Oturumsuz ve yanlış kaynak testleri geçti. Canlı yönetim yanıtları önceki baz çizgiyle aynı. Beta, Production, main ve ayrı SHIELD ağacı değiştirilmedi. |
| SHIELD çakışması, güvenli sunucu değişikliği, APK sırları | `functions/api/_middleware.js`, `scripts/prepare-mobile.cjs` | Dağıtım adayı canlı STAGING kopyasına yalnız CORS dosyasını ve üç eksik kataloğu ekledi. SHIELD kaynakları ve Supabase şeması kapsam dışı. Yeniden dağıtımdan önce canlı STAGING kimliği ve hedef DB tekrar doğrulanmalı. Servis kodu APK paketinden hariç. Nihai APK güvenlik incelemesi bekliyor. |
| Kaynak, test, kontrol listesi ve özel yedek | Yerel Git dalı, özel çalışma alanındaki Git bundle | Kaynak yedeği uygulama dağıtım deposundan ayrı tutulur. GitHub entegrasyonu ayrı özel kaynak yedeği deposu oluşturmayı createRepository yetkisi olmadığı için reddetti. Mevcut izinli APK deposuna kaynak koyulmadı. Ayrı mevcut özel FCM kaynak deposunda yalnız Git bundle içeren yedek dalı hazırlanır. Dal ve SHA-256 doğrulanır. |
| Görsel, otomatik ve canlı test / tek APK, indirme, SHA | `.github/workflows/android-master-checks.yml`, bu dosya | 107 Node, 8 Python ve statik kontroller geçti. Canlı genişletilmiş CORS ve kataloglar doğrulandı. Gerçek hesap/cihaz doğrulamaları ve hesap silme açık. Bütünleşik debug APK yalnızca doğrulanan kaynak commit’inden üretilir. Paket dağıtım bağlantısı ve SHA-256 teslim raporuna kaydedilir. |


## Hesap silme güvenlik sözleşmesi

- Hazırlanan SQL yalnız talep kabul eder. Oturum sahibini imzalı Supabase kimliğinden türetir, canlı oturumu ve son beş dakika içindeki OTP doğrulamasını zorunlu tutar. Kurucu/personel, engelli hesap ve rol atayan ya da engel kaydı oluşturan hesaplar otomatik talep kanalından geçmez. Tekrarlanan başvurular aynı kaydı kullanır.
- İşleme alınacak bir talepte oturum ve güncel hesap sınıfı yeniden denetlenmeli. Auth kullanıcıları, kimlikler ve oturumlar, kişiye ait PostgreSQL satırları, D1 raporları ve KV destek kayıtları için sahiplik ve idempotent temizlik planı gözden geçirilmeli. Denetim zinciri korunmalı. Canlı şemadaki `NO ACTION`, `CASCADE` ve `SET NULL` bağımlılıkları atlanmamalı.
- Hazır olmayan silme yürütücüsü yerine APK onay mesajı yalnız talebin kaydedildiğini söyler. Kabulü devre dışı bırakmak gerekirse iki RPC'nin authenticated EXECUTE iznini kaldır ve talep kayıtlarını koru. Yetki verilmeden migration veya canlı hesap silme yapılmaz.
- İzole PostgreSQL test sırası `tests/account-deletion-security.sql`, `supabase/account-deletion/20261125170000_account_deletion_requests.sql`, `tests/account-deletion-assertions.sql`. Sıra yalnız boş, atılabilir PostgreSQL içindir.

## Fiziksel cihaz kabul listesi

- [ ] Temiz kurulum, çevrimdışı ilk açılış, ikinci açılış ve yeniden bağlantı. Access ekranı, siyah/beyaz ekran ve sonsuz yükleme görülmemeli.
- [ ] Orijinal simge ve açılış logosu, İstanbul silüeti, siyah-altın görünüm, menü/Hesabım/bildirim düğmeleri. Telefon ile dik/yatay tablette durum çubuğu ve ekran kenarları.
- [ ] GPS kapalı, izin reddi, yaklaşık ve hassas konum, zaman aşımı ve yeniden deneme. İlk/ikinci açılışta Konumum ve harita takibi.
- [ ] STAGING test hesabıyla e-posta OTP, Google ve Apple PKCE dönüşü, uygulama yeniden açılınca oturum, çıkış, profil/e-posta güncelleme ve engelli hesap.
- [ ] Ayrı yetkiyle hesap silme talebi özelliği açıldıktan sonra taze OTP ve yanlış/sona ermiş kod, iptal, kurucu/engelli hesap reddi. Gerçek silmenin kabul testi için ayrı gözden geçirilmiş veri ve denetim senaryosu.
- [ ] İstanbul, Ankara, İzmir ve operatör/EV filtreleri, fiyat ve doluluk, pin ve detay, favoriler, arama ve en yakın otopark. Veri hatası ile boş sonuç ayrımı.
- [ ] Park yerimi kaydet, Yer Var/Yok, kendi bildiriminin silinmesi, destek ve bildirimler.
- [ ] B tasarımıyla iki navigasyon başlangıcı, ok ve kamera takibi, rota dışı yeniden hesaplama, Türkçe ses, bitirme, uydu ve 3D bina olmaması.

## Kaynak kurtarma ve özel yedek

- [x] `backup/android-master-b2b6563` dalındaki eksiksiz Git bundle doğrulandı. Kaynak tabanı `b2b6563fd773df456c9939a4cc2c1760547fd686`. Android yerel başlangıç, STAGING CORS, konum, PKCE, katalog ve hesap silme talebi düzeltmeleri geçmişte korunuyor.
- [x] Erişilebilir Git çalışma ağaçları, ref’ler, reflog’lar, erişilemeyen yerel Git nesneleri, kaynak bundle ve özel kaynak/APK yedeklerinin GitHub referansları tarandı. `9c8a6cd` bulunamadı. O commit’in tam içeriği ve sonraki bilinmeyen farklar doğrulanamadı.
- [x] `b2b6563` üzerindeki iki Android kullanıcı ekranı Supabase SDK’yı CDN’den alıyordu. Android hazırlığı şimdi sabitlenmiş paketten yerel modül üretiyor. Ana ekran ve hesap sayfası için yerel import ve SDK sorgusu sentetik testte kontrol ediliyor.
- [x] Bölgesel otopark sorgusunda zaten 15 saniyelik iptal vardı. Android STAGING köprüsüne 15 saniyelik genel sınır ve çağıranın iptalini koruyan kontrol eklendi. Otopark zaman aşımı, erişim hatası, eksik veri ve başarılı boş sonuç ayrı işleniyor. Son başarılı kayıtlar, kapsam değişimi ve çevrimdışı durum korunuyor.
- [x] `npm ci` ve `bash scripts/check-android-master.sh` geçti. 110 Node ve 8 Python testi, sözdizimi ve statik kontroller doğrulandı.
- [ ] Gerçek Android WebView, STAGING ağ trafiği ve GPS cihaz doğrulaması açık. Bu kaynak kurtarma çalışmasında emülatör, APK derlemesi ve dağıtım durduruldu.

## Dördüncü aşama

Dördüncü aşama güncellemeleri yukarıdaki A01–A29 satırlarına işlendi. Fiziksel kabul gerektiren görevler açık.

## Nihai kaynak onarımı

Nihai alt kapsam: A04 alternatif rota entegrasyonu, A12 token rotasyonu, A15 host-bound Access, A16 fiyat serileştirme, A17 sınırlı geçmiş tahmini, A18 kullanıcı onaylı alternatif, A24 iOS yerel varlık, A25 silme çekirdeği. Her alanın canlı ve cihaz bağımlılıkları [kalan işler](ROTAPARK_REMAINING_TASKS.md) belgesinde.
