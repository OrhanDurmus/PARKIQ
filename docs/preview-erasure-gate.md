# Preview D1 imha kapısı

Kapsam: yalnız `staging-rotapark-unified.rotapark-staging.pages.dev`. Cloudflare Pages korunan sayfalara ve API isteklerine girmeden birincil D1 imha defterini ve Supabase Preview tanığını karşılaştırır. Başvuru ve takip formu artık aynı kökten korunan API’yi kullanır. Geçerli tanık mevcut oturum/rol denetiminin yerine geçmez. Kapanış her zaman 503/no-store, gerekçe veya kimlik yanıtla verilmez.

Başarılı eşitleme en fazla dört dakika yaşında olmalı; eski, eksik, bozuk, değişmiş, bekleyen, fazla veya eşleşmeyen kayıt ve tanık ağ hatası erişimi durdurur. Karşılaştırma 1–500 kayıt ile sınırlıdır; güvenli boş kanıt modeli henüz yok. Saklama süresi sonuna gelen digest için zamanlayıcının eşitlemesi beklenir; aradaki uyuşmazlık güvenli biçimde kapanır.

Bu kapı yalnız güncel Pages Preview alan adını kapsar. Başka dağıtım adresleri ve doğrudan Supabase Auth, REST, Storage ve Realtime trafiği bu Pages middleware’inden geçmez. İki sağlayıcının birlikte eski bir noktaya döndürülmesi, yönetilen restore, doğrudan Storage ve önceden açılmış Realtime kanalları ayrıca yalıtılmadan yayın kabulü verilmez. Çalışan Preview üzerine restore yapmayın. 7 günlük otomatik sonuçlandırma bu kapıdan ayrıdır.

`node --test tests/preview-erasure-gate.test.mjs` SQLite üzerinde olumsuz/olumlu koşulları gerçek giriş noktasına enjekte eder; canlı D1 veya Supabase verisini değiştirmez.
