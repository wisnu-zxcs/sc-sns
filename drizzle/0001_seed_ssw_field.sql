-- Reference data: the first SSW occupational field (spec §13).
INSERT INTO "ssw_field" ("code", "name_ja", "name_en", "name_id")
VALUES ('food_manufacturing', '飲食料品製造業', 'Food and Beverage Manufacturing', 'Industri Pengolahan Makanan dan Minuman')
ON CONFLICT ("code") DO NOTHING;
