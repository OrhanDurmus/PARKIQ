# ROTAPARK Mapbox geçişi

- GitHub’da verilen tam dal adı bulunamadı. PARKIQ’da aynı önekle `feature/staging-mapbox-navigation-20261123` mevcut. Uç commit `1bbcc8c0fd9ed04085cba3d09ac442da022f32d3`. Dalın kaynakları salt okunur incelendi. [Dal](https://github.com/OrhanDurmus/PARKIQ/tree/feature/staging-mapbox-navigation-20261123)
- `45296988902` çalıştırmasında Maps 11.16.0 tek başına görüntü kontrolünü geçti. Maps 11.34.4 tek başına ve Navigation ile görüntü kontrolünde başarısız oldu. `45290460797` de native piksel kontrolünde başarısız. Bu kayıtlar sorunun yalnız Navigation ile sürüm uyuşmazlığına indirgenemeyeceğini gösteriyor. [Sürüm karşılaştırması](https://github.com/OrhanDurmus/PARKIQ/actions/runs/45296988902) · [Önceki iş](https://github.com/OrhanDurmus/PARKIQ/actions/runs/45290460797)
- `45297709662` çalıştırmasında Maps 11.16.0 emülatör görüntüsü geçti. Maps 11.34.4 ile Navigation 3.34.4 ayrı işte derlendi. Derleme işi, canlı navigasyon ya da uyumlu render doğrulaması sağlamıyor. [Başarılı çalıştırma](https://github.com/OrhanDurmus/PARKIQ/actions/runs/45297709662)
- Stabilizasyon dalı Leaflet ve yamalanmış MapLibre kullanıyor. Mapbox prototipinin native launcher ve Gradle kodu bulunmuş durumda. B arayüzü, PKCE intent sözleşmesi, GPS ve rota kontrolü birlikte çalıştırılmadan prototip birleştirilmedi.
- Geçiş için mevcut yetkilendirilmiş Mapbox paket ve runtime erişimini doğrulamak, ortak SDK çiftiyle emülatör ve gerçek cihaz görüntüsünü tekrar almak, ardından iki sürüş, rota sapması ve Türkçe anons kabulünü tamamlamak gerekiyor. Maps ve Navigation kullanımı ayrı MAU kalemlerine girebilir. Navigation seçimine göre sürüş ücreti de oluşabilir. Hesap planı veya ücret etkinleştirilmedi. [Mapbox fiyatlandırması](https://docs.mapbox.com/android/navigation/guides/pricing/)

## İkinci aşama render incelemesi

PARKIQ ucu ve karşılaştırma commit’i `43a3628` salt okunur incelendi. İş kimlikleri `138119782290` (Maps 11.34.4), `138119782846` (Maps 11.16.0) ve `138119781831` (Navigation). Aynı matriste ilk ve üçüncü piksel kontrolü kaldı. Böylece Navigation SDK olmadan da sorun oluştuğu doğrulandı. Son başarılı Navigation işi yalnız derleme yaptığından Navigation başlatma veya ortak çizim kanıtı sağlamıyor. [CI matrisi](https://github.com/OrhanDurmus/PARKIQ/actions/runs/45296988902)

Görüntü artefaktı listelendi ancak blob indirmesinde 403 alındı. EGL, renderer ve ilk kare kanıtı okunamadı. Style callback ile piksel testi kaynakta ayrı. SDK yükleme, tile teslimi ve emülatör GPU yolu arasında kesin kök neden kararı açık. Prototipin launcher değiştirme adımı Capacitor giriş ve PKCE sözleşmesiyle birleştirilmedi.

Sağlayıcının güncel sürüm notlarında Navigation 3.35.2 Maps 11.35.2’ye bağlı. İkisi için NDK 27 varyantı 16 KiB hedefiyle uyumlu bir sonraki aday. Test koşulu stok vektör stili ve çevrimdışı düz renk probu, aynı emulator/grafik ayarı, Maps tek başına ve Navigation başlatılmış ayrı koşular. Bu aday indirilmedi veya çalıştırılmadı. [Navigation sürüm notları](https://docs.mapbox.com/android/navigation/releases/) · [Maps kurulum seçenekleri](https://docs.mapbox.com/android/maps/guides/install/)

Mevcut rotada MapLibre katmanı artık başarılı raster tile ve idle bekliyor. 5 saniye içinde görüntü hazır olmazsa Leaflet rotası kullanılmaya devam ediyor. Bu düzeltmenin kapsamı mevcut renderer yaşam döngüsü.

## Üçüncü aşama

Navigation 3.35.2 sürüm notlarında Maps 11.35.2 bağımlılığı açık. Sağlayıcı her iki Android artefaktına `-ndk27` varyantı yayımlıyor. Maps ve Navigation POM URL’leri bu ortamdan proxy CONNECT 403 verdi. SDK bytecode, transitive çözümleme, EGL ve gerçek renderer denenemedi. Android API 36 Java derlemesi mevcut Capacitor uygulamasında geçti. [Navigation sürümleri](https://docs.mapbox.com/android/navigation/releases/) · [Maps SDK](https://docs.mapbox.com/android/maps/guides/install/)

PARKIQ render kontrolü çevrimdışı düz renk için SurfaceView ve TextureView, çevrimiçi içerik için sokak ve uydu stilleri kullanıyor. Toplu iş sonucu bu dört kontrolü birlikte zorunlu kılıyor. Toplu başarısızlık hangi alt kontrolün kaldığını göstermiyor. Eski emülatör artefaktı alınamadığı için EGL/GLES ile tile veya stile ait kesin ayrım yok. Yeniden doğrulamada ön plan ve donanım ivmesi, offline yüzey rengi, online vektör çizimi, pan sonrası değişim ve Navigation başlangıcı ayrı sonuç olarak tutulmalı. [PARKIQ render kaynağı](https://github.com/OrhanDurmus/PARKIQ/blob/1bbcc8c0fd9ed04085cba3d09ac442da022f32d3/scripts/native/check-mapbox-render.py)

Ağsız vektör rotası iki Chromium oturumunda mevcut MapLibre ile çizildi ve canvas temizlendi. Mapbox geçişi ile B tasarımının native köprüsü açık.

## Dördüncü aşama

Geçici Gradle modül önbelleğinde Mapbox artefaktı ve mevcut ortamda Mapbox yapılandırma değişkeni bulunmadı. Mevcut PARKIQ Actions kaydı `45297709662` yalnız tarihi Maps ve Navigation compile işlerini doğruluyor. Workflow, uzak secret bağlarına ve `assembleDebug` görevine bağlı. APK üretmeme ve korunan ortam koşulları altında yeniden tetiklenmedi. Önceki CONNECT 403’üne aynı isteği tekrarlamadım. SDK çözümleme ve B köprüsü açık. [Mevcut çalışma kaydı](https://github.com/OrhanDurmus/PARKIQ/actions/runs/45297709662)

## Nihai kaynak onarımı

Kayıtlı CONNECT 403 dış erişim engeli açık. Bu aşamada tekrar sorgulanmadı. Mevcut MapLibre sürüş altyapısı korunuyor. ETA ve kullanıcı onaylı alternatif bağlantısı mevcut B sunum katmanına aktarıldı.

## APK üretmeyen Mapbox doğrulama işi

Başlangıç `98d4f921b1eaac6632182e25b118bc725a49885a`. PARKIQ Actions kaydı `45297709662` iki tarihi işin başarısını doğruluyor. `map` işi önceki Maps renderer’ı, `navigation-compile` işi önceki SDK çiftinin derlemesini kapsıyor. Workflow’da Maven ve runtime bağları ayrı ve Gradle çağrısında `assembleDebug` bulunuyor. Mevcut PARKIQ işi salt okunur incelendi. [PARKIQ iş kaydı](https://github.com/OrhanDurmus/PARKIQ/actions/runs/45297709662)

Özel stabilizasyon dalında `.github/workflows/mapbox-compile-probe.yml` ve `scripts/mapbox-probe/compile.init.gradle` hazırlandı. İş yalnız manuel ve yalnız bu dalda etkin. Geçici Gradle init dosyası mevcut Capacitor uygulamasının debug compile/runtime classpath’ine Maps `11.35.2` ve Navigation `3.35.2` `android-ndk27` artefaktlarını kesin sürümle ekler. Her iki classpath çözülür ve standart `android` varyantı gelirse iş durur. Debug Java sentinel’ı MapView, MapboxNavigation, MainActivity ve RotaparkAuth tiplerini aynı derlemede referans eder. Manifest, launcher, PKCE callback, MapLibre ve B tasarımı dosyaları korunur. Saf kaynak testi EGL ya da Navigation runtime kanıtı üretmez.

Gradle yalnız `:app:verifyMapboxProbeClasspath` ve `:app:compileDebugJavaWithJavac` girişlerini kabul eder, grafik ayrıca uygulama paketleme/kurulum görevlerini reddeder. Workflow sonunda APK ve AAB dosyası kontrolü bulunur. Runtime public token bağlanmaz, artefakt yüklenmez. Maven bağı yalnız yetkilendirilmiş ortam içinde Gradle’a verilir. Korunan workflow dışındaki normal derlemeye SDK eklenmez.

### Yetki ve sınırlar

- Mevcut yetkili Maven kimliğinin job tarafından kullanılabildiği GitHub Actions ortamı gerekir. Job, özel depoda `mapbox-compile-validation` ortamını ve halihazırda yetkili `MAPBOX_DOWNLOADS_TOKEN` bağını bekler. Maven erişimi için Mapbox Downloads:Read kapsamı ve izinli runner ağı gerekir. PARKIQ repository secret’ı bu özel depoya kendiliğinden geçmez. Buradan mevcut bağın erişilebilirliği doğrulanamadı. Sır değerleri okunmadı, dışa aktarılmadı veya taşınmadı.
- GitHub’da manuel tetikleme için repo yazma/Actions yetkisi, korumalı ortam kullanılıyorsa ortam onayı ve ilgili workflow’un default branch kaydı gerekir. Bu değişiklik yalnız stabilizasyon dalında duruyor. Main ve PARKIQ workflow’ları değiştirilmedi, hiçbir iş tetiklenmedi. Dolayısıyla bu iş kaynakta hazır ancak mevcut kapsamda uzaktan çalıştırılması engelli. [GitHub workflow_dispatch koşulları](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)
- EGL/GLES, cihaz GPU, vektör çizimi ve iki Navigation SDK oturumu, ilgili SDK çiftini içeren önceden yetkili bir test kurulumu gerektirir. Önce çevrimdışı düz renk Surface/Texture probu, sonra vektör stile ait style ve ilk kare olayı, pan sonrası piksel değişimi ve iki Navigation başlat/durdur koşusu ayrı ölçülmelidir. Bunun ardından B tasarımı rota durumu ve geri dönüşü, Capacitor launch ve PKCE doğrulanmalıdır. Bu işlem için APK üretilmedi, mevcut MapLibre yolu çalışmaya devam ediyor.

### Yerel doğrulama kanıtı

Yerel Android 36 derleme kontrolü init dosyası olmadan geçti. Mapbox odaklı Node sözleşme testi geçti. Gradle init dosyası eksik Maven bağını ve açıkça istenen paketleme görevi girişini reddetti. Ağsız çalışmada sentetik boş olmayan bağla gerçek Android projesinin çözümleyicisine ulaşıldı. Gradle her iki NDK 27 koordinatı için yerel önbellek bulunmadığını döndürdü. Uzak Mapbox servisine bu testten istek gitmedi. APK veya AAB oluşmadı.

## PARKIQ’da mevcut bağı kullanacak izole iş

Ayrı PARKIQ dalı için dört dosyalık kaynak hazırlığı `scripts/mapbox-probe/park-iq/export.cjs` ile yapılabilir. Yalnız temiz `1bbcc8c0fd9ed04085cba3d09ac442da022f32d3` kopyasına ekler. Var olan workflow’ları değiştirmez. Yeni workflow yalnız `ci/mapbox-ndk27-compile-20261126` push’u ve kendi dosya yolları için eşleşir. Böylece mevcut repository bağı yerinde kullanılabilir ve manuel workflow için default branch kaydı gerekmez. İşte yalnız mevcut Maven bağı kullanılır. Varlık hazırlığı ve API 36 / AGP 8.10.1 ayarı geçici Android ağacına uygulanır. Mevcut uzak iş, mevcut dal ve default branch korunur.

Kilitli PARKIQ kopyasında 17 mevcut workflow’un sürümlenmiş dal ve yol filtreleri kontrol edildi. Dört dosyayla test dalı için eşleşme bulunmadı. Yeni iş eşleşti. GitHub REST dağıtım sorgusu boş döndü. Repository webhook listesi entegrasyona HTTP 403 döndürdü. GitHub Pages yapılandırma sorgusu HTTP 404 döndürdü. Repo belgesinde Cloudflare Pages projesi yer alıyor ve Cloudflare dal kontrolü bu bağlantıyla doğrulanamadı. Bu nedenle PARKIQ’ya uzak dal gönderme ve yeni job etkinleştirme bekliyor. Gerekli kanıt, webhook/entegrasyon ve Cloudflare Pages branch ayarlarını salt okunur inceleme yetkisi veya ilgili yöneticinin bu belirli dal için dağıtım tetiklenmediğini doğrulamasıdır. Yeni Mapbox tokenı gerekmiyor.

Yalıtılmış PARKIQ kopyasında dört dosya üretildi ve Android API 36 baseline Java derlemesi 38 görevle geçti. Offline Mapbox çözümleme adımı iki NDK 27 koordinatına ulaştı ve önbellek yokluğunu bildirdi. APK/AAB üretilmedi. Maven erişimi ve Mapbox native ortak derlemesi uzaktan çalıştırma bekliyor. Ardından uygun test kurulumu üzerinde EGL, vektör, Navigation yaşam döngüsü ve B harita köprüsü doğrulanabilir.

### Cloudflare Pages dal kontrolü

Mevcut salt okunur Cloudflare bağıyla bir erişilebilir hesapta 7 Pages projesi listelendi, toplam bir sayfa. PARKIQ’ya bağlı iki proje bulundu. `rotapark` ve `rotapark-staging` için dağıtımlar etkin, preview kuralı `custom`, dahil edilen dal ve yol deseni `*`, yol hariç tutması boş. `ci/mapbox-ndk27-compile-20261126` her iki projenin preview dal hariç tutma listesi dışında. Bu push iki projede otomatik preview dağıtımını tetikler. PARKIQ dalı gönderilmedi, Actions ve gerçek Maven testi çalıştırılmadı. Cloudflare kurallarında değişiklik yapılmadı.

## Özel Actions derleme kanıtı

Run **45777776055**, kaynak `69deb5bb11390bbdcf63bd581714fcce6a4eeef6`. GitHub Jobs API, işin ve `Resolve SDK artifacts and compile Java without packaging` adımının sonucunu `success` olarak döndürdü. Adım, debug derleme ve çalışma zamanı bağımlılık grafiklerinde `com.mapbox.maps:android-ndk27:11.35.2` ve `com.mapbox.navigationcore:android-ndk27:3.35.2` sürümlerini doğruladı. Android API 36 üzerinde Capacitor kodu ve Mapbox Java referansları `:app:compileDebugJavaWithJavac` ile derlendi. Adımın APK/AAB yokluğu kontrolü geçti. Bu koşu Maven erişimini ve statik SDK uyumluluğunu doğruluyor. EGL, piksel çizimi ve navigasyon yaşam döngüsü için runtime kanıtı gerekiyor. [Özel Actions koşusu](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45777776055)

Özel runtime koşusu `45784511638`, mevcut `MAPBOX_PUBLIC_TOKEN` bağı ön kontrolünde durdu. Emulator ve Gradle runtime adımları atlandı. Bu sonuç grafik sürücüsü veya SDK hatasına işaret etmiyor. Çevrimdışı kontrol artık emulator ağını kapatarak ayrı ilerleyebilir. Gerçek vektör erişimi için mevcut yetkilendirilmiş public runtime bağı gerekir. [İlk runtime koşusu](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45784511638)

Derleme işinin `139765531107` günlüğünde iki NDK 27 koordinatı hem `debugCompileClasspath` hem `debugRuntimeClasspath` altında görünüyor. Günlük `> Task :app:compileDebugJavaWithJavac` ve `BUILD SUCCESSFUL in 2m 36s` satırlarını içeriyor. [Derleme günlüğü](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45777776055/job/139765531107)

İkinci runtime koşusu `45784732647`, kaynak `af2ed8c2a6d76f3aa5cfd86a215360a58258d2ea`. EGL pbuffer piksel okuması, SurfaceView ve TextureView üzerinde düz renk, vektör stilinin kare ve piksel kontrolü ve MapView ekrandayken iki Navigation SDK başlatma/durdurma döngüsü ayrı instrumentation testleridir. Uygulama paketi yalnız geçici CI cihazında kullanılır ve çalışma sonunda kaldırılır. İlgili yerel Android açılış, GPS, hesap, ses ve rota regresyonlarında 29 test geçti. [İkinci runtime koşusu](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45784732647)

### Runtime sonucu

`45784732647` koşusunun `139788526552` işi başarıyla tamamlandı. Android 15 x86_64 emulator, SwiftShader GPU ve kapalı cihaz ağıyla beş test başlattı. Gradle sonucu dört başarılı, bir atlanan, sıfır başarısız test ve `BUILD SUCCESSFUL in 7m 31s`. [Runtime iş günlüğü](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45784732647/job/139788526552)

| Kontrol | Sonuç |
| --- | --- |
| EGL/GLES2 | Pbuffer temizleme ve yeşil piksel geri okuması başarılı |
| SurfaceView ve çevrimdışı düz renk | Stilin yüklenmesi ve ekranda beklenen rengin görünmesi başarılı |
| TextureView ve çevrimdışı düz renk | Stilin yüklenmesi ve ekranda beklenen rengin görünmesi başarılı |
| Navigation SDK | MapView ekrandayken iki ardışık STARTED → STOPPED geçişi başarılı |
| Çevrimiçi vektör | `onlineVectorPixels` atlandı. Özel `mapbox-compile-validation` işine mevcut yetkili `MAPBOX_PUBLIC_TOKEN` bağı sağlanmıyor |

Önceki çizim başarısızlığı mevcut SDK çiftiyle bu emülatörün çevrimdışı koşullarında tekrarlanmadı. Önceki cihazdaki hatanın nedeni ve gerçek Mapbox vektör çizimi henüz doğrulanmadı. B tasarımına native geçiş açık. Mevcut B/MapLibre, PKCE, GPS ve Türkçe seslendirme üretim kodu korunuyor. Başarılı test paketi yalnız izole cihazda kullanıldı ve temizlik adımı geçti. Dağıtılabilir bir paket yayımlanmadı.

## B tasarımı için native harita katmanı

PARKIQ işinin geçmiş kaydı, `Check Mapbox style and tile access` ve `Verify native Mapbox pixels on Android` adımlarının Maps 11.16.0 ile geçtiğini gösteriyor. Bu iş ve kimlik bilgileri kendi depo kapsamında kaldı. GitHub mevcut bağlantıya depo ve ortam secret/değişken yönetimi için HTTP 403 verdi. Özel doğrulama işi, kendi yetkili kapsamındaki mevcut `MAPBOX_PUBLIC_TOKEN` secret'ını kullanır. Actions değişkenleri değer maskeleme güvencesi taşımadığı için çalışma zamanı kimliği olarak devreye alınmadı. Değer yalnız test runner'ına verilir. PARKIQ, dağıtım ayarları ve token kayıtları üzerinde değişiklik yapılmadı. [PARKIQ geçmiş iş kaydı](https://github.com/OrhanDurmus/PARKIQ/actions/runs/45297709662/job/138122214028)

`MapboxDrivePresentation`, izole debug uygulamasında rota geometrisini ve yön okunu native kaynaklara aktarır. Kamera takibinde konum, yön ve üst padding'i uygular. Rota değişikliğinin sunumunu işleyip önceki oturuma ait güncellemeleri reddeder. Bu aşamada rota sapması tespiti ve Türkçe ses mevcut uygulama motorunda kalır. Logo, B panelleri, düğmeler, MapLibre ve PKCE kaynakları değişmedi. İlk emülatör koşusu `45786914963` kimlik bağı kontrolü sadeleştirilirken iptal edildi. Rota sapması davranış testi dahil odaklı yerel regresyon paketi 30/30 geçti. [Yeni runtime koşusu](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45786914963)

Son korumalı koşu `45787437543`, iş `139797679109`, Android 15 emülatöründe 5 başarılı, 1 atlanan ve 0 başarısız testle tamamlandı. Yeni native sunum testi rota değişikliği, kamera yönü ve üst padding'i, takibi duraklatmayı ve ikinci oturumda önceki oturumdan gelen güncellemelerin etkisiz kalmasını doğruladı. Yön oku geometrisi native kaynağa yazıldı. Bu test yön okunun ekrandaki piksel konumunu ve sürüş akıcılığını ölçmüyor. Gradle sonucu `BUILD SUCCESSFUL in 6m 16s`. Mevcut public secret bağı özel işte sağlanmadığından `onlineVectorPixels` atlandı. Canlı vektör testi ve B panelleriyle native haritanın uygulama içinde birleştirilmesi açık. [Korumalı runtime günlüğü](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45787437543/job/139797679109)

## Public token sonrası canlı vektör ve B köprüsü

Repo secret'ı eklendikten sonra `45787437543` ikinci denemesinde çevrimiçi test çalıştı. Streets stili yüklendi. Tam harita yüklenme olayı 30 saniye içinde gelmedi. `45816046963` stil ve vektör PBF uç noktalarından HTTP 200 ve veri, SDK'dan tile olayı aldı. Ekran örneği hazır Streets stilinde beklenen renk çeşitliliğini göstermedi. Bu kanıt, eksik public bağ ve HTTP erişim sorununu dışlıyor. Hazır stildeki piksel sorununun alt nedeni henüz ayrıştırılmadı. [Canlı servis ve piksel teşhisi](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45816046963/job/139895938669)

`45816741337` koşusunda gerçek yerel Capacitor uygulaması B panelini açtı, native TextureView katmanını bağladı ve tam ekran kapatıldığında web yedeğine döndü. Ayrı hazır Streets piksel testi başarısız oldu. Uygulama köprüsü paneli ve düğmeleri yerinde tutuyor. Rota sapması kararı, GPS, Türkçe ses ve PKCE mevcut akışta. Native harita eklentisi yalnız izole emülatör derlemesinde kaydediliyor. Yerel regresyon 31/31. [B ve Streets emülatör koşusu](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45816741337/job/139898309216)

`45819488647` koşusu stil ve PBF için HTTP 200 verdi. TextureView ekran örneği, sade canlı vektör stilinde 15 su pikseli `#234352` ve 34 kara kullanım pikseli `#343831` kaydetti. SDK hata listesi boştu ve dört kare çizildi. Genel `MapLoaded` olayı gelmedi. Piksel testi iki doğru dolgu rengine rağmen ayrıca üçüncü bir renk beklediği için başarısız sayıldı. Sonraki test, arka plan rengini kabul etmeden bu iki canlı tile katmanının renklerini ayrı ayrı şart koşuyor. Native geçiş de görünür vektör pikselleri oluşana kadar yedeği koruyor. [Piksel histogramı ve çizim günlüğü](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45819488647/job/139907718680)

`45820957862` koşusunda altı kontrol geçti, tek başarısız kontrol gerçek B ekranındaki native geçişti. Canlı vektör piksel testi geçti ve stil/PBF uç noktaları tekrar HTTP 200 verdi. Native B katmanı tile olayını aldı ancak piksel eşiğine ulaşamadığı için süre sonunda MapLibre görünür kaldı. Kaynak `833017d`, Android WebView'ün arka planını tile çiziminden önce saydamlaştırır ve bu sırada mevcut DOM haritasını görünür bırakır. Hata veya durdurmada Android arka planı geri yüklenir. [Canlı piksel doğrulaması](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45820957862/job/139912762128)

`45824275234` koşusu, kaynak `16bea06`, Android 15 izole emülatörde 7/7 testle başarılı. Mapbox Maps 11.35.2 ve Navigation 3.35.2 NDK 27 korundu. Stil ve PBF uç noktaları HTTP 200 döndürdü. Canlı vektör testinde SDK tile olayı ve ekranın ayrı kara/su renkleri doğrulandı. Gerçek Capacitor ekranında B paneli native TextureView katmanını açtı, ses düğmesi erişilebilir kaldı ve tam ekran kapanınca web haritası geri geldi. Günlükte `Handoff ready` ve `BUILD SUCCESSFUL in 6m 27s` satırları var. Çözüm, Android arka planını önceden saydamlaştırmak ve doku piksel okumasını SDK callback'i dışına almak oldu. Doku doğrulanana kadar web haritası görünür. Kamera yönü ve takip, rota geometrisi güncellemesi ve iki Navigation SDK oturumu izole native testlerde geçti. Yerel 31/31 test, rota sapması, eski oturum iptali, GPS, hesap ve Türkçe ses regresyonlarını kapsadı. Fiziksel sürüş, yön okunun gerçek sürüşteki akıcılığı ve cihazda Türkçe ses kalitesi ölçülmedi. Native eklenti yalnız izole emülatör derlemesinde etkin. Test paketleri temizlendi. [Başarılı emülatör günlüğü](https://github.com/OrhanDurmus/rotapark-fcm-test-source/actions/runs/45824275234/job/139924267145)
