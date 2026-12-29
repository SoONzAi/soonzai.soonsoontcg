-- v04: pictures from TCGdex for cards TCGplayer (v05) cannot match, and corrections for pictures of the wrong card.
-- Run in the Supabase SQL editor (owner). Each line only touches the card if it still has the picture shown (none, or the old wrong one).
-- 33 cards get a picture; 0 wrong pictures are replaced. Every address was checked to load. The newest Mega sets are left out (TCGdex files there are misnumbered).
begin;

-- A. cards with no picture
update public.cards set images = array['https://assets.tcgdex.net/ja/S/S12a/247/high.webp'] where id = '18050c04-0aab-4b69-bf84-025e5ddcbd7e' and coalesce(array_length(images,1),0) = 0; -- FRIENDS OF SINNOH 247/172
update public.cards set images = array['https://assets.tcgdex.net/ja/SM/SM11/054/high.webp'] where id = 'b8afd9c7-60b0-4880-9f31-b5256c5455b0' and coalesce(array_length(images,1),0) = 0; -- MEGA SABLEYE & TYRANITAR GX 054/094
update public.cards set images = array['https://assets.tcgdex.net/en/hgss/hgss3/10/high.webp'] where id = '336d594d-81bc-4ba8-93e3-c0fc8e0a0160' and coalesce(array_length(images,1),0) = 0; -- UMBREON & DARKRAI 010/031
update public.cards set images = array['https://assets.tcgdex.net/ja/SM/SM8b/015/high.webp'] where id = '343c828d-bad9-4714-a05f-c38e8b88905e' and coalesce(array_length(images,1),0) = 0; -- HEAT ROTOM EX 015/076
update public.cards set images = array['https://assets.tcgdex.net/en/base/basep/1/high.webp'] where id = 'c06a8796-8433-4ed3-a3f5-f66c7412bd03' and coalesce(array_length(images,1),0) = 0; -- PIKACHU COLLECTION 001/028
update public.cards set images = array['https://assets.tcgdex.net/ja/SM/SM10/007/high.webp'] where id = '71eb6a41-6be4-49d1-8c73-58332f195c7c' and coalesce(array_length(images,1),0) = 0; -- CHARIZARD & RESHIRAM GX 007/095
update public.cards set images = array['https://assets.tcgdex.net/ja/SM/SM12a/188/high.webp'] where id = 'b33a32c5-aa04-47c0-95e1-e3c072c798f6' and coalesce(array_length(images,1),0) = 0; -- EEVEE GX 188/173
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV2a/205/high.webp'] where id = '43b30c26-9003-48c8-863a-405be8345212' and coalesce(array_length(images,1),0) = 0; -- MEW EX 205/165
update public.cards set images = array['https://assets.tcgdex.net/en/sv/sv03.5/203/high.webp'] where id = 'efb06379-67e2-4627-a1fb-76e81c570dda' and coalesce(array_length(images,1),0) = 0; -- ERIKA'S INVITATION 203/165
update public.cards set images = array['https://assets.tcgdex.net/ja/SM/SM12a/016/high.webp'] where id = 'dfeaf7b9-7374-4a68-8d09-0f22c05d7554' and coalesce(array_length(images,1),0) = 0; -- RESHIRAM & CHARIZARD GX 016/173
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV8a/209/high.webp'] where id = 'e628c454-34f5-4097-889c-8302fb86a202' and coalesce(array_length(images,1),0) = 0; -- JOLTEON EX 209/187
update public.cards set images = array['https://assets.tcgdex.net/ja/SM/SM6a/003/high.webp'] where id = '6bd41165-181a-4f5f-aa48-e4cb702b6f4a' and coalesce(array_length(images,1),0) = 0; -- CHARIZARD 003/032
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV8a/217/high.webp'] where id = '2ecbcea5-0b3c-48e6-9d2f-db87f14c87ff' and coalesce(array_length(images,1),0) = 0; -- UMBREON EX 217/187
update public.cards set images = array['https://assets.tcgdex.net/en/base/base5/3/high.webp'] where id = '682d884f-c9b5-4f11-b0a8-cf0077a7bf55' and coalesce(array_length(images,1),0) = 0; -- BLASTOISE 003/032
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV2a/200/high.webp'] where id = 'c24e4a46-4d9f-404b-b282-a8d6478abeb4' and coalesce(array_length(images,1),0) = 0; -- VENUSAUR EX 200/165
update public.cards set images = array['https://assets.tcgdex.net/ja/SM/SM9/001/high.webp'] where id = '8778927d-4424-4b71-99c3-34fc267c0e39' and coalesce(array_length(images,1),0) = 0; -- VENUSAUR & CELEBI GX 001/095
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV2a/206/high.webp'] where id = 'bfe9aa0d-7b69-4064-96ab-4067659e7550' and coalesce(array_length(images,1),0) = 0; -- ERIKA'S INVITATION 206/165
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV9a/071/high.webp'] where id = '3e3fb23e-ef50-4eec-bf15-e1e90dbf4c40' and coalesce(array_length(images,1),0) = 0; -- MISTY'S PSYDUCK 071/063
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV2a/208/high.webp'] where id = 'cd420a00-0d6b-4085-b278-aa23f7637ab4' and coalesce(array_length(images,1),0) = 0; -- MEW EX 208/165
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV8a/205/high.webp'] where id = '7b3dee04-b72e-4ec7-b5a2-d1e47737a44f' and coalesce(array_length(images,1),0) = 0; -- VAPOREON EX 205/187
update public.cards set images = array['https://assets.tcgdex.net/ja/S/S6K/004/high.webp'] where id = '580faf99-0d26-4dd1-8edd-00ba757747fc' and coalesce(array_length(images,1),0) = 0; -- CELEBI VMAX 004/070
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV8a/220/high.webp'] where id = '843e682c-277f-4840-b3be-cc1776e16f4f' and coalesce(array_length(images,1),0) = 0; -- GHOLDENGO EX 220/187
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV2a/167/high.webp'] where id = 'ea4f5260-0325-461e-a7ef-e08f77a6a419' and coalesce(array_length(images,1),0) = 0; -- IVYSAUR 167/165
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV8a/222/high.webp'] where id = '4840b1ad-9eb8-4a70-b1bc-0c70f17cef3b' and coalesce(array_length(images,1),0) = 0; -- RAGING BOLT EX 222/187
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV8a/224/high.webp'] where id = '09e54519-1d51-4a62-a5f0-15e3744a43c0' and coalesce(array_length(images,1),0) = 0; -- EEVEE EX 224/187
update public.cards set images = array['https://assets.tcgdex.net/en/base/basep/1/high.webp'] where id = '79ea80f7-3b4c-4567-94cb-fd603d52f5f9' and coalesce(array_length(images,1),0) = 0; -- PIKACHU 001/SV-P
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV8a/212/high.webp'] where id = 'c180949a-13fb-4efb-9506-9a703b5a3365' and coalesce(array_length(images,1),0) = 0; -- SYLVEON EX 212/187
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV6/110/high.webp'] where id = '9fa6d2dc-9550-4834-82ff-8a5f354d63e9' and coalesce(array_length(images,1),0) = 0; -- OKIDOGI 110/101
update public.cards set images = array['https://assets.tcgdex.net/ja/S/S10D/075/high.webp'] where id = 'd6128835-a375-497b-b0f9-d3bda7cbb3b4' and coalesce(array_length(images,1),0) = 0; -- ORIGIN DIALGA V 075/067
update public.cards set images = array['https://assets.tcgdex.net/ja/SV/SV2a/004/high.webp'] where id = '435b3dd1-4edc-4b51-8bfc-d41c34a43b8d' and coalesce(array_length(images,1),0) = 0; -- CHARMANDER 004/018
update public.cards set images = array['https://assets.tcgdex.net/en/neo/neo2/31/high.webp'] where id = '3c9291e2-1212-4f98-9a93-979d255b545c' and coalesce(array_length(images,1),0) = 0; -- TYRANITAR V 031/053
update public.cards set images = array['https://assets.tcgdex.net/en/neo/neo2/31/high.webp'] where id = 'dfe56dd5-605b-47ec-85ee-f42a6a7dad5a' and coalesce(array_length(images,1),0) = 0; -- TYRANITAR V 031/053
update public.cards set images = array['https://assets.tcgdex.net/ja/SM/SM12a/102/high.webp'] where id = '53aaf652-4883-4fa2-b2de-3eaf1e8ece57' and coalesce(array_length(images,1),0) = 0; -- MOLTRES & ZAPDOS & ARTICUNO GX 102/173

-- B. wrong picture replaced

commit;
