-- Original SNS starter lessons, saved as drafts for the owner to review before publishing.
INSERT INTO "course" ("slug","stage","title_en","title_id","description_en","description_id") VALUES
('japanese-foundation','foundation','Japanese Foundation','Dasar Bahasa Jepang','Kana, pronunciation and basic writing.','Kana, pelafalan, dan dasar penulisan.') ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "module" ("course_id","slug","title_en","title_id")
SELECT "id",'hiragana-basics','Hiragana basics','Dasar hiragana' FROM "course" WHERE "slug"='japanese-foundation' ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "learning_reference" ("title","publisher","source_type","url","accessed_on","notes","verification")
SELECT 'HIRAGANA/KATAKANA Memory Hint','The Japan Foundation Japanese-Language Institute, Kansai','website','https://www.jpf.go.jp/j/kansai/clip/kanamemoryhint/','2026-12-17','Describes the Japan Foundation apps for memorising kana with picture hints and audio, available in English and Indonesian.','verified'
WHERE NOT EXISTS (SELECT 1 FROM "learning_reference" WHERE "url"='https://www.jpf.go.jp/j/kansai/clip/kanamemoryhint/');
--> statement-breakpoint
INSERT INTO "learning_reference" ("title","publisher","source_type","url","accessed_on","notes","verification")
SELECT 'Hiragana Chart','Japan Information and Culture Center, Embassy of Japan in Washington, DC','publication','https://www.us.emb-japan.go.jp/jicc/doc/Library/JICC_Hiragana%20Chart.pdf','2026-12-17','Chart of hiragana with romanised readings.','verified'
WHERE NOT EXISTS (SELECT 1 FROM "learning_reference" WHERE "url"='https://www.us.emb-japan.go.jp/jicc/doc/Library/JICC_Hiragana%20Chart.pdf');
--> statement-breakpoint
INSERT INTO "lesson" ("module_id","slug","title_en","title_id","position","estimated_minutes")
SELECT "id",'hiragana-vowels','Hiragana 1: the five vowels','Hiragana 1: lima vokal',1,25 FROM "module" WHERE "slug"='hiragana-basics' ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'explanation','{"textEn":"Japanese has five vowels, always in this order: a, i, u, e, o. Each hiragana character stands for one sound beat, and each vowel keeps the same sound in every word.\nLearn the shape and the sound together: look, say it aloud, then write it.","textId":"Bahasa Jepang punya lima vokal, selalu berurutan: a, i, u, e, o. Setiap huruf hiragana mewakili satu ketukan bunyi, dan bunyi vokalnya tetap sama di setiap kata.\nPelajari bentuk dan bunyinya sekaligus: lihat, ucapkan keras, lalu tulis."}'::jsonb,0 FROM "lesson" WHERE "slug"='hiragana-vowels';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'kana','{"items":[{"kana":"あ","romaji":"a","noteEn":"","noteId":""},{"kana":"い","romaji":"i","noteEn":"","noteId":""},{"kana":"う","romaji":"u","noteEn":"lips flat, not rounded","noteId":"bibir datar, tidak dimonyongkan"},{"kana":"え","romaji":"e","noteEn":"like é","noteId":"seperti é pada \"sate\""},{"kana":"お","romaji":"o","noteEn":"","noteId":""}]}'::jsonb,1 FROM "lesson" WHERE "slug"='hiragana-vowels';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'vocabulary','{"items":[{"japanese":"あい","reading":"ai","meaningEn":"love","meaningId":"cinta"},{"japanese":"いえ","reading":"ie","meaningEn":"house","meaningId":"rumah"},{"japanese":"うえ","reading":"ue","meaningEn":"above","meaningId":"atas"},{"japanese":"あお","reading":"ao","meaningEn":"blue","meaningId":"biru"}]}'::jsonb,2 FROM "lesson" WHERE "slug"='hiragana-vowels';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'note','{"textEn":"Hiragana stroke order matters. Copy each character from a stroke-order chart, top to bottom and left to right, at least ten times.","textId":"Urutan goresan hiragana itu penting. Salin setiap huruf dari bagan urutan goresan, dari atas ke bawah dan kiri ke kanan, minimal sepuluh kali."}'::jsonb,3 FROM "lesson" WHERE "slug"='hiragana-vowels';
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jlpt_n4' FROM "lesson" WHERE "slug"='hiragana-vowels' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jft_a2' FROM "lesson" WHERE "slug"='hiragana-vowels' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'ssw_food' FROM "lesson" WHERE "slug"='hiragana-vowels' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_reference" ("lesson_id","reference_id") SELECT l."id", r."id" FROM "lesson" l, "learning_reference" r
WHERE l."slug"='hiragana-vowels' AND r."url" IN ('https://www.jpf.go.jp/j/kansai/clip/kanamemoryhint/','https://www.us.emb-japan.go.jp/jicc/doc/Library/JICC_Hiragana%20Chart.pdf') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson" ("module_id","slug","title_en","title_id","position","estimated_minutes")
SELECT "id",'hiragana-k','Hiragana 2: the K row','Hiragana 2: baris K',2,25 FROM "module" WHERE "slug"='hiragana-basics' ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'explanation','{"textEn":"The K row joins the consonant k to the five vowels.","textId":"Baris K menggabungkan konsonan k dengan lima vokal."}'::jsonb,0 FROM "lesson" WHERE "slug"='hiragana-k';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'kana','{"items":[{"kana":"か","romaji":"ka","noteEn":"","noteId":""},{"kana":"き","romaji":"ki","noteEn":"","noteId":""},{"kana":"く","romaji":"ku","noteEn":"","noteId":""},{"kana":"け","romaji":"ke","noteEn":"","noteId":""},{"kana":"こ","romaji":"ko","noteEn":"","noteId":""}]}'::jsonb,1 FROM "lesson" WHERE "slug"='hiragana-k';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'vocabulary','{"items":[{"japanese":"かお","reading":"kao","meaningEn":"face","meaningId":"wajah"},{"japanese":"えき","reading":"eki","meaningEn":"station","meaningId":"stasiun"},{"japanese":"こえ","reading":"koe","meaningEn":"voice","meaningId":"suara"},{"japanese":"いけ","reading":"ike","meaningEn":"pond","meaningId":"kolam"}]}'::jsonb,2 FROM "lesson" WHERE "slug"='hiragana-k';
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jlpt_n4' FROM "lesson" WHERE "slug"='hiragana-k' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jft_a2' FROM "lesson" WHERE "slug"='hiragana-k' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'ssw_food' FROM "lesson" WHERE "slug"='hiragana-k' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_reference" ("lesson_id","reference_id") SELECT l."id", r."id" FROM "lesson" l, "learning_reference" r
WHERE l."slug"='hiragana-k' AND r."url" IN ('https://www.jpf.go.jp/j/kansai/clip/kanamemoryhint/','https://www.us.emb-japan.go.jp/jicc/doc/Library/JICC_Hiragana%20Chart.pdf') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_prerequisite" ("lesson_id","prerequisite_id") SELECT a."id", b."id" FROM "lesson" a, "lesson" b
WHERE a."slug"='hiragana-k' AND b."slug"='hiragana-vowels' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson" ("module_id","slug","title_en","title_id","position","estimated_minutes")
SELECT "id",'hiragana-s','Hiragana 3: the S row','Hiragana 3: baris S',3,25 FROM "module" WHERE "slug"='hiragana-basics' ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'explanation','{"textEn":"The S row has one exception: し is read shi, not si.","textId":"Baris S punya satu pengecualian: し dibaca shi, bukan si."}'::jsonb,0 FROM "lesson" WHERE "slug"='hiragana-s';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'kana','{"items":[{"kana":"さ","romaji":"sa","noteEn":"","noteId":""},{"kana":"し","romaji":"shi","noteEn":"not si","noteId":"bukan si"},{"kana":"す","romaji":"su","noteEn":"","noteId":""},{"kana":"せ","romaji":"se","noteEn":"","noteId":""},{"kana":"そ","romaji":"so","noteEn":"","noteId":""}]}'::jsonb,1 FROM "lesson" WHERE "slug"='hiragana-s';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'vocabulary','{"items":[{"japanese":"すし","reading":"sushi","meaningEn":"sushi","meaningId":"sushi"},{"japanese":"あさ","reading":"asa","meaningEn":"morning","meaningId":"pagi"},{"japanese":"しお","reading":"shio","meaningEn":"salt","meaningId":"garam"},{"japanese":"いす","reading":"isu","meaningEn":"chair","meaningId":"kursi"}]}'::jsonb,2 FROM "lesson" WHERE "slug"='hiragana-s';
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jlpt_n4' FROM "lesson" WHERE "slug"='hiragana-s' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jft_a2' FROM "lesson" WHERE "slug"='hiragana-s' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'ssw_food' FROM "lesson" WHERE "slug"='hiragana-s' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_reference" ("lesson_id","reference_id") SELECT l."id", r."id" FROM "lesson" l, "learning_reference" r
WHERE l."slug"='hiragana-s' AND r."url" IN ('https://www.jpf.go.jp/j/kansai/clip/kanamemoryhint/','https://www.us.emb-japan.go.jp/jicc/doc/Library/JICC_Hiragana%20Chart.pdf') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_prerequisite" ("lesson_id","prerequisite_id") SELECT a."id", b."id" FROM "lesson" a, "lesson" b
WHERE a."slug"='hiragana-s' AND b."slug"='hiragana-k' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson" ("module_id","slug","title_en","title_id","position","estimated_minutes")
SELECT "id",'hiragana-t','Hiragana 4: the T row','Hiragana 4: baris T',4,25 FROM "module" WHERE "slug"='hiragana-basics' ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'explanation','{"textEn":"The T row has two exceptions: ち is read chi and つ is read tsu.","textId":"Baris T punya dua pengecualian: ち dibaca chi dan つ dibaca tsu."}'::jsonb,0 FROM "lesson" WHERE "slug"='hiragana-t';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'kana','{"items":[{"kana":"た","romaji":"ta","noteEn":"","noteId":""},{"kana":"ち","romaji":"chi","noteEn":"not ti","noteId":"bukan ti"},{"kana":"つ","romaji":"tsu","noteEn":"not tu","noteId":"bukan tu"},{"kana":"て","romaji":"te","noteEn":"","noteId":""},{"kana":"と","romaji":"to","noteEn":"","noteId":""}]}'::jsonb,1 FROM "lesson" WHERE "slug"='hiragana-t';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'vocabulary','{"items":[{"japanese":"て","reading":"te","meaningEn":"hand","meaningId":"tangan"},{"japanese":"くつ","reading":"kutsu","meaningEn":"shoes","meaningId":"sepatu"},{"japanese":"した","reading":"shita","meaningEn":"below","meaningId":"bawah"},{"japanese":"つくえ","reading":"tsukue","meaningEn":"desk","meaningId":"meja"}]}'::jsonb,2 FROM "lesson" WHERE "slug"='hiragana-t';
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jlpt_n4' FROM "lesson" WHERE "slug"='hiragana-t' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jft_a2' FROM "lesson" WHERE "slug"='hiragana-t' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'ssw_food' FROM "lesson" WHERE "slug"='hiragana-t' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_reference" ("lesson_id","reference_id") SELECT l."id", r."id" FROM "lesson" l, "learning_reference" r
WHERE l."slug"='hiragana-t' AND r."url" IN ('https://www.jpf.go.jp/j/kansai/clip/kanamemoryhint/','https://www.us.emb-japan.go.jp/jicc/doc/Library/JICC_Hiragana%20Chart.pdf') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_prerequisite" ("lesson_id","prerequisite_id") SELECT a."id", b."id" FROM "lesson" a, "lesson" b
WHERE a."slug"='hiragana-t' AND b."slug"='hiragana-s' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson" ("module_id","slug","title_en","title_id","position","estimated_minutes")
SELECT "id",'hiragana-n','Hiragana 5: the N row','Hiragana 5: baris N',5,25 FROM "module" WHERE "slug"='hiragana-basics' ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'explanation','{"textEn":"The N row joins the consonant n to the five vowels. ね and れ, and ぬ and め, look alike; you will meet れ and め later, so notice the loops now.","textId":"Baris N menggabungkan konsonan n dengan lima vokal. ね mirip れ, dan ぬ mirip め; れ dan め dipelajari nanti, jadi perhatikan lingkarannya sejak sekarang."}'::jsonb,0 FROM "lesson" WHERE "slug"='hiragana-n';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'kana','{"items":[{"kana":"な","romaji":"na","noteEn":"","noteId":""},{"kana":"に","romaji":"ni","noteEn":"","noteId":""},{"kana":"ぬ","romaji":"nu","noteEn":"","noteId":""},{"kana":"ね","romaji":"ne","noteEn":"","noteId":""},{"kana":"の","romaji":"no","noteEn":"","noteId":""}]}'::jsonb,1 FROM "lesson" WHERE "slug"='hiragana-n';
--> statement-breakpoint
INSERT INTO "learning_content" ("lesson_id","kind","body","position")
SELECT "id",'vocabulary','{"items":[{"japanese":"いぬ","reading":"inu","meaningEn":"dog","meaningId":"anjing"},{"japanese":"ねこ","reading":"neko","meaningEn":"cat","meaningId":"kucing"},{"japanese":"さかな","reading":"sakana","meaningEn":"fish","meaningId":"ikan"},{"japanese":"にく","reading":"niku","meaningEn":"meat","meaningId":"daging"}]}'::jsonb,2 FROM "lesson" WHERE "slug"='hiragana-n';
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jlpt_n4' FROM "lesson" WHERE "slug"='hiragana-n' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'jft_a2' FROM "lesson" WHERE "slug"='hiragana-n' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_track" ("lesson_id","track") SELECT "id",'ssw_food' FROM "lesson" WHERE "slug"='hiragana-n' ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_reference" ("lesson_id","reference_id") SELECT l."id", r."id" FROM "lesson" l, "learning_reference" r
WHERE l."slug"='hiragana-n' AND r."url" IN ('https://www.jpf.go.jp/j/kansai/clip/kanamemoryhint/','https://www.us.emb-japan.go.jp/jicc/doc/Library/JICC_Hiragana%20Chart.pdf') ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO "lesson_prerequisite" ("lesson_id","prerequisite_id") SELECT a."id", b."id" FROM "lesson" a, "lesson" b
WHERE a."slug"='hiragana-n' AND b."slug"='hiragana-t' ON CONFLICT DO NOTHING;
