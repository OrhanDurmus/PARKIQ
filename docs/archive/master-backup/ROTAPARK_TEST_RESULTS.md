# ROTAPARK test sonuçları

| Kontrol | Temel commit | Stabilizasyon sonucu | Doğrulama türü |
| --- | --- | --- | --- |
| `bash scripts/check-android-master.sh` Node | 110 geçti | 121 geçti, 0 başarısız | VM ile çalışma zamanı, API fixture, gerçek SQLite ve kaynak sözleşmeleri karışık |
| Aynı komut Python | 8 geçti | 8 geçti, 0 başarısız | İstanbul sınır testleri. Onay CSV doğrulaması ve onay JSON doğrulaması ayrıca geçti. |
| Sözdizimi, smoke ve personel sayfaları | Geçti | Geçti | Statik doğrulama ve kaynak sözleşmeleri |
| `npm run mobile:android:sync` | Geçti | Geçti | Yerel varlık ve native proje hazırlığı. APK derlemesi yok. |
| `npm audit --audit-level=low` | 1 kritik | 0 bilinen bulgu | Kilit dosyası ve npm kayıt defteri duyuruları |
| Chromium / SwiftShader | Çalıştırılmadı | MapLibre 6.19.0, 400×300 sentetik GeoJSON rota çizimi geçti | İzole gerçek tarayıcı. WebView ölçümü ayrı. |
| Chromium yerel başlangıç | Çalıştırılmadı | İlk açılış ve yeniden yüklemede menü çalıştı, uzak gezinti yok. | Android köprü ve izin reddi fixture, ağ istekleri engellendi. |
| Ağaç yapı taraması | 193 yol | 76 JS, 17 Python, 12 JSON/manifest geçerli | Statik denetim |
| PGlite hesap silme SQL | Önceki sonuç kullanılmadı | Mevcut fixture, migration, assertion dosyaları geçti | Atılabilir PostgreSQL bellek veritabanı |
| PGlite eski rol ve engel SQL | Beklenen hata yeniden üretildi | Aktif kurucu/yönetici, engelli yönetici ve fixture rollback geçti | Atılabilir PostgreSQL bellek veritabanı. Canlı grant doğrulanmadı. |
| Yerel Miniflare D1 | — | İzole D1 bağlama işlemi zaman sınırında yanıt vermedi. | D1 runtime sonucu açık. Transaction SQL’i bellek içi SQLite’da geçti. |
| STAGING salt okunur kontroller | — | Auth config ve üç belediye kataloğu HTTP 200 JSON. Üç katalog yerel dosyayla bayt düzeyinde aynı, 234 İSPARK, 82 İZELMAN, 23 ANPARK. TTS ön isteği HTTP 204. | Uzak cevap, OTP veya ses teslimi kapsam dışı. |

İlk sandbox çalıştırması 108/110 davranış vakasına ulaştı. İki testin alt süreçleri `EPERM` aldı. Bağımlılıklar kilitten kuruldu ve aynı test komutu normal alt süreç erişimiyle tekrar çalıştı. Başlangıçta 110/110, sonrasında 121/121 geçti. İlk Chromium `--dump-dom` denemesi zaman aşımına uğradı. Aynı fixture Playwright kontrolünde çizildi. İlk eski rol SQL testinin ikinci çalıştırması boş JWT fixture ayarı nedeniyle hata verdi. Atılabilir test ortamındaki `auth.uid()` fixture’ı boş ayarı null kabul edince test ve rollback geçti.

Sentetik kapsamda EV gövde zaman aşımı ve yedek servis, ses iptali, stale hâller, aynı harita bileşeninin iki navigasyon oturumu, üye erişim hatası ve oturum değişimi, SQLite kısmi yazma geri alması var. Cihazda iki GPS oturumu, sürüş kamera davranışı, fiziksel ses kalitesi, gerçek OAuth ve bildirim teslimatı [cihaz listesinde](ROTAPARK_DEVICE_ACCEPTANCE.md).

## İkinci aşama doğrulaması

- `npm run mobile:android:sync` ve `bash scripts/check-android-master.sh` geçti. 126 Node ve 8 Python testi, sözdizimi, smoke ve katalog doğrulamaları tamamlandı. İlk çalıştırmada iki kaynak eşleşmesi, rota iptali çağrısının konumu nedeniyle başarısız oldu. Durdurma akışında yerleşim düzeltildi ve tekrar geçti.
- Chromium Android kabuk fixture’ında hesap A → hesap B → misafir → hesap A geçişi geçti. Eski park konumu diğer oturumlarda görünmedi; A oturumunda kendi kaydı geri geldi.
- Miniflare 4.20260730.0 Node `getD1Database()`, workerd hazır olduktan sonra da zaman aşımına uğradı. `cf:false` tek başına bağlama yolunu iyileştirmedi. Aynı yerel D1’e `dispatchFetch()` üzerinden worker içinde erişildi. İşletme başvurusu, doluluk, destek ve 31’inci TTS çağrısının reddi geçti. Tekrar için `tests/miniflare-d1-smoke.mjs` yerel Miniflare modül URL’sini alır.
- `tests/staff-write-race.mjs` atılabilir PostgreSQL’de eski yarışı yeniden üretti. Yeni RPC, eşzamanlı rol izni değişikliğini bekledi ve 42501 döndürdü. Kişisel ret ve geçerli personel yazması ayrı doğrulandı. Test yerel embedded-postgres modül URL’sini alır.
- `npm audit --audit-level=low` sıfır bulgu döndürdü. Hesap silme SQL fixture’ı, migration ve assertion atılabilir PGlite ortamında tekrar geçti.
- Kalan 148 dosyanın dosya türüne uygun yapı/sözleşme kontrolü tamamlandı. Android 16 cihaz, gerçek Azure, ortak Mapbox SDK render ve bildirimin uçtan uca teslimi açık.

## Üçüncü aşama doğrulaması

- `npm run mobile:android:sync` ve tam kontrol komutu başarıyla tamamlandı. **132 Node, 8 Python**, sözdizimi, smoke ve katalog kontrolleri geçti. Yeni vakalar kesişim, medya gecikmesi, süreli destek erişimi, paralel itiraz, cursor ve atomik hesap kotasını kapsıyor.
- Geçici resmi Android SDK 36, build-tools 35.0.0, Gradle 8.11.1 ve JDK 21.0.13 ile `:app:compileDebugJavaWithJavac` başarılı. AAR metadata, Android kaynakları, manifest ve Java derlendi. Birleşik manifestte hedef API 36. Wrapper ilk denemesinde Java DNS, sonraki denemede JRE derleyici eksikliği görüldü. Resmi Gradle arşivi ve JDK ile giderildi. Paket üretim görevi çalışmadı.
- `tests/map-render-smoke.mjs` ağsız Chromium’da yerel MapLibre vektör rotasını iki kez çizdi. Ölçümler 562 ve 172 ms. Her kapanıştan sonra harita canvas sayısı sıfır.
- SHIELD salt okunur arşivinde host-bound Access 5 ve yazma 4 testi geçti. Ana dalın iki oturumlu PostgreSQL yetki iptali testi ve yerel workerd D1 smoke tekrar geçti. Hesap silme talebi PGlite fixture tekrar geçti. `npm audit --audit-level=low` sıfır bulgu.
- Mapbox Maven POM HEAD istekleri ağ proxy’sinde CONNECT 403. Mapbox native derleme, render, GPS sürüş ve Azure gerçek ses kabulü açık.

## Dördüncü aşama

- 133 Node, 8 Python, katalog ve statik kontroller geçti. Android sync ve çevrimdışı `:app:compileDebugJavaWithJavac` geçti.
- Ağsız MapLibre vektör testi 435 ms ve 123 ms ölçtü. İki kapanışta da canvas kalmadı. Yerel workerd D1 ve iki oturumlu PostgreSQL personel yazma yarışı geçti.
- SHIELD 17.11 şema fixture, sapma, yarıda kesilme, yetki ve fail-closed rollback geçti. Ayrı 17.11 AAL2 fixture’ında rol ve yetki yarışları geçti. İlk uyumluluk denemesi sürüm önkoşulu nedeniyle 19.0’da durdu.
- Silme talebi ve yeni salt okunur ön kontrol PGlite üzerinde geçti. Cihaz, canlı sözleşmeler ve Mapbox SDK çözümleme açık.

## Nihai kaynak onarımı

Sentetik SQLite tahmin, doluluk önerisi seçimi ve iptali, atomik destek yenileme ve fiyat doğrulaması. SHIELD host/AUD, imza ve uygulama yetkisi regresyonları. Silme çekirdeğinde kısmi hata, iptal edilmiş yetki ve kaldığı yerden temizleme. Chromium’da kayıp yenileme yanıtı, aynı tokenla tekrar ve yerel güncelleme. iOS ön hazırlığı yerel varlıklarla geçti.

Son koşu 143 Node ve 8 Python testi, statik ve katalog kontrolleriyle geçti. Android sync ve çevrimdışı `:app:compileDebugJavaWithJavac` başarılı. Chromium B fixture’ında tahmin ve alternatif görünür, hedef yalnız tıklamayla değişir ve durdurma öneriyi temizler. Paket içi bildirim JavaScript sözdizimi de doğrulandı.

## Özel STAGING cihaz hazırlığı

`bash scripts/check-android-master.sh` geçti. **146 Node ve 8 Python testi**, sözdizimi, smoke, personel sayfa ve katalog kontrolleri tamamlandı. Önceki native ekleme, oturum nesli artırılmadan önce yeni bir çağrı eklediği için iki kaynak sözleşmesi başarısız oluyordu. Önce nesil geçersiz kılınır, ardından native oturum durur. Yeni ses ölçüm kaydı, MapLibre yardımcısının bağımsız test sınırının dışına alındı. Aynı testler geçti. Ağsız Chromium MapLibre rotasını iki kez çizdi ve iki seferde de canvas temizlendi. İzole workerd D1, PGlite hesap silme incelemesi ve Embedded Postgres iki oturumlu yetki iptali testleri geçti.

Bu çalışma ortamından yapılan STAGING `GET /api/parking` ve `GET /api/auth-config` kontrolleri HTTP 403 döndürdü. Gerçek üyelik, OTP ve canlı otopark yükleme doğrulaması cihaz kabulünde açık. STAGING ayarı değiştirilmedi.

Özel STAGING Actions koşusu `45829983306`, kaynak `88ec62d`, Android 15 emülatöründe 7/7 geçti. Yerel Capacitor açılışı, otopark ekranı, Android GPS köprüsü, PKCE yönlendirme adresi ve üyelik formu doğrulandı. Aynı gerçek uygulama ekranında iki ardışık sentetik rota oturumunda native B devraldı ve kapanışta web haritası geri geldi. Canlı Mapbox stil ve PBF HTTP 200, vektör piksel doğrulaması başarılı. CI günlüğü iki `Handoff ready` ve pencere FPS/kare süresi/PSS ile sentetik GPS/yön ölçümlerini içeriyor. Bunlar fiziksel sürüş performansı sayılmaz. Ses başlangıç zamanlaması kaynak ve ses regresyonlarında kapsandı, gerçek STAGING sesi dinlenmedi. Test paketleri runner'da temizlendi. [Emülatör iş günlüğü](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45829983306/job/139943908456)

Normal Android hazırlığı native eklentiyi kaydetmedi. Açık profil anahtarı olmadan hazırlık komutu işlemi reddetti. Yerel Android API 36 Java derlemesi uygun JDK 21 ile paketleme olmadan geçti. İlk yerel denemede sistemdeki yalnız JRE bulunan Java kurulumu Gradle derleyici gereksinimini karşılamadı. Aynı komut tam JDK ile tekrarlandı. Çalışma alanı Android derleme çıktılarında APK veya AAB bulunmadı.

## STAGING canlı bağlantı ve cihaz paketi kapısı

Taban `3c72f58399dbe55874bb7543887ad1425b862eee`. Aynı iş istasyonundan aynı STAGING otopark ve auth-config istekleri Python istemci tanımıyla HTTP 403, `cf-ray` ve `error code: 1010` döndürdü. curl ve Android WebView istemci tanımıyla yapılan karşılaştırma HTTP 200, JSON ve `Access-Control-Allow-Origin: https://localhost` verdi. Android istemci tanımıyla komut satırında yapılan istek gerçek cihaz WebView oturumu sayılmaz. Cloudflare 1010 istemci özelliklerine bağlı edge reddidir. Access giriş yönlendirmesi gözlenmedi. Aynı çalışma ortamında OSRM ve Overpass adresleri ayrıca proxy CONNECT 403 döndürdü; bunlar STAGING uygulama yanıtı değildi.

Ayrı GitHub Actions salt okunur işi `45836584864` içinde otopark, kimlik yapılandırması, yaya ve araç rotaları gerçek JSON ile HTTP 200 verdi. Üyelik koruması anonim istekte beklenen `401 login_required` JSON sonucunu verdi. Beşinde de mobil CORS ve yanıt sözleşmesi doğrulandı. Gerçek üye oturumu sınanmadı. EV ana kaynak HTTP 429, ikincil kaynak DNS `ENOTFOUND` verdi. Sağlayıcı uç noktası ve okuma taşıması denemeleri `45836730525`, `45836842858` ve `45837011151` koşularında 429, 406 veya zaman aşımıyla sonuçlandı. Canlı başarı üretmeyen EV kaynak değişiklikleri geri alındı. Uygulama kaynakları bu kontrolde başlangıç sürümünde kaldı. [Gerçek servis iş günlüğü](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45836584864/job/139966948186)

EV canlı kontrolü geçmediğinden yeni Android WebView doğrulaması ve imzalı cihaz APK’sı hazırlanmadı. Özel APK deposunun erişilebilir ve private olduğu doğrulandı. Mevcut Mapbox workflow’unu değiştirme işlemi otomatik yetki incelemesinde reddedildi. Onun yerine ayrı salt okunur tanı işi kullanıldı. Cloudflare Access ve güvenlik ayarları değiştirilmedi.

## Özel STAGING cihaz adayı

`2d93a64db8d3142da3aed041aa8056ad1e97fd29` tabanı korundu. EV sağlayıcı kesintisi ayrı ve açık sorun olarak kayıtlı. Kesinti mesajı, sahte işaretçi üretilmemesi ve bir sonraki dokunuşta yeniden sorgu davranışı regresyonla doğrulandı. Mevcut `check-android-master.sh` paketi 146 Node ve 8 Python testi ile geçti. Runner geçiş kapısında temel hizmetler canlı olarak geçti. Android WebView ve APK sonucu ayrı işte doğrulanır. [Cihaz adayı koşusu](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45840524194)

`45840524194` koşusunda emülatörde kurulu gerçek Android uygulaması paketlenmiş ana ekrandan açıldı. Üretim WebView ağ köprüsüyle auth-config ve otopark (boş olmayan nokta listesi) HTTP 200, anonim member-access beklenen HTTP 401, STAGING yaya rotası ve OSRM araç rotası HTTP 200 döndürdü. JSON sözleşmeleri doğrulandı ve sentetik yanıt kullanılmadı. EV sağlayıcı uyarısı paket kapısının dışındadır. [WebView iş günlüğü](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45840524194/job/139980635803)

Test edilen aynı APK, yeniden derlenmeden özel `OrhanDurmus/rotapark-fcm-test-apk` deposunda tek APK varlığı olan ön sürüme kaydedildi. Kaynak `0c2d9bf31bcfe2f8a1ef25ffdea629b654d20d14`. APK SHA256 `8d47b9e9e29f16ce28e1c9f55b34126aa9c3c207340d03a7ba45cf9a5c6539f8`. Android Debug imzası v2 ile doğrulandı, sertifika SHA256 `e03c9fb724251aaa736ce5708c0c94186a96a20fc1fa580b714e3bfa56ff122b`. Yayımlanan dosya tekrar indirilerek checksum ve sertifika doğrulandı. ARM64 içerir ve hedef SDK 36. Gerçek OTP ve fiziksel sürüş açık. [Özel APK indirme bağlantısı](https://github.com/OrhanDurmus/rotapark-fcm-test-apk/releases/download/staging-device-0c2d9bf31bcf/rotapark-staging-0c2d9bf31bcf.apk)

## Fiziksel Android otopark zaman aşımı incelemesi

Kullanıcı raporu, APK kaynağı `0c2d9bf31bcfe2f8a1ef25ffdea629b654d20d14`. Aynı tablette GPS ve uydu haritası başarılı, yerel APK otoparkta zaman aşımı veriyor, Chrome STAGING’de otopark gösteriyor. Bu oturuma Android cihaz bağlı değildi.

- APK `https://localhost` üzerindeki paketlenmiş sayfadan çalışır. `src/android-mobile.js`, göreli `/api/` isteklerini WebView Fetch üzerinden STAGING’e geçirir. Bu istekler CORS, `Origin: https://localhost`, `credentials: omit` ve `redirect: error` kullanır. CapacitorHttp yerel taşıması yapılandırmada etkin değildir. Chrome aynı STAGING origin’i üzerinden istek yapar ve siteye ait oturum bilgilerini taşıyabilir. APK’nın uydu isteği ayrı ArcGIS hostuna gider.
- STAGING CORS middleware’i otopark, işletme ve İSPARK GET istekleri için mobil origin’i kabul eder. Aynı başlangıç merkezi ve 10 km sorgusunu çalışma ortamında paralel karşılaştırdım. Chrome benzeri ve mobil Origin başlıklı otopark istekleri HTTP 200 JSON verdi, toplam 503 ve 515 ms. İşletme 218 ve 235 ms. İSPARK yaklaşık 4,74 ve 4,72 saniye. Üç mobil yanıtta da `Access-Control-Allow-Origin: https://localhost` vardı. Mobil TLS süreleri yaklaşık 65–72 ms. Bunlar curl ölçümü ve proxy üzerinden gerçekleşti. Fiziksel tabletin DNS, TLS, CORS ve Cloudflare yanıtı için kanıt sayılmaz.
- Daha önce Python istemcisiyle ölçülen Cloudflare 1010 bu tablet isteğinde gözlenmiş bir sonuç değildir. Cloudflare reddi, CORS hatası ve bağlantı hatasını ayırmak için fiziksel WebView isteğinin Status/Network kaydı gerekir. Aynı Wi-Fi ve tablette Chrome başarısı ortak bağlantıya kanıttır. WebView origin, sürüm, istemci profili, ayrı bağlantı durumu veya istek kapsamını doğrulamaz.
- Kullanıcıya görünen otopark zaman aşımı iki farklı 15 saniye sınırından gelebilir. `loadParking` istek kapsamı değişince önceki isteği iptal eder ve süresi dolunca otopark/işletme/katalog ortak denetleyicisini iptal eder. Android fetch köprüsü ayrıca 15 saniyelik sinyal ekler. Bu fetch yanıt başlıklarında döner; ana yükleme bütçesi JSON gövdesini de kapsar. İSPARK isteği ayrı başlar ve ana `Promise.allSettled` bekleyişine dahil değildir. UI mesajı hangi kaynağın başlık ya da gövde beklerken iptal edildiğini tek başına söylemez.
- Önceki `45840524194` emülatör testi uygulamanın açılışını bekledi ve bağımsız, sabit İstanbul koordinatlı `/api/parking` isteğinde JSON kontrol etti. `radius=5` sunucuda desteklenmediği için 10 km’ye normalleşir. Test normal `loadParking` tamamlanmasını veya kartların görünmesini şart koşmadı. Fiziksel cihazın GPS merkezi, hareket sonrası kapsam değişimi, eşzamanlı işletme/İSPARK yükü, Android WebView sürümü ve tablet ağ yolunu yeniden üretmedi. 39 odaklı yerel regresyon geçti.

### Bir sonraki cihaz yakalaması

Mevcut APK, yeni paket gerektirmeden USB hata ayıklamayla Chrome `chrome://inspect/#devices` üzerinden incelenebilir. Network panelinde Preserve log açıkken APK’da hata veren aynı otopark işlemini yeniden yap. `parking`, `business-parking` ve `ispark-occupancy` için durum/net hata kodunu, Timing tabındaki DNS/TLS/TTFB/gövde sürelerini, `Origin`, `Access-Control-Allow-Origin` ve varsa `cf-ray` değerini kaydet. Aynı merkez ve yarıçapla Chrome’u karşılaştır. Koordinat, cookie veya kimlik başlığı paylaşma. İsteğe bağlı `docs/parking-webview-capture.js` konsola yapıştırıldığında mevcut istekleri gözlemler. `rotaparkParkingCapture.read()` URL sorgusu ve gövde içeriği olmadan başlık, JSON ve iptal zamanlarını verir.

Fiziksel kök neden doğrulanmadığı için uygulama koduna, zaman aşımı değerlerine, Cloudflare ayarlarına veya APK paketine değişiklik yapılmadı.

### Samsung tablet DNS, otomatik yükleme ve navigasyon incelemesi

Fiziksel kayıtta varsayılan DNS, STAGING için `213.14.227.50`; Google ve Cloudflare DNS `172.66.44.246/172.66.47.10` döndürdü. Bu, fiziksel cihazda çözümleyiciye göre farklı ağ hedefleri oluştuğunun kanıtı. İlk adresin hangi ağ bileşeninden geldiği ve uygulamanın başarısız isteklerinde hangi hedefe bağlandığı bilinmiyor. `dns.google` ile ancak manuel yenilemeden sonra veri gelmesi, DNS değişikliğinin uygulamanın otomatik akışını tek başına düzeltmediğini gösteriyor. Mapbox telemetri hostundaki `ERR_NAME_NOT_RESOLVED`, o hosta ait ayrı kanıt. STAGING API, araç rota hostu veya native stil kaynakları için aynı hatayı kanıtlamaz.

Bu oturumun ADB daemon’ı ağ izniyle çalıştı ve `adb devices -l` boş liste döndürdü. Kullanıcının kendi bilgisayarında cihaz yetkisini ve WebView soketini görmesi, uzak çalışma ortamına cihaz erişimi sağlamaz. Harici DevTools WebSocket Origin reddi teşhis oturumunun kısıtıdır. WebView’ün servis bağlantısına ilişkin bir sonuç değildir. Origin denetimini gevşetmeden resmi USB `chrome://inspect/#devices` oturumu veya cihazda mevcut ADB logcat kaydı kullanılabilir.

**Otopark yüklemesi.** Açılış önce varsayılan harita merkeziyle `loadParking()` çağırır. GPS geldikten sonra `setView` yeni merkezde `moveend` üretirse 900 ms gecikmeli çağrı değerlendirilir. Kapsam eşleşmesinde bekleyen istek paylaşılır. Kapsam değişince önceki istek iptal edilir. OSM ve işletme kaynakları aynı istek nesli ve 15 saniyelik bütçe içindedir. İSPARK ayrı başlar. Son yayınlanan merkeze 350 m eşiği, bekleyen isteği ve manuel zorlamayı değerlendirmede önemlidir. Manuel `force` önceki başarılı sonuç önbelleğini geçer. Aynı bölgede iptal edilmemiş aktif isteği yeniden kullanır. Başarısız ağ denemesinden sonra ardışık manuel denemelerin daha sonra başarılı olması hangi ilk isteğin iptal olduğunu göstermiyor.

Kaynakta doğrulanan kayıp yenileme koşulu. `online` olayından 1200 ms sonra `parkingAbort` varsa callback çıkar ve yeni deneme kuyruğa konmaz. Devam eden isteğin daha sonra bitmesi bu yenilemeyi geri getirmez. Bağımsız VM tekrarında bekleyen istekle sıfır, boşta bir yükleme gözlendi. Tablet üzerinde aynı sıranın oluştuğu ölçülmedi.

**Navigasyon.** Kart ve işaretçi `navigateToParking` aracılığıyla hedefi doğrular, eski rota isteklerini iptal eder ve `routeCalculate.click()` çağırır. Başlangıç GPS’inin başarılı olması, sonradan istenen önbelleksiz yüksek doğruluklu konumun döndüğünü doğrulamaz. Araç rotası doğrudan OSRM, yaya rotası STAGING `/api/walking-route` kullanır. Native Mapbox çağrısı rota ve GPS izleme başladıktan sonra devreye girer, yalnız tam ekran ve uygun araç rotasında çağrılır. Köprü reddinde native katman kaldırılır ve web haritası kalır. Telemetri DNS mesajı bu önceki aşamalardan hangisinin durduğunu göstermiyor.

Kaynakta doğrulanan geri bildirim kusuru. Kart handler’ı `routeCalculate.click()` sonrasında paneli koşulsuz kapatır. Rota handler’ının erken GPS kontrolü veya senkron sıfırlama hatası panelde uyarı yazıp dönerse uyarı gizlenir. VM tekrarında erken uyarı metni set edildi ve panel kapalı kaldı. Fiziksel cihazda olayın alınmadığı, erken uyarının gizlendiği, GPS beklediği veya rota isteğinin reddedildiği ayrıştırılmadı. Önceki emülatör canlı servis testi karttan navigasyon başlatmadı. Ayrı B emülatör testi native haritaya sentetik rota verdi.

İki davranış `node docs/tablet-parking-navigation-repro.mjs` ile tekrarlandı. Android yerel başlangıç, navigasyon ve Mapbox odaklı 23 test geçti. Tablet kaydı için açılış/manuel denemede üç otopark isteğinin başlık, gövde ve iptal zamanı ile devtools net hata kodu birlikte alınmalı. Navigasyonda kart tıklamasını, `routeStatus`, GPS sonucu, OSRM veya yaya isteğinin başlamasını ve varsa `RotaparkNativeDrive` logunu zaman sırasıyla karşılaştır. Koordinat ve kimlik bilgilerini dışarı aktarma. Kök neden fiziksel cihazda doğrulanmadan APK hazırlanmadı ve uygulama kodu veya güvenlik ayarları değiştirilmedi.

### Samsung kaynak düzeltmeleri

Otopark bağlantı dönüşü, bekleyen isteğe yenileme işareti bırakır. GPS veya harita hareketi isteği değiştirirse işaret yeni kapsama aktarılır. İstek kapanınca yalnız güncel kapsam yeniden değerlendirilir. Aktif navigasyonda mevcut navigasyon sonrası yenileme uygulanır. Zaman aşımı ve ağ politikası aynı kalır. Davranış testi çevrimdışı açılışı, GPS konumu sonrası gerçek `moveend` handler’ını, eski isteğin iptalini, bağlantı dönüşü sırasında bekleyen isteği ve manuel yenilemeyi kapsar.

Otopark kartı rota panelini erken kapatmaz. GPS ve rota hazırlığı görünür kalır. Panel, rota alınıp GPS takibi başlatılınca kapanır. Kaynak davranış testinde gerçek kart ve rota işleyicileri kontrollü GPS, rota yanıtı ve native köprüyle çalıştırıldı. Birinci oturumun kapanması, ikinci oturumun farklı kimlikle açılması ve rota hatasının panelde görünmesi doğrulandı. Bu fixture gerçek GPS, canlı rota/Mapbox veya Samsung kabulü sayılmaz.

Android yönetim düğmesi yalnız sabit `https://rotapark-staging.pages.dev/staff/` adresini native ACTION_VIEW ile açar. WebView oturumu, token ve kimlik bilgileri aktarılmaz. Tarayıcıdaki mevcut hesap oturumu veya ayrı giriş gerekir. Android moderatör menüsü, hosted yönetim ekranının kullandığı mevcut yetki RPC’sine başvurur. Kurucu ve admin rol kontrolü, moderatör izni, normal kullanıcı gizlemesi, CORS ve Access kapıları korunur. Paket hazırlanırken `www/staff` ve `www/admin` oluşmadı. Kurucu, admin, izinli/izinsiz moderatör ve normal kullanıcı menü davranışı test edildi. STAGING staff kabuğu HTTP 200 döndürdü. Gerçek tarayıcı oturumu, Access ve rol kabulü açık.

`check-android-master.sh` ile 150 Node ve 8 Python geçti. Android API 36 Java derlemesi geçti ve APK/AAB çıkmadı. Fiziksel cihaz bağlı olmadığı için karttan canlı GPS, rota ve native Mapbox zinciri ile gerçek yönetim oturumu kapatılmadı. Yeni APK, deploy veya migration yapılmadı.

### Samsung düzeltmeleri için canlı WebView kabulü ve APK

`45905593089` ilk koşusunda test konumu haritaya uygulanmadı. `45906931723` koşusunda uygulamanın konum düğmesiyle GPS merkezi ve otomatik kartlar doğrulandı. Kart tıklaması rota isteğine ulaşmadı. Üretim kodunda dış kapsamdaki kart işleyicisinin, yalnız `setupRouting` içinde tanımlı `cancelRouteRequests` çağrısına erişemediği bulundu. Ortak iptal durumu iki işleyicinin de gördüğü kapsama taşındı. Kaynak regresyonu artık gerçek iptal uygulamasını kullanıyor.

`45907958471` kaynağı `52434aafbf501d93e33504a2e73f5b1d3bb25020`. Android 15 emülatörde 3/3 test geçti. Konum kaynağına emülatör koordinatı verildikten sonra uygulamanın mevcut konum düğmesi kullanıldı. Otopark yenilemesine basılmadan GPS merkezine göre canlı STAGING isteği ve görünür yakın otopark kartları doğrulandı. İki ardışık kart tıklamasında gerçek OSRM rota isteği, native Mapbox devralması ve sonlandırınca web yedeği doğrulandı. Yönetim köprüsü harici `ACTION_VIEW` intent'ini tam `https://rotapark-staging.pages.dev/staff/` adresiyle gönderdi. Gerçek kurucu tarayıcı oturumu ve fiziksel Samsung kabulü açık. 150 Node ve 8 Python regresyonu geçti. [Canlı WebView günlüğü](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45907958471/job/140209161875)

Testten geçen aynı APK yeniden derlenmeden özel APK deposuna tek ön sürüm varlığı olarak yüklendi. APK SHA256 `2e9f3ba5d045d3e3f476db1eb2aa2637abaaf382653c7ad1bc42b8a63b25b6fc`. Android Debug v2 sertifika SHA256 `5692791014b303166b0a2ba609bd1436017cb441c93f97d4fed16d8487b2f2ca`. Yayımlanan dosya indirilerek imza ve özet tekrar doğrulandı. Eski test paketi farklı sertifikayla imzalı olduğundan Android bunun üzerine doğrudan güncelleme yapmaz. [Özel APK](https://github.com/OrhanDurmus/rotapark-fcm-test-apk/releases/download/staging-device-52434aafbf50/rotapark-staging-52434aafbf50.apk)

### SM-X130 fiziksel kabul sonrası ağ, GPS ve ses

`52434aafbf501d93e33504a2e73f5b1d3bb25020` APK fiziksel kabulü başarısız. Samsung’da üyelik bağlantı hatası, geç ilk konum, otomatik otopark yükleme başarısızlığı, navigasyonda doğruluk bekleme ve sessiz ses düğmesi bildirildi. Bu çalışma ortamında ADB bağlı cihaz listesi boştu. `45907958471` canlı servis emülatörü sabit, zamanında verilen GPS koordinatıyla çalıştı ve navigasyon sırasında ses kapatıldı. Samsung DNS/konum sağlayıcısını, gerçek üyelik oturumunu veya ses motorunu doğrulamadı.

- **Ağ.** Android JS köprüsü yerel `https://localhost` isteğini STAGING’e yönlendiriyor. Üyelik, otopark ve Azure TTS aynı WebView Fetch katmanını kullanıyor. Çerez gönderilmez, redirect reddedilir. `Authorization` başlıklı üye erişimi CORS preflight gerektirir, otopark GET aynı koşulu gerektirmez. Üye giriş akışı ayrıca ayrı Supabase hostuna çıkabilir. Bu yüzden ortak ekrandaki hata ile her hedefin ağ sonucu eşitlenemez. `CapacitorHttp` etkin değildir. Otopark ve Android köprüsünün 15 saniye sınırları korunur, önceki kapsamın istekleri iptal edilir. Mapbox telemetri DNS hatası diğer hostların kanıtı değildir.
- **Taşıma karşılaştırması.** Aynı STAGING auth-config ve otopark URL’lerinde izole JVM `HttpsURLConnection` TLS doğrulamasıyla HTTP 200 JSON aldı. Origin eklenmediğinde mobil CORS başlığı yoktu. JVM denemesinde açıkça mobil Origin verildiğinde sunucu başlığı kabul etti. Bu çalışma ortamındaki izole Chromium aynı proxy yolunda `ERR_CERT_AUTHORITY_INVALID` verdi. TLS denetimi kapatılmadı. Fark yerel istemci güven deposunu gösterir. Android native taşıma ve Samsung ağ sebebi bu masaüstü deneyinden çıkarılamaz. Native taşıma prod uygulamaya bağlanmadı.
- **GPS.** Manifest coarse ve fine izinlerini içerir. Capacitor WebChromeClient yaklaşık konumla da WebView çağrısına izin verebilir. Uygulama ilk konum ve sürekli takip için WebView geolocation kullanır. Takip eski ölçümleri ve 65 m üzerinde doğruluğu eler. Kapsam dışı `staleGps()` çağrısı başlangıç düğmesinin başarılı GPS callback’ini bozuyordu. Yerel istek nesli kontrolü ve geçerli ölçümle haritayı odaklama eklendi. Eski callback yeni sonucu ezemez. Doğruluk eşikleri, takip süreleri ve izin politikası korunur. Native konum sağlayıcısı cihaz kanıtı olmadan devreye alınmadı.
- **Ses.** Azure medya WebView üzerinden çalınır. Başarısızsa `speechSynthesis` Türkçe ses ister. Uygulamada Android `TextToSpeech` köprüsü veya uygulamaya ait native ses odağı yöneticisi yoktur. Medyanın gerçek ses çıkışı ve cihazda Türkçe ses varlığı henüz ölçülmedi. Sentez hiç başlamayıp herhangi bir callback vermediğinde komut kilidinin kalmasına neden olan kusur düzeltildi. Var olan 2,5 saniyelik medya başlangıç bütçesi cihaz fallback başlangıcına da uygulandı. Eski kayıtlar iptal edilir, kilit açılır ve aynı komut yeniden denenebilir. Hoparlör, medya aktivasyonu ve ses odağı kök nedeni açık.

Windows teşhisi `docs/Collect-RotaparkAndroid.ps1` dosyasında. Yetkili tek ADB cihazında mevcut APK ile üç senaryoyu toplar. Çıktıda yalnız izinler, sürüm, ağ/DNS sınıfları, ses ve doğruluk metrikleri bulunur. Ham log, cihaz seri numarası, parola, token, koordinat ve oturum içeriği yazılmaz. Güvenlik kontrolü veya cihaz ayarı değiştirilmez. PowerShell 7 sınıflandırıcı testi ve sahte ADB ile veri minimizasyonu testi çalıştırıldı. Fiziksel Samsung’da script henüz çalıştırılmadı. `check-android-master.sh` 152 Node ve 8 Python ile geçti. APK üretilmedi ve STAGING yapılandırması değiştirilmedi.

Sürekli GPS izleme kodunda ek kaynak kusuru doğrulandı. Önceki kod doğruluğu yuvarladı ve sıfır/negatif ölçümü güvenilir son konum zaman damgasına yazabildi. Sonraki kontrol aynı ölçümü geçersiz sayıyordu. Yeni kod, mevcut 65 m üst sınırını gerçek pozitif ve sonlu doğruluk değeriyle tek kez değerlendirir ve yalnız kabul edilen ölçümü kaydeder. Yuvarlama ekrandaki metre etiketine uygulanır. Sıfır, negatif, NaN, sonsuz, 65,1 m, 65 m ve 0,2 m regresyonları geçti. Bu kaynak düzeltmesi Samsung’daki düşük doğruluğun kök nedenini kanıtlamaz. ADB cihaz listesi hâlâ boş. Toplam 153 Node ve 8 Python testi geçti. Yeni APK üretilmedi.

### Samsung SM-X130 ağ A/B karşılaştırması ve ses

Kullanıcı aynı SM-X130 ve aynı `52434aaf` APK ile yalnız bağlantıyı Wi-Fi'dan telefonun mobil erişim noktasına çevirdi. Açılış, GPS konumu, otomatik otopark yükleme ve navigasyon mobil erişimde stabil ve hızlı çalıştı. Navigasyon sesi iki bağlantıda da çalışmadı. Bu gözlem, düzelen dört akışın ağ yoluna duyarlı olduğunu gösterir. DNS, yönlendirme, TLS veya filtreleme bileşenlerinden hangisinin Wi-Fi sorununu oluşturduğu ölçülmedi. Üyelik, bu A/B bildiriminde ayrı bir sonuç olarak verilmedi. Kullanıcı DNS değişikliğini gerektiren bir değişiklik yapılmadı.

Ses zincirinde STAGING `OPTIONS /api/tts` isteği mobil Origin ile 204 döndürdü ve POST ile content-type başlığını kabul etti. Bir Azure sentez POST'u yapılmadı. Canlı ses, motor ve ses odağı sonucu bilinmiyor. Kaynakta önceki `unlock()` çağrısı yalnız ses elemanını oluşturuyor, kullanıcı hareketi içinde ses bağlamı başlatmıyordu. Azure yanıtı asenkron geldikten sonra HTML medya oynatma aktivasyon gerektirirse tarayıcı TTS fallback'ine düşüyordu. Açık kullanıcı etkileşimindeki mevcut `unlock()` artık Web Audio bağlamını devam ettirir. Yalnız `NotAllowedError` dalında ve bağlam çalışıyorsa aynı Azure verisi Web Audio ile denenir. Başarısızlıkta mevcut Türkçe cihaz sentezi sırası korunur. Rota kapanınca ses kaynağı durur. Android yerel TTS motoru eklenmedi, WebView güvenlik veya autoplay ayarı değiştirilmedi. Samsung'da `NotAllowedError` gözlenmediği için sessizliğin kesin nedeni sayılmaz.

Regresyon, HTML medya aktivasyon reddi halinde aynı Azure yanıtından Web Audio başlatılmasını, tek ağ isteğini ve durdurmayı doğruladı. Toplam 154 Node ve 8 Python testi geçti. Bağlı fiziksel cihaz yok. Akustik sonuç ölçülmedi ve APK üretilmedi.

### SM-X130 güncel kabulü ve gerçek ses incelemesi

Kullanıcının aynı `52434aaf` APK ile mobil paylaşımda doğruladığı akışlar. Hızlı açılış, hızlı GPS, otomatik otopark, üyelik, yönetim yönlendirmesi ve navigasyon başlangıcı. Native Mapbox haritası, altın ok ve rota görüldü. GPS ±14 m, dönüş talimatı, kalan mesafe ve süre gösterildi. YouTube medya sesi duyuluyor. ROTAPARK ilk talimatı ve ses düğmesi sessiz. Gerçek sürüş, kamera, ok yönü ve rota sapması denenmedi. Wi-Fi yolu açık sorun ve ağ ayarları değiştirilmedi.

Canlı STAGING POST `/api/tts`, mobil Origin ve kısa Türkçe komutla HTTP 503 JSON döndürdü. Yanıt Azure anahtar ve bölge bağlarının eksik olduğunu belirtti. Ses baytı dönmedi. Önceki OPTIONS 204 yalnız CORS sözleşmesiydi. STAGING yapılandırmasına erişim ayarı, token veya dağıtım değişikliği yapılmadı.

Native Mapbox devralması ses katmanını başlatmaz veya durdurmaz. Uygulamanın Capacitor ekranı içindeki TextureView değiştiriliyor. Önceki WebView yedeği Android sistem motoruna doğrudan bağlanmıyordu. Kaynakta cihaz fallback'i Android TextToSpeech, çevrimdışı Türkçe ses seçimi ve navigasyon ses niteliğiyle medya odağı kullanacak şekilde eklendi. Yeni konuşma önceki sesi iptal eder. Rota kapandığında, Android arka plana gittiğinde ve ses odağı kaybında durur. Başlamayan native ses mevcut WebView sentezine geri dönebilir. Başlamış ve kesilmiş native ses tekrar okutulmaz. İlk rota komutu veya güvenli devam talimatı başlangıçta okunur, ses düğmesi açıldığında geçerli komut yeniden okunur. Rota ve oturum değişiminde eski komut iptal edilir.

Yerel eSpeak NG Türkçe motorundan üretilen 2,40 saniyelik komut FFmpeg ile doğrulandı. Ortalama -20 dBFS, tepe -3,3 dBFS. Bu yerel örnekle gerçek masaüstü Chromium'da HTML Audio iki oturumda 0,188 ve 0,323 PCM tepe genliği verdi. HTML medya aktivasyon reddi kontrollü oluşturulduğunda Web Audio iki oturumda 0,323 PCM tepe genliği verdi. Durdurma sonrası PCM sustu. İlk masaüstü koşusunun ikinci oturum gözlemcisi aynı medya elemanına yeniden bağlanmaya çalıştığı için test aracı başarısız oldu. Gözlemci bir kez bağlanınca dört kontrol geçti. Bu ölçüm canlı Azure MP3, Android hoparlörü veya Samsung native TTS kabulü değildir.

155 Node ve 8 Python testi geçti. Android API 36 Java derlemesi geçti. TTS köprü testi iki oturum, iptal ve gecikmiş eski yanıtı kapsıyor. ADB bağlı cihaz yoktu ve yeni APK üretilmedi. Ses açık Android navigasyonunda gerçek akustik kabul henüz yapılamadı.

### STAGING özel alan adı ön incelemesi

Cloudflare API üzerinden mevcut etkin `rotapark.com.tr` zone'u ve `rotapark-staging` Pages projesi okundu. Proje alan adı listesi HTTP 200 ve boş. `staging.rotapark.com.tr` bu projeye bağlı değil. Platformdaki Pages düzenleme bağı da listeyi okudu. Zone DNS kayıtları, TLS modu/sertifika paketleri ve zone rulesets okuması HTTP 403 verdi. Çalışma ortamının HTTPS proxy'si yeni host için CONNECT 403 döndürdü ve yerel çözümleyici IPv4 sonucu vermedi. Bunlar genel DNS durumu veya fiziksel Wi-Fi sonucunu doğrulamaz.

Hesap Access listesi mevcut `*.rotapark-staging.pages.dev` önizleme kaydını ve `rotapark-staging.pages.dev/admin`, `/admin/*` yönetim kapsamını gösterdi. Yeni alt alan adı için eşleşen kayıt görünmedi. Access koruması yeni hosta kendiliğinden taşınmaz. Uygulama yönetim API middleware'i ayrıca hosta bağlı Access audience kontrolü uygular. Yeni adres bağlanırsa aynı koruma kapsamı ve hosta özgü audience doğrulanmalı. Yönetim yolları için güvenlik kapısının yeni adrese de uygulandığı ölçülmeden alt alan adı açılmadı. Üst alan adı, Production, Beta, SHIELD, mevcut Pages dalları ve veri bağlantıları değişmedi.

Mevcut STAGING karşılaştırması. `/diagnostics.html`, göreli `/diagnostics` yoluna 308 ile normalleşti ve aynı hostta 200 döndürdü. Otopark, işletme otoparkı, auth-config ve yaya rotası 200. Anonim member-access beklenen 401. Azure TTS canlı POST 503, Azure bağları eksik. Araç rotası ayrı OSRM hostuna gidiyor. Bu ortamda OSRM proxy CONNECT 403 oldu. Son canlı WebView kanıtı `45907958471` koşusunda başarılı. Yeni hostta DNS, TLS, servis, `Location` zinciri, aynı site auth ve fiziksel Wi-Fi doğrulaması henüz yok. [Önceki canlı araç rota kanıtı](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45907958471/job/140209161875)

Alan adı hazırlığı için gerekli mevcut erişim. Zone-scope DNS Read ve yalnız staging kaydı için DNS Edit, SSL/Certificates ve Rulesets Read, hesap Access uygulama/ilke okuma ve eşdeğer korumayı yeni hosta uygulamaya yetkili düzenleme. Mevcut Pages proje bağı ayrı korunur. DNS kaydı, sertifika durumu ve Access kapsamı görülmeden yazma yapılmadı. Cloudflare dokümanı aynı zone alt alanında önce Pages custom domain kaydı, ardından doğrulanan CNAME ve sertifika akışını tarif eder. [Cloudflare Pages özel alan adları](https://developers.cloudflare.com/pages/configuration/custom-domains/)

Kaynak gereksinimleri. STAGING mobil CORS middleware'i hostu birebir `rotapark-staging.pages.dev` olarak tanıyor. Yeni host için yalnız aynı rotalar, yöntemler ve `https://localhost` origin'i yetkilendirilmeli. Android hazırlığındaki API kökü ve Java yönetim adresi ayrı sabitlerdir. Tarayıcı oturumu/PKCE origin'e bağlıdır. Supabase web dönüşü için yeni HTTPS callback'in kesin allowlist eşleşmesi kontrol edilmeli. Android `tr.com.rotapark.app://auth/callback` ayrı kalır. Diagnostics servis listesi aynı host üzerinden çalıştırılmalı. Host geçişi Pages binding veya veritabanı migration gerektirmez. Proje metadatasında preview ve proje varsayılan ortamlarının D1 binding listeleri farklı görünüyor. Özel hostun aynı güncel deployment ve backend'i kullandığı canlı endpointlerle doğrulanmalı. [Supabase yönlendirme URL'leri](https://supabase.com/docs/guides/auth/redirect-urls)

Hukuki kapsam. EngelliWeb, `pages.dev` için TFF'nin 25 Kasım 2025 tarihli 067-01 kararını raporluyor. AYM E.2024/75, K.2025/134 kararı ilgili yetki hükmünün iptalinin yayımından dokuz ay sonra yürürlüğe girmesini düzenledi. İptal kararı tek başına belirli alan adının bugün BTK/ESB listesinde olup olmadığını veya ayrı bir ROTAPARK alt alanının hukuki kapsamını belirlemez. Yürürlükteki kararın hedef alan adı/URL/IP kapsamı ve yeni adresin durumu yetkili kayıttan eşleştirilmeden bağlama işleminin hukuki uygunluğu doğrulanmış sayılmaz. Wi-Fi/mobil karşılaştırması ulusal kapsam kanıtı değildir. [EngelliWeb kaydı](https://ifade.org.tr/engelliweb/cloudflare-pages-erisime-engellendi-2/) [AYM kararı](https://normkararlarbilgibankasi.anayasa.gov.tr/Dosyalar/Kararlar/KararPDF/2025-134-nrm.pdf) [BTK sorgusu](https://internet.btk.gov.tr/sitesorgu)

## 27 Kasım 2026 — STAGING Azure kota migration doğrulaması

Kullanıcı migration’ı Cloudflare panelinden uyguladı. Salt okunur Cloudflare API sorguları, yalnız `rotapark-staging` projesinin kendi Production ortamına bağlı `rotapark-staging-db` (`514124c2-d25e-4d22-ad7e-606bda08bc95`) üzerinde kontrol edildi.

- Canlı `azure_tts_quota` DDL’si, `18cfc83` kaynak migration’larıyla yerelde oluşturulan şemayla eşleşti. Yedi sütun, iki yeni `INTEGER NOT NULL DEFAULT 0` sütunu, `month >= 0` ve `month_characters BETWEEN 0 AND 450000` doğrulandı.
- Canlı sorguda `quota_rows=0` ve `invalid_rows=0`.
- Migration öncesi Time Travel işareti, kullanıcının bildirdiği şekliyle `00000009-00000000-00005130-7b1324007a17a7d4a78a86b4b67c5f02`. Geri dönüş çalıştırılmadı.
- Kanonik dağıtım kimliği `c7b50ad5-1e7f-4b14-b149-ae5df7e49822` olarak kaldı. Migration tekrar çalıştırılmadı. Azure sentezi bu kontrolde çalıştırılmadı.

## 27 Kasım 2026 — İzole gerçek Azure sentezi başarılı

Kullanıcının Windows PowerShell ve FFmpeg koşusunda mevcut `parkiq-speech` kaynağı (F0, `northeurope`), `tr-TR-EmelNeural` sesiyle “Düz devam edin.” komutunu üretti.

- HTTP 200, 8.352 bayt MP3, 2,09 saniye, 16.000 Hz, mono, 32 kb/s.
- 33.408 PCM örneği, ortalama −21,3 dB, tepe −4,1 dB. FFmpeg çözümlemesi başarılı.
- **İzole gerçek Azure sentezi başarılı.** Kanıt kullanıcı tarafından sağlandı. Fiziksel hoparlör çıkışı ve Cloudflare Pages üzerinden uçtan uca sentez henüz doğrulanmadı. Ek sentez isteği gönderilmedi.

Salt okunur Cloudflare kontrolünde STAGING `azure_tts_quota` tablosu boştu. Bu tablo doğrudan Azure’a gönderilen Windows isteğini saymaz. Azure kaynağının aylık gerçekleşen kullanımı, mevcut oturumda Azure Monitor erişimi olmadığı için doğrulanamadı. Ölçüm için kaynak üzerindeki `SynthesizedCharacters` metriğinin ay başından itibaren `Sum` toplamı kullanılabilir.

## 27 Kasım 2026 — STAGING dönüş adresleri, işletme yönetimi ve bildirim kuyruğu

Kullanıcı, `rotapark-preview` Supabase projesinde (`dwlphvkcmvuroljxcdnq`) Site URL’nin `https://rotapark-staging.pages.dev/` olarak kaldığını ve şu beş Redirect URL’nin panelde kaydedildiğini doğruladı.

- `https://rotapark-staging.pages.dev/account/`
- `https://rotapark-staging.pages.dev/account/?auth_return=1`
- `https://staging.rotapark.com.tr/account/`
- `https://staging.rotapark.com.tr/account/?auth_return=1`
- `tr.com.rotapark.app://auth/callback`

Dinamik `next` önceki kaynakta Supabase dönüş URL’sine ekleniyordu ve tam eşleşen listeyle uyumlu değildi. Web dönüşü artık sabit. Hedef aynı sekmenin origin’e özel sessionStorage alanında tutulur, dönüşte tekrar doğrulanır ve başarılı üye erişim kontrolünden sonra temizlenir. Farklı origin, ağ yolu ve normalizasyon sonunda çift slash oluşturan hedefler reddedilir. Sekme dışından açılan e-posta bağlantısında kayıt yoksa varsayılan hedef ana sayfadır. Android dönüşü korunur. Geniş wildcard eklenmedi.

Eski işletme yönetiminde ortak `ADMIN_TOKEN` girişi kaldırıldı. İki API Cloudflare Access JWT kapısının arkasında kalır. İşlemden önce Supabase oturumu, üye engeli ve yetkili `founder/admin` rolü doğrulanır. İnceleme, iki rol RPC’sinin STAGING kataloğunda mevcut olduğunu teyit etti. API, RPC’ye geçmeden doğrulanmış kullanıcı arar. Rol kontrolü, kullanıcı tarafından değiştirilebilir metadata kullanmaz. İşletme erişim anahtarının döndürülmesi, başvurunun onaylı ve konumlu olmasını aynı D1 yazma ifadesinde kontrol eder. Gerçek kullanıcıyla OAuth/OTP veya yönetim kabulü çalıştırılmadı.

STAGING Pages Production yapılandırmasında bildirim kuyruğu üretici bağlantısı ve push anahtarı görünmedi. Hesap Queue kataloğu mevcut erişime HTTP 403 döndürdü. Dolayısıyla izole STAGING kuyruğu ve tüketicisinin mevcut olup olmadığı doğrulanamadı. Depodaki `wrangler.nearby-push.toml` gerçek Production D1’i gösterdiğinden STAGING için doğrudan kullanılamaz. Bildirim teslimatı açık. Kuyruk veya üretim kaynağına istek gönderilmedi.

Deploy, canlı migration, APK, alan adı aktivasyonu veya uzak push yapılmadı.

## 28 Kasım 2026 — STAGING bildirim izolasyonu

[STAGING bildirim envanteri ve panel kontrolleri](docs/ROTAPARK_STAGING_PUSH_ISOLATION.md) kaydedildi. Canlı STAGING Pages’te push bağlantısı ve VAPID değişkeni görünmedi. STAGING D1’de abonelik ve teslimat sayıları sıfır. İki Cloudflare yetkisi de Queue kataloğunda 403 aldı. Yerel testte STAGING/Preview hostlarında istekler abonelikleri değiştirmedi ve raporlar push işi üretmedi. Sentetik uçtan uca akışta üretim, fanout, retry, eşzamanlı dedup ve 410 temizliği geçti. Gerçek push, DLQ teslimatı, deploy veya başka uzak yazma yapılmadı.

## 28 Kasım 2026 — Cloudflare panel envanteri ve FCM kuyruk değerlendirmesi

Kullanıcı dört kuyruğun panel durumunu ve FCM test kuyruğunun HTTP Push üreticisi, tüketicisiz durumu, 0 backlog, son 24 saatte 0 işlem, 0 teslim gecikmesi ve 86.400 saniye saklama süresini doğruladı. [Envanter ve kaynak karşılaştırması](docs/ROTAPARK_STAGING_PUSH_ISOLATION.md) kaydedildi. FCM test çifti mevcut haliyle kanonik STAGING’e uygun bulunmadı. Ayrı HTTP/FCM test sözleşmesi, mevcut üretici erişimi ve doğrulanmamış DLQ izolasyonu nedeniyle bağlantı hazırlanmadı. `14a84fa` kilidi korundu.

## 28 Kasım 2026 — Bildirim kapalı STAGING paketi ve kaynak yedeği

STAGING yakın park bildirim kontrolü, sunucu kabiliyet doğrulaması başarısızsa arayüzde görünmez. Topluluk rapor kaydı, push kapısından bağımsızdır. FCM test altyapısı korunur. Ayrı STAGING Queue, DLQ, Worker ve VAPID nihai bildirim yayını için zorunlu görevdir.

[Kanonik STAGING test ve geri dönüş planı](docs/ROTAPARK_STAGING_LIMITED_RELEASE.md) hazırlandı. Özel GitHub deposunun harici push tetikleyicileri HTTP 403 nedeniyle tam doğrulanamadı. Uzak push yapılmadı.

## 28 Kasım 2026 — Özel GitHub yedekleme ön kontrolü

Hedef `OrhanDurmus/ROTAPARK-MASTER-BACKUP`, dal `backup/rotapark-master`. GitHub API depo görünürlüğünü private, boyutunu 0 ve dal listesini boş gösterdi. Hesabın yedi Cloudflare Pages projesi içinde hedef depoya Git bağlantısı bulunmadı. Kullanıcı Actions kapalı ve webhook yok bilgisini panelden teyit etti. Mevcut API yetkisi Actions, webhook, GitHub Pages ve deployment sorgularında HTTP 403 aldı. Harici dağıtım bağlantılarının yokluğu bağımsız olarak tam doğrulanamadı.

Yedeklenecek `06cc7b72020a9395857d0ab40454a6b5cd99e810` commit’inin erişebildiği 1.357 commit, 2.549 tree ve 1.812 blob tarandı. Seçili kimlik bilgisi kalıplarında ve mevcut oturumun gizli değerleriyle birebir karşılaştırmada eşleşme görülmedi. Bu, tüm bilinmeyen sırların yokluğunun kanıtı değildir. Güncel ağaçta yedi kaynak dosyasında kişisel posta adresi kalıbı bulundu. Yönetim kaynaklarında sabit kişisel adresler ve geçmişte commit kimliği e-postaları bulunuyor. Değerler rapora yazılmadı. Tam geçmiş aktarımı bu nesneleri koruyacağı için güvenlik koşulu sağlanmadan push yapılmadı. Hedef depo ve origin değiştirilmedi.

Tam geçmişli yerel bundle ayrı bir temiz klona geri yüklendi. `git fsck --full`, bundle ve SHA256 kontrolleri geçti. Geri yüklenen commit `06cc7b72020a9395857d0ab40454a6b5cd99e810`, tree `54b582c3b1f4f9795a002765adb8fa634dc9e75b`, dosya sayısı 267 ve commit sayısı 1.357. Uzak dal oluşturulmadı.
