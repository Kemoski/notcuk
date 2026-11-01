-- Akşam özeti varsayılan olarak 21:00'de açık (kullanıcı kararı). Mevcut kurulumlar için tek seferlik.
UPDATE `settings` SET `evening_summary_time` = '21:00' WHERE `evening_summary_time` IS NULL;
