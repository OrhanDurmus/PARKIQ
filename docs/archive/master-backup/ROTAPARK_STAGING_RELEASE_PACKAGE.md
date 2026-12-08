# ROTAPARK STAGING dağıtım adayı

## Kapsam ve sürüm

- Hedef yalnız Cloudflare Pages `rotapark-staging` projesinin kendi Production ortamı. Özel alan adı henüz ayrı bir aktivasyon kararı gerektirir.
- Başlangıç adayı `d50ee64` ve bu paketteki CORS ile Android yapılandırma değişiklikleri. Tam kaynak SHA ve dosya özetleri paket manifestindedir.
- Salt okunur Pages API sorgusunda kanonik kaynak `9bfd1191dff9553cc02c57c40b866200e1b3063e` ve dağıtım kimliği `c7b50ad5-1e7f-4b14-b149-ae5df7e49822` olarak doğrulandı.
- Paket kökündeki `public/` statik dosyalardan, `functions/` ise Pages Functions kaynağından oluşur. Kaynak, SQL, Android ve belgeler statik kökün dışında tutuldu. Birlikte dağıtılmaları için ileride Pages Functions destekli paketleme kullanılmalı. Yalnız statik klasör yüklenirse yönetim API’leri çalışmaz.
- Ayrıntılı dosya farkı `canonical-delta.tsv` dosyasında. İki ağaçta da uygulama sürümü `7.41`. Dağıtım kimliği ve manifest SHA ile sürüm doğrulanmalı.

## Kanonik ağaçtan başlıca farklar

| Yüzey | Aday |
| --- | --- |
| Yönetim API’leri | `/admin/api/*` ve `/api/admin/*` için Cloudflare Access JWT kapısı. Mevcut uygulama oturumu ve rol denetimleri zincirin sonraki halkası |
| Access doğrulaması | Gerçek istek hostu, tam issuer, host başına AUD, RS256 imzası, süre ve güvenilen doğrulama anahtarı. Preview hostları eşlemeye dahil değil |
| Personel | Yeni capability, task ve parking-report API’leri. Supabase kimlik ve işlem bazlı RPC, ardından D1. Personel yolları yönetici Access uygulamasına taşınmadı |
| Android CORS | Yalnız iki kesin STAGING hedefi ve `https://localhost`. Mevcut yöntem ve başlık listesi korunuyor. Yönetim ve personel API’leri mobil izin listesi dışında |
| Kullanıcı özellikleri | Park yükleme ve destek akışları, üyelik, araç ve yaya rotaları, navigasyon yaşam döngüsü, işletme, bildirim, ETA ve seslendirme değişiklikleri geniş regresyon kapsamı gerektiriyor |
| Android | Seçmeli özel STAGING API adresi. Yerel WebView, PKCE callback, sistem tarayıcısında bağımsız personel girişi, MapLibre geri dönüşü ve mevcut tasarım korunuyor |

Kaynak testleri sentetik JWT ile iki yönetim ağacını, imza/issuer/AUD ve hatalı konfigürasyon retlerini, Access token’ı olsa da uygulama oturumu gereksinimini, personel yetkisinin işlem bazında uygulanmasını ve iptali kapsar. Canlı Access ve Supabase personel oturumu bu aşamada sınanmadı.

## Dağıtım öncesi kontrol

1. Kanonik kimliği Pages API’den tekrar okuyun ve önceki dağıtımın rollback için listelendiğini doğrulayın. Commit veya ortam değişmişse adayla karşılaştırmayı yenileyin. Otomatik Git dağıtımlarının aynı sırada kanonik sürümün üzerine yazmayacağını teyit edin.
2. Aday Functions derlemesinde iki yönetim middleware zincirinin gerçekten kayıtlı olduğunu ve doğrudan API rotalarını kapsadığını doğrulayın. Eski panel yolları ve iki host için Access hedeflerinin etkin olduğuna bakın. Yalnız açık sayfanın açılması bu kontrolü karşılamaz.
3. **Bağımlılık kapısı:** Pages proje Production yapılandırmasının API yanıtında D1/KV bağlantısı ve Azure değişkenleri görünmedi. Staff/işletme/ETA/destek ve ses servisleri için gereken STAGING bağını ve şemayı mevcut yetkiyle ayrı doğrulayın. Personel RPC’sinin ve işlem bazlı yetki matrisinin STAGING Supabase üzerinde kurulu olduğunu doğrulayın. Adaydaki bazı HTTP handler’ları istek sırasında `CREATE TABLE IF NOT EXISTS` çalıştırabilir. Var olan STAGING şeması teyit edilmeden bu uçları canlı smoke testine dahil etmeyin. Bu pakette migration veya binding değişikliği yoktur.
4. Supabase Site URL ve izinli yönlendirmeler içinde web için `https://staging.rotapark.com.tr/account/` dönüşünü gerçek STAGING ayarlarından teyit edin. Eski web adresini ve `tr.com.rotapark.app://auth/callback` Android dönüşünü koruyun. OAuth sağlayıcısının mevcut Supabase callback kaydı ayrı kalır.
5. İzole testlerde park verisi ve kartları, üyelik, işletme ve destek, sürüş/yaya rotası, Türkçe ses, bildirim ve iki ardışık navigasyon oturumu için mevcut davranışları karşılaştırın. Sonuçları fiziksel tablet, ağ ve gerçek servis kabulünden ayrı kaydedin. Özel alan adı aktivasyonu için ESB teyidini ayrı değerlendirin.

## Dağıtım sonrası kontrol

- Önce kanonik STAGING adresinde aday dağıtım kimliğini doğrulayın. Ardından ayrı yetkilendirmeyle alan adı etkinleştirilirse DNS, TLS sertifikası, Host ve yönlendirme zincirini kontrol edin. `/diagnostics.html`, kimlik, park ve rota çağrıları istek yapılan hostta kalmalı.
- İki yönetim API ağacında anonim challenge veya ret, geçerli Access ve oturumsuz kullanıcı reddi, normal üye/moderatör için yetkisiz yönetim işlemi reddi, yetkili kurucu/admin erişimi ayrı sınanmalı. Staff işlem izinleri ve iptali test hesabıyla sınanmalı.
- Android Origin ile izinli OPTIONS ve gerçek GET/POST, yabancı Origin ile ret, park JSON ve `X-Parking-Partial`, üye erişimi, EV, araç ve yaya rota geometrisi, gerçek Azure POST ses verisi, iki ardışık navigasyon ve MapLibre geri dönüşü doğrulanmalı. Fiziksel tablette Wi‑Fi ve mobil ağ sonuçlarını ayrı kaydedin. Ses için duyulabilirlik ayrıca ölçülmeli.
- Eksik JWT kapısı, beklenmedik izin, kilitlenen personel akışı, temel servislerde yeni 5xx, yanlış hosta yönlenme ya da bozuk park/rota verisinde ilerlemeyi durdurun.

## Geri dönüş

Cloudflare Pages’te yalnız `rotapark-staging` projesinin Production dağıtım listesinde `c7b50ad5-1e7f-4b14-b149-ae5df7e49822` kimliğine karşılık gelen `9bfd1191` dağıtımını seçip Rollback işlemini uygulayın. Ardından API’den kanonik kimlik ve SHA’yı yeniden okuyun ve park, kimlik, rota ile yönetim ret davranışını tekrar kontrol edin. Kod geri dönüşü Access, DNS, Supabase, veritabanı veya proje değişkenlerini geri almaz. Eski kodun yeni kaynak JWT kapılarını içermediğini hesaba katın. Yeni alan adı etkinleştirilmişse eski sürümün yeni hostta aynı güvenlik davranışını sağladığı ayrıca doğrulanmalı. Geri dönüşü yeni bir deploy veya başka projeye değişiklikle birleştirmeyin.

## Android kaynak hazırlığı

`ROTAPARK_ANDROID_STAGING_API_ORIGIN=https://staging.rotapark.com.tr npm run mobile:prepare -- --android` yalnız yerel web dosyalarını hazırlar. Aynı değişken, ileride APK doğrulayıcısı çalıştırılırken verilmeli. Özel adres seçilmezse eski STAGING adresi kullanılır. İki adres dışında bir hedef kabul edilmez. Native personel köprüsü de aynı iki origin’i kabul eder ve yalnız `/staff/` yolunu sistem tarayıcısında açar.

## İzole doğrulama

- Node 24.22.1 ile 156 davranış ve kaynak testi geçti. Testler çalışma ağacının yerel kopyasında, servis kimlik bilgileri süreç ortamına geçirilmeden koştu.
- Python onay CSV regresyonu, JavaScript sözdizimi ve personel sayfası kontrolleri başarılı.
- Android özel host ile web dosyası hazırlığı başarılı. Paketlenen ana sayfada seçilen origin doğrulandı, yönetim/personel dosyaları yerel web kökünde bulunmadı. Liste dışı origin reddedildi.
- Canlı Supabase/RPC, D1/KV, Azure, Access oturumu, özel DNS/TLS ve fiziksel cihaz davranışı bu sonuçların kapsamı dışındadır.
