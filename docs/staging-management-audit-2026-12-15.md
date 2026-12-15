# ROTAPARK staging yönetim denetimi

Başlangıç `a05fd4185e2c461bafaef53b5abf23bc3a6d8e31`, hedef `staging/rotapark-unified`. Mevcut staging projesinin kimlik yapılandırması `rotapark-preview` Supabase projesiyle eşleşti. Güncel kaynak [dal Preview Yönetim Merkezi](https://staging-rotapark-unified.rotapark-staging.pages.dev/staff/) ve [dal Preview Kurucu Paneli](https://staging-rotapark-unified.rotapark-staging.pages.dev/admin/) adreslerinde Cloudflare Access gerektirir. Production uçlarına yazılmadı. İlk staging push'u mevcut Android test işini otomatik tetikledi. İş derleme sırasında iptal edildi ve APK yükleme adımı atlandı. Mobil paketleme değişikliği geri alındı. [İptal edilen çalışma](https://github.com/OrhanDurmus/PARKIQ/actions/runs/49581718728)

## Modüller ve sonuçlar

| Modül | Giderilen sorun ve doğrulama | Kalan doğrulama |
|---|---|---|
| Yönetim Merkezi | İki iframe kaldırıldı. Modüller tek merkezden normal sayfa gezinmesiyle açılıyor. İzin servisi hata verdiğinde doğrulanamayan görev gizleniyor. Chromium ve WebKit'te 390 px mobil görünüm, Chromium'da 1280 px masaüstü görünüm ve sentetik rol, MFA, oturum yenileme doğrulaması | Gerçek Cloudflare Access + Founder oturumu ve fiziksel cihaz |
| Kurucu paneli, kullanıcı moderasyonu ve sokak parkı | Cloudflare imzası ve aynı e-postaya ait Supabase Founder/TOTP birlikte doğrulanıyor. Tarayıcı yazmaları aynı origin gerektiriyor. Kullanıcı ve bildirim verileri gereken alanlarla sınırlı. Kurucunun kendi hesabına topluluk engeli uygulanması engelleniyor. Sentetik KV okuma, silme ve aktör kaydı geçti | Gerçek KV üzerinde değiştirme/silme yapılmadı |
| Üyeler, roller ve moderatörler | `rotapark_list_staff` ve diğer kullanılan okuma RPC'leri için incelenmiş EXECUTE izni. Alt yazma RPC'leri özel kaldı ve SHIELD denetimli, kilitli yoluna bağlandı. Sentetik Preview moderatör atama ve kaldırma işlemi geri alındı | Canlı Founder üzerinden üye arama ve yetki değişikliği |
| Engel uygulama ve kaldırma | Preview'da sentetik kayıtla engelleme, listeleme, kaldırma ve denetim kaydı geçti. Kurucu işlemlerinde SHIELD'in engel kaldırma gerekçesi zorunlu | Gerçek hesaplar kullanılmadı |
| Rol izinleri, güvenlik ve işlem geçmişi | AAL1 reddi, AAL2/TOTP kontrolleri, başkasının rol satırına RLS erişim reddi ve doğrudan yazma engeli doğrulandı. Yetki değişikliği için gerekçe isteniyor. Kullanıcı ayarları veya roller değiştirilmedi | Gerçek Founder izni değiştirme ve geçmişte gerekçeyi görmek için gerçek oturum kabulü |
| Park hata bildirimi, moderasyon ve arşiv | Legacy e-posta oturumunu AAL2 ve açık izinle sınırlandıran API koruması. İnceleme, aktör denetimiyle aynı D1 batch içinde. Arşivleme onay kararını koruyor. Sentetik SQLite testinde inceleme, ikinci inceleme reddi, arşivleme ve geri yükleme geçti | Preview D1 arşiv sütunu ve audit tablosunu Cloudflare yönetim erişimiyle doğrulama |
| Destek ve engel itirazları | Kurucu API'sinde cevap ve durum değişikliği atomik. Yeniden açma eski cevabı koruyor ve kaydı aktif kutuya alıyor. Sentetik destek, itiraz, ACL ve arşiv testleri geçti | Preview D1 canlı kabulü |
| İşletme başvuruları ve otopark yönetimi | Tarayıcı sayfası ortak yönetim anahtarını istemek yerine Access ve Founder/TOTP kullanıyor. Mevcut otomasyon rotasının yetkisi korunuyor. Sentetik başvuru onayı, işletmeci erişim anahtarı, teyitli silme ve çakışan park kaydı düzenleme doğrulandı | Preview D1 bağları ve cihazdan işletmeci kabulü |
| Duyurular ve istatistik | Oluşturma, geçmiş, kaldırma, KV arızası ve eksik istatistikler sentetik testte doğrulandı. Erişilemeyen istatistikler sıfır gösterilmiyor. CSV çıktısı formül başlatan değerleri metin olarak koruyor | Gerçek bir toplu duyuru yayınlanmadı |
| Sistem durumu | İSPARK özetinde aynı sunucu adaptörü ve KV yedeği doğrudan kullanılıyor. Kaynak zaman aşımı ve son kayıt ayrımı doğrulandı. Preview okumasında İBB zaman aşımına uğradı ve kullanılabilir kayıt bulunmadı | İBB kaynağı ve kayıt toplama akışı |
| Ek kullanıcı ve yönetim rotaları | Cloudflare alt yolları, halka açık legacy geçişleri, operasyon tokenı, dashboard yetki API'si, giriş, rota regresyonları, işletmeci paneli bağlantıları ve SHIELD bağımlılıkları kaynak envanterine alındı | İşletmeci cihazı, fiziksel sürüş, özel SHIELD çapraz-depo yazma kiraları ve Access yönetim ayarları |

## Rol ve oturum kanıtı

| Rol | Preview Supabase / birim testi | Sentetik tarayıcı |
|---|---|---|
| Founder | Gerçek kullanıcı kimliği kullanılmadı. Dizin, yetki ve rol yazmalarının guard'ları incelendi. Sentetik imza ve sunucu cevabıyla Access + TOTP eşleşmesi, yanlış kimlik ve origin reddi test edildi. | AAL1 kapısı, TOTP kayıt ekranı, hatalı/doğru doğrulama, AAL2 menüsü |
| Admin | Sentetik AAL1 dizin ve görev reddi. TOTP'siz AAL2 reddi. AAL2/TOTP personel okuma ve denetimli engelleme, engel kaldırma, moderatör atama/kaldırma geçti. Kurucu RPC'leri reddedildi. | Delege görev bağlantıları ve yenilenmiş token kullanımı |
| Moderator | Sentetik AAL1 ve AAL2 kurucu/üyelik yönetimi işlemleri reddedildi. | Görevler izinle görüntülendi, moderatör atama seçeneği açılmadı |
| User | Her iki seviyede yönetsel okuma/yazma reddedildi; doğrudan diğer rol satırına erişilemedi. | Panel açılmadı |
| Oturumsuz | Pozitif yönetim RPC ve yazma adaptörü izinleri yok. Korunan API işlemleri D1/KV'ye erişmeden reddedildi. | Giriş bağlantısı gösterildi |

Postgres testleri yalnız sentetik kullanıcı ekledi ve tek işlemde `ROLLBACK` yaptı. RLS envanterinde açık public tablolarda RLS etkin görüldü. Politikasız yönetim tablolarına doğrudan kullanıcı erişimi açılmadı. Advisor, açık SECURITY DEFINER RPC'leri ve sızdırılmış parola koruması yapılandırmasını ayrı uyarılar olarak raporladı. Yalnızca kendi rolünü/engel durumunu veya kamusal SHIELD durumunu döndüren dört kamusal işlevin üretim sözleşmesi değiştirilmedi.

## Şema ve geri dönüş

- Preview migration geçmişi `20261215153310` ve `20261215154802`. İlk kayıt, ACL sapmasını ortaya çıkarıp inceleme sonrası erişimi geri getirdi. İkinci kayıt doğrudan alt yazma erişimini geri çekti ve mevcut özel SHIELD işlemlerine, istemcinin aktör kimliği belirleyemediği bir kapı bağladı. İlk migration tek başına uygulanmamalı.
- [İşlem sonu SQL doğrulaması](../supabase/verification/20261215154802_verify_preview_staff_rpc_access.sql) sentetik test kayıtlarını geri alır. [Acil yazma geri dönüşü](../supabase/verification/rollback_preview_audited_staff_writes.sql) adaptör erişimini kapatır; alt yazma RPC'lerini açmaz. [İlk migration ACL geri dönüşü](../supabase/verification/20261215153310_rollback_preview_staff_rpc_access.sql) eski okuma erişimini de kapatır. İkisi denetim kayıtlarını silmez.
- [D1 arşiv sütunu](../migrations/staging-parking-report-archive-column.sql) yalnızca mevcut Preview D1'de `PRAGMA table_info(parking_accuracy_reports)` sütunun eksik olduğunu gösterirse uygulanır. Mevcut sütuna tekrar uygulanmaz. Bu çalışma D1'e SQL uygulamadı. Ürün geri dönüşünde arşiv yollarını eski sürüme çevirip arşiv verisini koruyun; dolu bir sütunu kaldırmayın. [D1 destek şeması](../migrations/staging-staff-support.sql) ve [park denetim şeması](../migrations/staging-parking-report-review-audit.sql) de canlı kabulden önce doğrulanmalıdır.

## Lansman kapıları

- Gerçek Cloudflare Access + Founder AAL2 oturumu ve fiziksel iPhone/Android cihazı kullanılmadı. Chromium ve WebKit, fiziksel Safari veya Android Chrome kabulü değildir.
- Preview D1 yönetim bağlantısı, Access AUD ortam ayarı ve legacy işletme otomasyon sırrının dağıtım politikası doğrulanamadı. Access AUD tanımlı olduğunda karşılaştırılır. Tarayıcı yönetimi ayrıca doğrulanmış aynı Supabase kurucusuna bağlıdır.
- D1/KV işlemlerinde SHIELD çapraz-depo kiralarının tam bağlanması ve KV kısmi kesinti uzlaştırması bu sürümde doğrulanmadı. Özel SQL üye ve yetki yazmaları mevcut SHIELD işlevlerinden geçer.
- İSPARK için İBB kaynağı veya geçerli kayıt yedeği geri gelmeli. Sızdırılmış parola koruması ayarı bu çalışmada değiştirilmedi.
