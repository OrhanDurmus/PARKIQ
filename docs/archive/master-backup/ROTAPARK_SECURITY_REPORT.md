# ROTAPARK güvenlik raporu

MapLibre duyurusu kritik. Başlangıç kilidinde 1 kritik bulgu vardı. 6.19.0 kilidiyle npm audit sıfır bulgu döndürdü. Bu sonuç taranan registry ve kilit anı için geçerli. Leaflet Rotate’in değişken CDN dalı 0.2.8’e sabitlendi. [Duyuru](https://github.com/advisories/GHSA-jrc7-96c5-q579)

Android STAGING köprüsü HTTPS localhost’ta çalışıyor, kimlik bilgisi çerezi eklemiyor, yönlendirmeyi ve HTML/XHTML cevaplarını reddediyor. CORS yalnız izinli host, origin, yol ve yöntemlere açılıyor. Staff mobil CORS erişimi ayrı bir açık görev. Kaynak ve Git geçmişinde yaygın özel anahtar ve token biçimleri dosya adı düzeyinde tarandı. Başlangıç ağacında tarama eşleşmesi çıkmadı. Geçmiş eşleşmeleri FCM gönderici ve fixture dosyalarında incelenmeli. Sır değerleri rapora alınmadı. Tam geçmiş için bağımsız kapsamlı tarama açık.

`rotapark_my_role()` için engelli personelin eski rol tabanlı işlemlerini kesen migration hazır. PostgreSQL fixture’ında engelli yönetici sonuçları ve rollback geçti. Yeni migration canlı Supabase’te çalıştırılmadı. Yazma anında yetki iptali, kişisel izin önceliği, eski ortak yönetim anahtarı, OTP ön kontrolü, Azure TTS kotası ve KV abonelik sahipliği ayrı yayın engelleri olarak açık.

SHIELD özel depo, varsayılan yedek ucu `64a2b5531d55b5ea8dec35d41d828d5830ab285c`. `35b05b1` host’a bağlı Access, `669d403` sınırlı RPC rolü, `fa8b90d` kişisel izin ve `b168aeb` yazma/iptal seri hale getirme adayları. Sonuncusu sunucu wrapper’ları, Supabase RPC’leri ve D1 transaction kayıtlarını birlikte değiştiriyor. Bu nedenle yalnız SQL’i taşımak sözleşmeyi sağlamaz. Canlı şema ve kontrollü izole geri yükleme henüz açık. [Özel SHIELD](https://github.com/OrhanDurmus/ROTAPARK-SHIELD-BACKUP)

Hesap silme fixture’ı taze OTP, oturum sahipliği, kurucu ve engelli hesap, doğrudan yazma reddi ve idempotency sözleşmesini doğruladı. Yürütücü ve saklama politikası tamamlanmalı.

## İkinci aşama güvenlik doğrulaması

- KV’den yeni push kaydı kabul edilmiyor. Mevcut KV kaydı, doğrulanmış sahibi tarafından silinebiliyor. D1’de aynı endpoint atanmış sahibinde kalır. Eski sahipsiz kayıt, yalnız özgün iki abonelik anahtarıyla ve yeni açık kayıt işlemiyle sahiplenebilir.
- Azure, yalnız D1 kota kaydı atomik olarak ayrılırsa çağrılır. Günlük 500 istek ve istek başına 200 karakter, en fazla 100.000 kaynak metin karakteri/gün sınırı verir. Kota değerleri çalışma varsayımlarıdır; yetkili ortamda kullanım ve servis bütçesi onayı gerekir.
- Hesap başına park verileri ayrıldı. Önceki cihaz geneli kayıtlarının sahibini kanıtlayan metadata olmadığı için bu kayıtlar korunuyor ve hiçbir hesaba atanmadı.
- SHIELD kişisel ret sözleşmesi delege PostgreSQL RPC’lerine uygulandı. AAL2 ve host-bound Access sözleşmesi, eski ortak yönetim yolları ve D1 yazma kiraları ayrı uyumluluk kapıları olarak açık.

## Üçüncü aşama

Geçerli destek erişim tokenı 90 gün sonra 410 alır. Eksik ve yanlış token 403 alır. Süre dolduğunda başvuru sahibinin mesajı okunmaz. Başvuru ve erişim verisi saklama politikası ayrı açık. Aynı KV itiraz bileti D1’de bir başvuru ve bir erişim kaydı oluşturabilir. Eski KV görünümüyle paralel tekrar reddedilir.

Topluluk liste yanıtı sahip ve token hash alanlarını çıkarır. D1, doğrulanmış hesap başına saatte beş rezervasyon uygular. KV cihaz kısıtı ek yumuşak sınır olarak kalır. Yeni kota tablosu bulunmadan yazma 503 verir.

SHIELD arşivindeki host-bound Access, imza/hata ve yazma günlükleri fixture testleri geçti. Ana kaynak ile ortak canlı şema, AAL2 ve çapraz veri tabanı lease sözleşmesi birleştirilmedi. Kaynak karşılaştırması yalnız okuma amaçlı yapıldı.

## Dördüncü aşama

SHIELD’in 17.11 izole uyumluluk ve AAL2 fixture’ları geçti. Bu kanıt arşiv kaynaklarına aittir. Ana dalın mevcut PostgreSQL yazma yarışı ayrıca doğrulandı. Ana dala SHIELD çapraz DB lease entegrasyonu uygulanmadı ve canlı host/AUD, AAL2 politikası ve şema test edilmedi. Silme ön kontrolü açık oturumları ve kısıtlı talepleri gruplar, gerçek kayıtları değiştirmez.

## Nihai kaynak onarımı

İki yönetim API ad alanı artık arşivde test edilmiş imzalı, host’a bağlı SHIELD Access doğrulamasından geçiyor. Mevcut uygulama yetkisi ayrıca uygulanıyor. Tam AAL2/çapraz veri tabanı yazma lease bağlantısı açık. Silme çekirdeği ancak güvenilir claim ve idempotent depolar verilirse işler, gerçek adaptörler eklenmedi. Destek tokenı rotasyonu D1’de compare-and-swap yapar. Süresi dolmuş bir token için kimlik tespiti ve tekrar bağlama ayrı yetkilendirme gerektirir.

## STAGING özel alan adı aktivasyon öncesi güvenlik incelemesi

Cloudflare hesabında mevcut `ROTAPARK STAGING ADMIN` Access uygulaması doğrulandı. Dört hedef içeriyor. Eski ve yeni hostta `/admin` ve `/admin/*`. Aynı uygulamada AUD mevcut ve görünen politika kararı `allow`. İlke kimlikleri ve AUD değeri kaydedilmedi. Pages özel alan adı listesi hâlâ boş. Aktivasyon yapılmadı.

| Yol | Kaynak koruması | Aktivasyon öncesi bulgu |
| --- | --- | --- |
| `/admin`, `/admin/*` | Yeni ve eski hostta mevcut Access uygulamasının hedefi | Yeni kapsam Cloudflare API'de doğrulandı. Yeni hostta gerçek challenge ve izinli oturum henüz denenmedi. |
| `/admin/api/*` | Edge yol kapsamı ve kaynakta Access JWT middleware, ardından handler yetkisi | Yeni hostun bağlanan Pages ortamında issuer ve host-AUD eşlemesi doğrulanmadı. |
| `/api/admin/*` | Kaynakta aynı Access JWT middleware, ardından handler yetkisi | Ters yol dizilimi mevcut `/admin/*` Access kapsamına girmez. Yeni host için edge kapsamı eksik. Eski hosttaki yaşayan GET'ler 401 JSON verdi ancak hangi kapının reddettiği bu ölçümle kanıtlanmadı. |
| `/staff/`, `/api/staff/*` | Staff arayüzü mevcut Supabase rolünü denetler. Kaynaktaki API'ler doğrulanmış Supabase kullanıcısı ve işlem bazlı izin gerektirir | Bu yüzeyde Access ikinci kapısı yok. Bu, anonim erişim kanıtı değildir. Mevcut staff tasarımında Supabase kapısı kullanılır. Yeni host için Access de şartsa hedef kapsamı ve meşru moderatör akışı ayrıca doğrulanmalı. |
| `/yonetim.html`, `/parking-report-admin.html` | Eski panel yolları `/admin/*` deseninin dışında | Eski hostta 308 yanıtı gözlendi. Yeni host için uzantılı/uzantısız girişlerin nereye yönlendiği ve çağırdığı API'lerin korunduğu doğrulanmalı. |

Kaynak middleware gerçek istek URL'sindeki HTTPS hostunu kullanır. Host `SHIELD_ACCESS_AUD_BY_HOST` haritasında bulunmalı. İmza, güvenilir issuer, RS256, süre, anahtar ve host için beklenen AUD kontrol edilir. Farklı hosta ait AUD ve forwarded host başlığı yetki vermez. Yeni admin yolları aynı Access uygulamasında olduğundan beklenen AUD o uygulamanın AUD'sidir. Pages proje metadatası, varsayılan ve preview yapılandırmalarında `SHIELD_ACCESS_ISSUER` ve `SHIELD_ACCESS_AUD_BY_HOST` bağlarını göstermedi. Çalışan dağıtımda bağların varlığı veya yokluğu bu listeyle kesinleştirilemez. Yeni host için gerçek eşleşme doğrulanmadan yönetim çalışır kabul edilemez.

Canlı `pages.dev` ana STAGING deployment'ı `9bfd1191dff9553cc02c57c40b866200e1b3063e`; son preview farklı. Özel stabilizasyon kaynak kapılarının bu canlı deployment'ta bulunduğu varsayılmadı. Eski hostta `/admin/` ve `/admin/api/users` Access 302, `/api/admin/applications` ve `/api/admin/parking-accuracy-reports` 401 JSON verdi. Staff API GET'leri ve yalnız POST tanımlayan issue-access yolunun GET'i 200 HTML döndürdü. Bu HTML bir API yetkilendirme veya veri başarı yanıtı sayılmaz. Yönetim API'sine yazma isteği gönderilmedi. Access ve staff odaklı 33 kaynak testi geçti.

Kullanıcının ESB resmî sorgusunda ilgili ROTAPARK alt alanı için ayrı kayıt çıkmadığı, `pages.dev` için 25.11.2025 tarihli 067-01 TFF kararı göründüğü kayda alındı. ESB uygulama açıklaması karar hükmündeki URL, alan adı veya IP kapsamını esas alıyor. Ayrı kayıt olmaması, `pages.dev` karar hükmünün yeni host veya ilgili içerik/IP üzerindeki olası etkisini tek başına çözmez. Yürürlük, hüküm ve varsa kaldırma/değişiklik kaydı ESB veya yetkili merci ile teyit edilmeli. AYM'nin E.2024/75 kararı, listedeki tekil kararın fiili veya hukuki kapsamını kendiliğinden doğrulamaz. [ESB açıklaması](https://www.esb.org.tr/sss/) [AYM kararı](https://normkararlarbilgibankasi.anayasa.gov.tr/Dosyalar/Kararlar/KararPDF/2025-134-nrm.pdf)

Aktivasyon için doğrulama kapısı. `/api/admin` ve `/api/admin/*` için eşdeğer edge kapsamı veya açıkça belgelenmiş ve canlıda kanıtlanmış eşdeğer güvenlik kararı, yeni hostun issuer/AUD bağı ve anonim, yanlış AUD, yetkisiz rol, yetkili rol kontrolleri gerekir. Sonrasında eski ve yeni hostta yönetim kapsamı, TLS ve yönlendirme tekrar denetlenebilir. Bu incelemede Cloudflare, canlı kaynak, Main, Production, Beta ve SHIELD değiştirilmedi. APK üretilmedi.
