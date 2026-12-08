# Kanonik STAGING sınırlı test paketi

28 Kasım 2026. Kaynak `7e22ca0` üzerine STAGING bildirim arayüzü kapısı eklenmiştir. Paketin tam commit SHA’sı ve dosya özetleri manifestte yer alır.

## Karar

Bildirimler kapalıyken sınırlı STAGING testi teknik olarak mümkün. Bildirimler kapalı olduğu için park, üyelik, topluluk kaydı, rota veya ses hizmeti devre dışı kalmaz. API izolasyonu topluluk kaydını sürdürür. Arayüz yalnız sunucu push kabiliyeti bildirdiğinde abonelik kontrolünü gösterir.

Bu hazırlık tek başına kanonik dağıtım onayı değildir. Önce kesin hedef ve geri dönüş dağıtımı, Access yolları, yetkili STAGING test hesabı ve yayın yolunun izolasyonu doğrulanır. Yeni alan adı henüz aktive edilmediği için ilk kabul eski STAGING adresiyle sınırlandırılır. Nihai bildirim yayını için **ayrı STAGING Queue, DLQ, Worker ve VAPID** zorunlu. FCM test altyapısı kendi kullanımında kalır.

## Dağıtım öncesi

1. Yalnız `rotapark-staging` projesinin kendi Production ortamını hedefleyin. Kanonik `9bfd1191dff9553cc02c57c40b866200e1b3063e` ve geri dönüş kimliği `c7b50ad5-1e7f-4b14-b149-ae5df7e49822` API üzerinden görüldü. İşlem anında tekrar teyit edin ve önceki dağıtımın geri dönüş listesinde olduğundan emin olun.
2. `DB` yalnız `rotapark-staging-db` (`514124c2-d25e-4d22-ad7e-606bda08bc95`), KV yalnız STAGING namespace olmalı. Issuer/AUD, iki Azure Secret ve Supabase değişken adları API’de mevcut. Azure çağrısı kullanıcı tarafından doğrudan üretildi ve çözüldü. Secret değerleri ve Cloudflare üzerinden gerçek sentez bu kanıtın dışında.
3. STAGING Admin Access kapsamı, iki yönetim API ağacı ve yetkili test kullanıcısının Supabase rolü teyit edilmeli. Eski işletme ortak token bağı adayda kaldırıldı. Bir canlı yetki reddi veya istemci oturum sorunu halinde testi durdurun.
4. Supabase allowlist’i kullanıcı tarafından panelde kaydedildi ve aday sabit dönüş URL’si kullanıyor. Gerçek OTP/OAuth ve yönetim oturumunun uçtan uca kabulü açık. Özel host DNS/TLS/Access ve ESB kapsam teyidi, ayrı aktivasyon öncesi kapıdır.
5. Arşivdeki `public/` dizini statik köktür. `functions/` aynı Pages dağıtımına dahil edilmelidir. Bildirim kuyruğu, FCM, Production VAPID veya Production Worker bağlantısı eklenmez. Dağıtımı tetikleyen eski Git entegrasyonuyla yarışmayacak yöntem ayrıca doğrulanır.

## Sınırlı kabul ve geri dönüş

Sadece STAGING test hesabı ve sentetik konum kullanın. Sırayla park kartları, topluluk raporunun kaydedilmesi ve push işi oluşmaması, OTP/OAuth dönüşü, yönetim API’lerinde anonim ve yetkisiz ret, araç/yaya rota ve iki navigasyon oturumu, ardından tek kısa Azure sentezi kontrol edilir. TTS için HTTP 200 ve çözümlenen ses ölçülür. Fiziksel ses çıkışı cihazda doğrulanır. STAGING’de push abonelik düğmesi görünmemeli.

Güvenlik kontrolü beklenmedik izin verirse veya temel işlevler bozulursa kanonik STAGING’de durun. Cloudflare Pages dağıtım listesinden yalnız `c7b50ad5-1e7f-4b14-b149-ae5df7e49822` kimlikli `9bfd1191` dağıtımına dönün. API üzerinden kanonik kimliği ve erişim retlerini yeniden doğrulayın. Kod geri dönüşü D1 verisini, Access/DNS veya proje değişkenlerini geri almaz. Eski sürüm adayın JWT katmanını içermediği için Access kurallarını koruyun ve özel alan adı aktivasyonunu ayrı değerlendirin.

## Özel kaynak yedeği

Cloudflare hesabındaki yedi Pages projesi arasında özel kaynak deposuna bağlı proje görünmedi. GitHub özel depo ve uzak dal `d50ee64` doğrulandı. Adaydaki tetikleyici dosyaları yerel olarak incelendi. İki mevcut kimlik bilgisiyle GitHub Pages ve webhook sorgularının HTTP 403 dönmesi nedeniyle harici push tetikleyicileri dışlanamadı. Uzak push yapılmadı. Tam geçmişli yerel Git bundle hazırlanır.
