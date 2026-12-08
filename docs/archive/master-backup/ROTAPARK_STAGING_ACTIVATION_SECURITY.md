# STAGING özel alan adı güvenlik hazırlığı

Başlangıç `de4e844ec11999c1cfba7138c1e9fa3778e8be5f`. Bu belge değişiklikleri tarif eder. Canlı Cloudflare işlemi, deploy, migration ve APK yapılmadı.

## Yönetim yüzeyi

| Yol | Yöntem veya arayüz |
| --- | --- |
| `/admin/`, `/admin/members/`, `/admin/roles/`, `/admin/support-archive/` | Yönetim sayfaları |
| `/admin/api/blocked-support`, `/admin/api/contact-support` | GET, POST |
| `/admin/api/flash-message` | GET, POST, DELETE |
| `/admin/api/parking-accuracy-reports` | GET, PATCH, PUT, DELETE |
| `/admin/api/reports` | GET, DELETE |
| `/admin/api/users` | GET, POST |
| `/api/admin/applications` | GET, PATCH, DELETE |
| `/api/admin/issue-access` | POST |
| `/api/admin/parking-accuracy-reports` | GET, PATCH, PUT, DELETE |
| `/yonetim.html`, `/yonetim` | Eski işletme paneli. Applications ve issue-access çağırır |
| `/parking-report-admin.html`, `/parking-report-admin` | Eski rapor inceleme paneli. `/admin/api/parking-accuracy-reports` çağırır |
| `/staff/`, `/staff/capabilities/`, `/staff/parking-reports/`, `/staff/permissions/`, `/staff/tasks/` | Personel sayfaları, Supabase oturumu ve rol/işlem denetimi |
| `/api/staff/capability`, `/api/staff/parking-reports`, `/api/staff/tasks` | Sırasıyla GET, GET/PATCH ve GET/POST. Doğrulanmış kullanıcı ve işlem izni |
| `/api/ispark-upload` | Ayrı makine yükleme yüzeyi. POST, kendi yükleme kimliği. Yönetim Access ilkesine eklenmez |

## Cloudflare panelinde gerekli işlemler

1. Mevcut **ROTAPARK STAGING ADMIN** uygulamasında yeni hostun doğrulanmış `/admin` ve `/admin/*` kayıtlarını ve ilkeleri koruyun. Aynı Access uygulamasına yalnız yeni host için `/api/admin`, `/api/admin/*`, `/yonetim`, `/yonetim.html`, `/parking-report-admin` ve `/parking-report-admin.html` hedeflerini ekleyin. Uzantısız yolların slash biçimi canlı yönlendirme zincirinde kullanılıyorsa o kesin yolu da kapsayın. Ayrı Access uygulaması oluşturmak, aynı host için mevcut tek AUD eşlemesiyle çakışabilir. `/staff/*`, `/api/staff/*` veya bütün `/api/*` üzerine bu yönetici ilkesini uygulamayın. Personel yetkileri mevcut Supabase kapılarında kalır.
2. Zero Trust takım alan adını ve aynı Access uygulamasının AUD değerini panelden alın. API, AUD'nin 64 karakterli olduğunu doğruladı. Takım organizasyon ayrıntısı mevcut API yetkisine 403 verdi. **Bu değerleri paylaşmak gerekmez.** Yalnız STAGING projesinin özel hostu sunacak deployment ortamında, erişim bağı zaten varsa koruyarak doğrulayın. `SHIELD_ACCESS_ISSUER` tam `https://<takim>.cloudflareaccess.com` biçiminde olmalıdır. `SHIELD_ACCESS_AUD_BY_HOST` mevcut JSON'a `"staging.rotapark.com.tr": "<ROTAPARK STAGING ADMIN AUD>"` eşleşmesini eklemelidir. Eski STAGING eşleşmesi korunur. Yeni eşleşme wildcard veya preview host kapsamaz. Çalışan kaynak sürümünün bu değişkenleri kullandığı doğrulanmadan yalnız değişken eklemek yeterli olmaz.
3. **Aktivasyon beklesin.** Canlı özel hostun sunacağı STAGING kaynak sürümü iki middleware ağacını içerdiğinde ve ESB kapsam teyidi tamamlandığında Pages custom domain adımına dönün. Yalnız staging DNS kaydını doğrulayın. Sertifika aktif olduktan sonra mevcut admin yolları, eski panel yolları ve ters API ağacında anonim challenge, doğru Access ve yetersiz uygulama rolü, doğru Access ve yetkili rol ile staff moderatör akışını ayrı doğrulayın.

## Canlı sürüm farkı

Pages API kanonik dağıtımı PARKIQ `9bfd1191dff9553cc02c57c40b866200e1b3063e`, son preview'ı `919d077e5bd19559763bf1107a09ae2914d7634a` gösteriyor. Kanonik ağaçta üç `/api/admin/*` handler'ı var. İki Access `_middleware.js` dosyası, üç staff API handler'ı ve stabilizasyon dalındaki host/AUD doğrulaması kanonik yönetim ağacında bulunmuyor. Önceki canlı 401, kaynak dalındaki JWT doğrulayıcısının çalıştığını kanıtlamaz. Yeni adres aynı kanonik deploy'u seçerse bu sürüm farkı devam eder. Pages'te varsayılan ve preview yapılandırması ayrıdır. Bu amaçla mevcut backend ve DB bağları değiştirilmemelidir.

Kaynak fixture'larında eski ve yeni STAGING hostları aynı Access uygulaması AUD'siyle iki middleware ağacında kabul edildi. Eksik ve farklı AUD reddedildi. Preview başka host başlığı kullanarak erişemedi. Gerçek Cloudflare JWT ve canlı personel oturumu test edilmedi. Staff API yetki testleri doğrulanmış kullanıcı, reddedilen ve iptal edilen yetki ile destek okuma+yanıtlama ve park raporu işlem kontrollerini kapsar.

ESB taslağı ayrıca hazırlandı ve gönderilmedi. Kullanıcının yeni host için ayrı kayıt görmemesi ile 067-01 kararının hükmü ve güncel uygulaması ayrı hususlardır. [ESB](https://www.esb.org.tr/sss/) [Cloudflare Access uygulama yolu eşleşmesi](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/app-paths/)
