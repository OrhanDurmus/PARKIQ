# ROTAPARK Preview geri yükleme kontrolü

16 Aralık 2026 • Başlangıç 06da0a2 • Gerçek hesaplar kapalı

Preview D1 üzerinde rp_preview_erasure_log kuruldu. Önceki tek sentetik kanıt ve 64 karakterlik hesap özeti eşitlendi. Başlangıç zamanı geçmiş kayıt için tamamlanma zamanından alındı. Başvuru numarası ve zamanlar dışında ham kimlik tutulmuyor. SHA-256 özeti anonim kabul edilmemeli.

Pages silme yolu son Supabase çağrısından önce D1 kaydı ister. Bekleyen kayıt tamamlanmış imha kanıtı sayılmaz. Yeni sentetik istek en eski 25 bekleyen kaydı kontrol eder. Onay kaybında yetkili RPC eşleşen kanıt ve geri dönüş engelini doğrular. 30 gününü dolduran özetlerin kaldırılması bu çağrıya bağlıdır. Kanıtlar korunur. Doğrudan servis rolü RPC çağrıları Pages denetiminden geçmez.

## Kanıt

- node --test tests/erasure-retry.mjs sonucunda üç test geçti. D1 yerine yerel SQLite ve Supabase yerine test yanıtları kullanıldı.
- ops/preview/restore-auth-rollback.sql gerçek Preview Auth tablolarında geçti. Silinecek ve korunacak iki sentetik hesap, oturum, yenileme belirteci ve kimlik kullanıldı. ROLLBACK sonrası işaretli hesap sayısı sıfır. Önceki bir kanıt ve bir engel kaldı.
- Preview doğrulama RPC sonucu doğru kanıtta verified ve rastgele makbuzda unknown. anon ve authenticated çalıştırma hakkı yok.

## Açık teknik engeller

Tek aktif ücretsiz Supabase projesi var. Proje üzerine geri yükleme yapılmadı. İşlem içi deneme tam proje geri yüklemesi sayılmaz. D1 kaydı ve Supabase birlikte eski tarihe döndürülmemeli. Harici güncellik kanıtı olmadan erişim açılmamalı. D1 ve Supabase farklarını kullanıcı trafiğinden bağımsız uzlaştırma, açılış öncesi zorunlu engel ve tam izole geri yükleme bekliyor. Canlı Pages üzerinden bu sürümle uçtan uca silme doğrulanmadı.
