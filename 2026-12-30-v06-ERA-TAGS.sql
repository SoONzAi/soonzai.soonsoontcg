-- v06: era tags (Vintage = to e-Series, Mid-Era = ADV to XY, Modern = Sun & Moon onwards), from each set's release date.
-- Run in the Supabase SQL editor (owner). Only cards whose tag changes are listed.
-- 238 cards change: Modern -> Vintage: 135, Modern -> Mid-Era: 90, Vintage -> Mid-Era: 13.
begin;
update public.cards set era = 'Vintage' where id = 'cafb07a3-6478-4d8d-8e9a-11d972ba0147' and era is distinct from 'Vintage'; -- SHINING STEELIX | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '4f947a0b-ad2e-447d-b8a6-d0c9883f0a3b' and era is distinct from 'Mid-Era'; -- PIKACHU 20TH ANNIVERSARY PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '5b669ec0-16fa-4dcb-a255-894757d93671' and era is distinct from 'Vintage'; -- FLYING PIKACHU | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '39b5a176-5332-4890-a732-b3ce6ac68400' and era is distinct from 'Mid-Era'; -- MARIO PIKACHU FULL ART PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'fc83d177-d429-4611-8426-78286102c658' and era is distinct from 'Mid-Era'; -- LUIGI PIKACHU FULL ART PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '37888c0a-8c4b-46ec-aaa3-00ae544b98a1' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (MEGA CHARIZARD X) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'f446a2f6-5c00-43e4-a74a-5d200fd0e142' and era is distinct from 'Mid-Era'; -- TYRANITAR (DELTA SPECIES) | Ex Delta Species | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'ba366a8b-6ee7-41ac-ac78-206073a41b25' and era is distinct from 'Mid-Era'; -- TYRANITAR EX (91 FULL ART) | Ancient Origins | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'b88e8ad7-d2bc-4802-80ed-343ea952a881' and era is distinct from 'Vintage'; -- PUPITAR | Aquapolis | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '304e6796-efe8-418a-882b-407fe3eb9aba' and era is distinct from 'Vintage'; -- SNEASEL | Aquapolis | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '47bc1efe-f6b2-4879-926d-816ff902e4e9' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (CHARIZARD) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'ef151663-cb92-4967-a733-1bc264fb5a2f' and era is distinct from 'Vintage'; -- LARVITAR | Base Expansion Pack | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '62222823-fd47-44b1-86b4-635fcdb05384' and era is distinct from 'Vintage'; -- TYRANITAR | Base Expansion Pack | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '17f83c9f-41bd-41f7-92e9-587cc17bb56d' and era is distinct from 'Vintage'; -- ALAKAZAM | Base Set (Japanese) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'e2ad4d01-45f1-4936-be05-45785c3c6bc7' and era is distinct from 'Vintage'; -- CYNDAQUIL (105) | Expedition | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '2a7c1a49-d0e1-4cad-9056-493c09a6ed44' and era is distinct from 'Vintage'; -- TYRANITAR (H28) | Aquapolis | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '111f9b5b-94bf-4ff5-90a5-de1d5bdb3490' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (SHINY RAYQUAZA) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'e6d4ef4a-264e-48d3-a7ad-712b6e77fd3e' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (MEGA RAYQUAZA) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'c7885f83-df56-4586-8362-3a644223a8aa' and era is distinct from 'Mid-Era'; -- ROCKET'S SNEASEL (WINNER) | Best Of Game | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'dada78d5-8311-43c0-900b-04194f4d3de9' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (GYARADOS) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '90760ad4-0ba8-4c05-be53-fb794569634f' and era is distinct from 'Vintage'; -- MAGNETON | Base Set (Unlimited) | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'adf56406-ba77-4934-9f8c-b299bf51a4f7' and era is distinct from 'Mid-Era'; -- GARCHOMP | Beat Of The Frontier | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '3c2998ed-2b4f-46c4-9d9b-ebf7011f0a2a' and era is distinct from 'Mid-Era'; -- GARCHOMP | Dp-P Promos | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '1c9d5331-f44f-4df8-b5c1-f52a3faa7abf' and era is distinct from 'Mid-Era'; -- SHIFTRY EX | Ex Crystal Guardians (Japanese) | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'c93e55cf-e933-42e8-a49f-b8cfdf3cb8ca' and era is distinct from 'Vintage'; -- PUPITAR | Expedition | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '70511fa7-2882-4cb0-8dd1-f9eeeea5074a' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (MAGIKARP) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '23a08892-0e21-472a-87fe-44e9d733bf0d' and era is distinct from 'Mid-Era'; -- LUIGI PIKACHU PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '9d7bbd7b-36b1-48b5-a75e-db127bbd2266' and era is distinct from 'Vintage'; -- BLAINE (17) | Gym Challenge | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '0309ef11-6a0d-4df5-a7e1-fb234e861fbc' and era is distinct from 'Vintage'; -- ERIKA'S VILEPLUME | Gym Heroes | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '634567e5-ba96-4087-83ea-f4c9fa3867b2' and era is distinct from 'Vintage'; -- MISTY'S SEADRA | Gym Heroes | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '839d5be0-af51-4f32-8dc2-44b883468c37' and era is distinct from 'Vintage'; -- ROCKET'S SCYTHER | Gym Heroes | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '2db09968-8571-4dab-bfa9-db7fee595b46' and era is distinct from 'Vintage'; -- BRAIXEN | Legendary (Holo, Shine) Collection | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '025517c7-227d-4261-8070-4e6175f99ca1' and era is distinct from 'Vintage'; -- SHINING CELEBI | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '04cc0351-5b8e-4a2d-bb1c-e0bb18cbf93b' and era is distinct from 'Mid-Era'; -- RAYQUAZA | Dragon Selection | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '75f44668-e190-4064-b1d8-6be9638da01c' and era is distinct from 'Mid-Era'; -- KIRLIA (35) | Ex Ruby & Sapphire | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'bcc75ecd-6c04-41b4-b04e-1693cd867576' and era is distinct from 'Mid-Era'; -- MIGHTYENA (10) | Ex Ruby & Sapphire | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'e5d63b88-7ca9-405f-9cb8-78b60cbe0fdd' and era is distinct from 'Mid-Era'; -- LARVITAR (63) | Ex Team Rocket Returns | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'f886f51c-c443-4b2e-b541-074cee8ce3b0' and era is distinct from 'Mid-Era'; -- DIALGA | Galactic'S Conquest | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'b4beae4e-6c02-4aa9-aa1a-216237e58e5d' and era is distinct from 'Mid-Era'; -- MARIO PIKACHU PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '5f1f8704-133d-4adb-b472-d091c45f1921' and era is distinct from 'Mid-Era'; -- LATIOS | L-P Promotional Cards | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'a389fd39-8ed4-4f04-800a-bfa8c3917dd3' and era is distinct from 'Vintage'; -- MISTY'S POLIWRATH | Gym Heroes | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '33480297-becd-4c92-a077-30d8467467f6' and era is distinct from 'Vintage'; -- IGGLYBUFF | Neo Discovery | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '07628213-b0dd-4a50-8f7c-55c6a769f506' and era is distinct from 'Vintage'; -- FUCHSIA CITY GYM | Gym Challenge | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'a6ceb24b-0def-476f-a596-3314d90ad868' and era is distinct from 'Mid-Era'; -- TIMELESS CELEBI (JP 10TH MOVIE COMME | Diamond And Pearl Promos | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '7f0d897d-6fcc-4bca-8b25-b8e6e4001b99' and era is distinct from 'Vintage'; -- RAICHU | Base Set (Unlimited) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'bbbe47e3-8cf2-4d01-be5a-f914704c1e3e' and era is distinct from 'Vintage'; -- SAFFRON CITY GYM | Gym Challenge | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '817c20b5-779b-441f-a0d0-12da1c0c2805' and era is distinct from 'Vintage'; -- VERMILION CITY GYM | Gym Heroes | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '70b47ad2-bcf7-4dd5-9f81-94678669ac14' and era is distinct from 'Vintage'; -- PROFESSOR ELM | Neo Genesis | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'b78a1e24-dab5-4644-b9b6-5b2e2a999f07' and era is distinct from 'Vintage'; -- PIKACHU (1) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '265d37eb-423d-4324-afe7-91f6b9cc8ed2' and era is distinct from 'Vintage'; -- SHINING CELEBI | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '5044d3f3-4194-4c9c-a69a-938af5377a06' and era is distinct from 'Vintage'; -- TYRANITAR (66) | Expedition | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '86062a99-04d1-4c76-9ffa-fc996ac4557b' and era is distinct from 'Vintage'; -- TOGEPI | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'a97e6afc-a7cd-4acd-95da-f7d30dbbb5bc' and era is distinct from 'Vintage'; -- COMPUTER ERROR (ROCKET'S SECRET MACH | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '73993e85-e699-4553-bfe5-1ace40c8b670' and era is distinct from 'Vintage'; -- HITMONTOP | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'c9ee222a-faa7-4b2f-b3e7-1c0ed71b866a' and era is distinct from 'Mid-Era'; -- VULPIX | Ex Emerald | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'a122a241-a2b7-42b4-bcae-cdeac8c16c07' and era is distinct from 'Vintage'; -- VIRIDIAN CITY GYM | Gym Challenge | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'f2140dce-3530-435f-8876-d98ac2a47b5c' and era is distinct from 'Vintage'; -- MAGCARGO | Neo Revelation | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '915adf52-e6bb-4d45-af9e-28c1abb2d5c7' and era is distinct from 'Vintage'; -- ZAPDOS | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '4f0ce974-14e3-4c62-b17d-f92d76e0fca2' and era is distinct from 'Vintage'; -- MACHAMP | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'be2c5a99-6a8e-44dd-9f34-eacd0892fbf9' and era is distinct from 'Vintage'; -- SHINING RAICHU | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'eefe48a5-2863-4665-9e16-0104547d0d5a' and era is distinct from 'Mid-Era'; -- ELECTRIKE (53) | Ex Ruby & Sapphire | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '08ac498b-bcd0-4098-96e5-e1528e811fb3' and era is distinct from 'Vintage'; -- COOL PORYGON | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'c5774336-b663-44dc-845f-46e2a18cf562' and era is distinct from 'Vintage'; -- PIKACHU (SNAP PROMO) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'bf9e5ed8-8a53-437d-b42b-b340f70400f3' and era is distinct from 'Mid-Era'; -- SNORLAX | Generations | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '1e6467f0-5e34-44e1-a66e-e555245d52ea' and era is distinct from 'Vintage'; -- VENUSAUR | Legendary Collection | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '2adc43be-d663-48f4-969b-c17cafb510af' and era is distinct from 'Vintage'; -- CELADON CITY GYM | Gym Heroes | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '1d349a4d-b520-4bbc-b0cb-51f0b4955e67' and era is distinct from 'Mid-Era'; -- QUILAVA | Heartgold Soulsilver | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '6d7c6368-f00e-4442-aa4b-e12926eef45c' and era is distinct from 'Vintage'; -- CERULEAN CITY GYM | Gym Heroes | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '54043e63-8def-4fdf-8e59-14b9138c3d9a' and era is distinct from 'Vintage'; -- STEELIX | Neo Genesis | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'a8e77a45-9b72-46b6-b7f2-b3f2b81b4036' and era is distinct from 'Vintage'; -- PEWTER CITY GYM | Gym Heroes | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '769f569e-26f2-4443-a8b8-6bdc2f8f5261' and era is distinct from 'Vintage'; -- KINGDRA | Neo Genesis | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'efb12606-5f76-403d-87fd-bf9af9aa2b06' and era is distinct from 'Vintage'; -- RADIO TOWER | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '2ca6b2d6-ac49-44b5-8b8c-915fa12ee56e' and era is distinct from 'Mid-Era'; -- LEAFEON LV.X 1ST EDITION | Moonlit Pursuit | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '1ea9f1c7-0cab-40e7-9cc0-4d70ee04f7be' and era is distinct from 'Mid-Era'; -- GARCHOMP C LV.X 1ST EDITION | Garchomp Half Deck | Vintage -> Mid-Era
update public.cards set era = 'Vintage' where id = 'c63ca887-4c9b-4a9b-a272-6af54e43e70f' and era is distinct from 'Vintage'; -- DARK TYRANITAR | Neo Destiny (Japanese) | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '0ebe5185-b62a-4028-a96e-a497df5b231b' and era is distinct from 'Mid-Era'; -- TYRANITAR EX DELTA SPECIES 1ST EDITI | Shockwave! Tyranitar Ex Deck | Vintage -> Mid-Era
update public.cards set era = 'Vintage' where id = 'dc9e7764-b419-4032-a9d7-080b5f632c62' and era is distinct from 'Vintage'; -- THOUGHT WAVE MACHINE (ROCKET'S SECRE | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '7e2f9a4e-df53-4b25-b097-f862afbf623c' and era is distinct from 'Vintage'; -- BROKEN GROUND GYM | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'd8ed6263-922e-421c-a555-155bf29bc983' and era is distinct from 'Mid-Era'; -- TYRANITAR PRIME 1ST EDITION | Reviving Legends | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '9a44fc49-c739-4507-aa7f-8cc13c8cd133' and era is distinct from 'Mid-Era'; -- TYRANITAR EX | Golden Sky, Silvery Ocean | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'a9db8ef9-080e-4aff-bbb3-2ffe5ff5e4dd' and era is distinct from 'Mid-Era'; -- M TYRANITAR EX SR | Bandit Ring | Vintage -> Mid-Era
update public.cards set era = 'Vintage' where id = '1f9ea192-6eaa-4641-bb46-e90c2d580690' and era is distinct from 'Vintage'; -- MISDREAVUS | Neo Revelation | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'c28118dd-82ba-438e-be9f-6c79e91ca9b1' and era is distinct from 'Vintage'; -- EEVEE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '02ca7599-1030-4a95-89cd-e5990135e465' and era is distinct from 'Vintage'; -- MEW (9) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'b2be87f9-6bed-466a-b03d-3756b804bbe2' and era is distinct from 'Vintage'; -- SMEARGLE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '02fa33f4-64a3-45e2-9798-4a4e477c43b5' and era is distinct from 'Vintage'; -- ENTEI | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'bca896a6-ef71-414a-a6eb-348067811748' and era is distinct from 'Vintage'; -- SHINING MAGIKARP | Neo Revelation | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'b4ca1567-f9fd-457f-9d38-d01f49161c87' and era is distinct from 'Vintage'; -- MISDREAVUS | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'f70386e2-c3a8-49bf-8e60-8d646d4c6be3' and era is distinct from 'Vintage'; -- SURFING PIKACHU | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '94f411c7-a745-4d3a-8ddc-49b1da49065e' and era is distinct from 'Vintage'; -- ARCANINE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'fcc62517-dcc9-4c66-b231-6e6af4d45ad5' and era is distinct from 'Vintage'; -- SCIZOR | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '313e4dc5-0c4b-4117-ab31-6e9f8c1aea0d' and era is distinct from 'Mid-Era'; -- HOOPA | Xy Promos | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '08e03e7e-3954-463e-b3b1-1aa7f267e205' and era is distinct from 'Vintage'; -- MARILL | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '847b9570-ad67-46f6-8b66-e8cf7e611983' and era is distinct from 'Mid-Era'; -- RAICHU | Xy Promos | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '9f4cbca1-6757-425b-806e-7c7eb0e3caf7' and era is distinct from 'Vintage'; -- MOLTRES | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '3560b466-5726-40f9-ada7-1325c0e91f58' and era is distinct from 'Mid-Era'; -- MIGHTYENA | Adv Expansion Pack | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'bd661d00-c1c2-4eae-8394-5e667f172b47' and era is distinct from 'Vintage'; -- MEW (8) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '85ace3ef-4aa4-4fc4-b0d4-14b8cab4ebe8' and era is distinct from 'Vintage'; -- VENUSAUR | Base Set (Unlimited) | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '48d5ab3d-865c-4d4a-bcf6-e436e8bf50fc' and era is distinct from 'Mid-Era'; -- SALAMENCE (19) | Ex Dragon | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '7d0a6559-379a-44cc-b5e0-e66521f1202b' and era is distinct from 'Mid-Era'; -- SHAYMIN LV X | Shaymin Lv.X Collection Pack | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'c0cb7a55-2916-442d-9929-05031ba3b1f3' and era is distinct from 'Vintage'; -- BASIC PSYCHIC ENERGY - 7 | Intro Pack Neo (Totodile) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'ecd27003-2f2e-4141-8277-be20c8c1e1a0' and era is distinct from 'Vintage'; -- EEVEE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '3d6adfe4-f417-44fb-a98c-422090d78c67' and era is distinct from 'Vintage'; -- ANCIENT MEW (NINTEDO ERROR PRINT) | Unnumbered Promos (1999) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '3df453ae-b511-4fce-92de-b142387b334a' and era is distinct from 'Vintage'; -- LIGHT ARCANINE | Neo Destiny (Japanese) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '1febe78f-4383-4712-bd28-add49ee6b8c0' and era is distinct from 'Vintage'; -- AERODACTYL (16) | Fossil | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'e36cb27b-9976-4302-b715-d2f4e80cb55f' and era is distinct from 'Vintage'; -- RAIKOU | Skyridge | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '39ccf6d8-3a26-496a-9700-bad52d194132' and era is distinct from 'Vintage'; -- CHARIZARD | Base Set (1st Edition & Shadowless) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '30cefc3b-fdca-4f63-8043-82e589d2f42c' and era is distinct from 'Vintage'; -- LIGHT DRAGONITE | Neo Destiny (Japanese) | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '843882b0-2d14-45b4-93c8-c2c39f3a8224' and era is distinct from 'Mid-Era'; -- M RAYQUAZA EX | Premium Champion Pack | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '1139cb83-9086-4c6c-a3ba-34acac2a14ee' and era is distinct from 'Mid-Era'; -- GARDEVOIR | Ex Ruby & Sapphire | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '982bea81-bb0e-4bec-a3ab-6d387f2cea8f' and era is distinct from 'Mid-Era'; -- STARAPTOR | Space-Time Creation | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'c3319f14-f2d8-4c85-9b94-b21fefbf9eb9' and era is distinct from 'Mid-Era'; -- CYNDAQUIL | L-P Promotional Cards | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '89087728-198e-437a-b5af-478eb21f38e7' and era is distinct from 'Vintage'; -- AMPHAROS | Neo Revelation (Japanese) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'c3abd05b-43d4-493f-80b7-544ba83c1ef8' and era is distinct from 'Vintage'; -- DARK DRAGONITE | Team Rocket (Japanese) | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'b8d1fa04-aa73-4ab8-a7e4-6dab9001ca39' and era is distinct from 'Mid-Era'; -- CELEBI EX | Boundaries Crossed | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '58cf9ce5-8459-4d20-a881-a2c91f189af8' and era is distinct from 'Vintage'; -- LUCKY STADIUM | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '1b4b05e3-1421-43c4-9fa0-a2eedabc04fd' and era is distinct from 'Vintage'; -- MEW (9) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '7a27ad77-7cae-4f48-9f54-ffcefd0b24ae' and era is distinct from 'Vintage'; -- SQUIRTLE | Base Set (Japanese) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '49e4a6a8-4094-41e6-afff-0d4b6b1e1767' and era is distinct from 'Vintage'; -- LUCKY STADIUM | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '7be893da-6020-4540-a59c-d63c1a5a1788' and era is distinct from 'Vintage'; -- MEW (9) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '35c55ed7-443b-4bef-9bb7-e1b10b47b973' and era is distinct from 'Mid-Era'; -- LIGHTNING ENERGY | Black And White | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '7d7fad6b-e589-451b-b438-37cdba717e22' and era is distinct from 'Mid-Era'; -- TYRANITAR | Stormfront | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'e7515948-db2e-4615-894f-bad0790bf494' and era is distinct from 'Mid-Era'; -- CHARIZARD EX (20TH ANNIVERSARY) | 20th Anniversary | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '9fa62f09-7d81-46de-81a0-b92fb9aba159' and era is distinct from 'Mid-Era'; -- PIKACHU (THUNDER SHOCK XY PROMO) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'b0887813-b768-4287-9a01-e30b4cb14a7a' and era is distinct from 'Vintage'; -- MEGANIUM NEO PREMIUM FILE 1 | Unnumbered Promos (1999) | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '6e052e12-b467-4e56-bf70-a0a28479c54d' and era is distinct from 'Mid-Era'; -- CHARIZARD EX (ADV ERA) | Ruby & Sapphire Era | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'e09cdfb9-f6b1-4a4c-981c-cdd79e485c5a' and era is distinct from 'Mid-Era'; -- PIKACHU BATTLE FESTA 2014 | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '198d7eca-f2b8-48d8-8018-2ca36bf42549' and era is distinct from 'Mid-Era'; -- TEAM MAGMA'S GROUDON EX FULL ART | Double Crisis | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '8081cbc4-2a20-4f4a-97a5-3082180d1cf4' and era is distinct from 'Mid-Era'; -- TEAM AQUA'S KYOGRE EX FULL ART | Double Crisis | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '6f18eaab-5c7b-4f64-bd7f-ee25987aff59' and era is distinct from 'Mid-Era'; -- PIKACHU BATTLE FESTA 2015 | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'dedd3af3-763b-417b-be57-98c17d3dadcc' and era is distinct from 'Mid-Era'; -- N SR | Black & White | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '7cde9852-91df-4fbc-ae09-ac884a26369c' and era is distinct from 'Mid-Era'; -- MEGA TOKYO'S PIKACHU | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '8a51d1ab-5806-46ad-af72-a17390837690' and era is distinct from 'Mid-Era'; -- JIRACHI | Metagross Starter Deck | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'cc88e8fa-cd2f-4757-9f34-0e372ff4250e' and era is distinct from 'Mid-Era'; -- PORYGON-Z | Moonlit Pursuit | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'ef54a67d-f86b-4b77-97d0-0a30e95a9016' and era is distinct from 'Vintage'; -- DARK PORYGON2 | Neo Destiny (Japanese) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '1bbac623-4bdc-4a82-b384-85958cac83bf' and era is distinct from 'Vintage'; -- SKARMORY | Skyridge | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '05fcb50a-4eac-4826-9633-61cd5fd4aac5' and era is distinct from 'Mid-Era'; -- UNOWN B | Space-Time Creation | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'd891f467-d4a3-4938-a12d-3f133ca995c5' and era is distinct from 'Vintage'; -- KAREN'S TYRANITAR | Pokemon Vs | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '7fe30ae6-99cd-46ff-811d-e8eaad9b8eb2' and era is distinct from 'Vintage'; -- CELEBI | P Promotional Cards | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'cdf5e8db-6afc-47e3-884f-2525a854b932' and era is distinct from 'Vintage'; -- ROCKET'S SCIZOR | P Promotional Cards | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'e9449bd3-e306-4c2a-a903-62037145c665' and era is distinct from 'Vintage'; -- ROCKET'S SNEASEL | P Promotional Cards | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'ee7d7545-145c-410e-b817-759734f9243b' and era is distinct from 'Vintage'; -- DARK TYRANITAR | Rocket Gang Strikes Back | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '7e90f0bf-aa89-453e-a71d-4a3f2d282b40' and era is distinct from 'Mid-Era'; -- RALTS | Shiny Collection | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'a938483b-9e50-4c16-ab30-72d06db23d73' and era is distinct from 'Mid-Era'; -- MGARDEVOIR EX | Tidal Storm | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '5e2ac0fb-7b5b-4da2-84a0-3bfc390db55d' and era is distinct from 'Vintage'; -- EEVEE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'b011914c-9ee5-4608-a6d5-64a245be0a61' and era is distinct from 'Mid-Era'; -- VICTINI V-FORCE RED PROMO | Black & White Promo | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '8d2a88c6-4da4-40f1-ab73-daf422e17755' and era is distinct from 'Vintage'; -- TYRANITAR | Wind From The Sea | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '06443a7e-f283-4665-a4b4-e65274baa7c9' and era is distinct from 'Vintage'; -- CELEBI | P Promotional Cards | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'facaf6fd-043b-4656-a80f-710e632934fb' and era is distinct from 'Vintage'; -- ROCKET'S SCIZOR | P Promotional Cards | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'c35980e8-88c3-4bca-9c59-3403fcf4f703' and era is distinct from 'Mid-Era'; -- PIKACHU 20TH ANNIVERSARY PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'cc7d7e90-aa05-49a3-b660-4ecabdcde56d' and era is distinct from 'Mid-Era'; -- MARIO PIKACHU FULL ART PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '9f2016ed-80de-435f-a188-db824b75b2d0' and era is distinct from 'Mid-Era'; -- LUIGI PIKACHU FULL ART PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '9ea63a01-58e4-4559-930d-596db97a8bbb' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (MEGA CHARIZARD X) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'b87cd0a8-a8c2-4582-bfc8-89a4fd1fb7b4' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (CHARIZARD) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '0354e7a2-0622-4c04-9f7a-125bce499075' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (SHINY RAYQUAZA) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '9cef89de-599a-46cd-a1dd-ccb9cf0fc505' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (MEGA RAYQUAZA) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '5ebd4654-33e1-4008-85ec-9131168341d0' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (GYARADOS) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '1ffd5fa8-7513-4365-9749-f811a0120740' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (MAGIKARP) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '331605bc-48cc-4b3a-b3ac-62741b93c0a6' and era is distinct from 'Mid-Era'; -- LUIGI PIKACHU PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '23bdb7ad-22d7-4172-ab2c-1c40c80a5e10' and era is distinct from 'Mid-Era'; -- MARIO PIKACHU PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '12540308-6d9b-4f5d-8f35-958d49d7c31a' and era is distinct from 'Mid-Era'; -- PIKACHU 20TH ANNIVERSARY PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'f85e552d-6591-4b84-9f74-749852ae152c' and era is distinct from 'Mid-Era'; -- MARIO PIKACHU FULL ART PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '6a4868a3-a358-47de-93c3-6566b761f418' and era is distinct from 'Mid-Era'; -- LUIGI PIKACHU FULL ART PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'bab90155-f7f8-463d-84ca-f6a2bf2dca91' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (MEGA CHARIZARD X) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '2f29b55e-3ce7-419d-a0d8-23c7bd402e9e' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (CHARIZARD) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '478e5cfc-9f9a-4550-84e5-ad0b0de38430' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (SHINY RAYQUAZA) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'e1207145-7a2a-48b8-b324-db80cbb7c26b' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (MEGA RAYQUAZA) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'ad47123e-e972-447c-962a-dff210d1219a' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (GYARADOS) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '492999ab-873e-42a7-8740-11a859d131b6' and era is distinct from 'Mid-Era'; -- PONCHO PIKACHU (MAGIKARP) | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '44bc3edf-4138-447e-b665-c41ca459a5f2' and era is distinct from 'Mid-Era'; -- LUIGI PIKACHU PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '567e0c5a-e001-4afb-8fc2-2fb9a4912326' and era is distinct from 'Mid-Era'; -- MARIO PIKACHU PROMO | Xy Promo | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '357e5ade-c113-45a5-bf2e-61b7838d80f3' and era is distinct from 'Mid-Era'; -- TYRANITAR | Stormfront | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'db6813af-362e-4428-8532-30e910685aae' and era is distinct from 'Mid-Era'; -- LEAFEON LV.X 1ST EDITION | Moonlit Pursuit | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '59b6a7c3-9ec4-4ef5-b0a9-cb514e301dfd' and era is distinct from 'Mid-Era'; -- GARCHOMP C LV.X 1ST EDITION | Garchomp Half Deck | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'e569e9cc-cdb0-4ba6-be06-a52d951b0c13' and era is distinct from 'Mid-Era'; -- TYRANITAR EX DELTA SPECIES 1ST EDITI | Shockwave! Tyranitar Ex Deck | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'aa00d06d-dc37-4e07-be68-d40440ecc3ff' and era is distinct from 'Mid-Era'; -- TYRANITAR PRIME 1ST EDITION | Reviving Legends | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '6d89ff83-93cd-4280-9d8e-b6f71d9f09a3' and era is distinct from 'Mid-Era'; -- TYRANITAR EX | Golden Sky, Silvery Ocean | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'b44df861-2b46-4ebe-b61a-a0136be43003' and era is distinct from 'Mid-Era'; -- M TYRANITAR EX SR | Bandit Ring | Vintage -> Mid-Era
update public.cards set era = 'Mid-Era' where id = 'bfa39cd0-09bc-4664-8f6a-cdd1843a59a3' and era is distinct from 'Mid-Era'; -- ENTEI | Secret Wonders | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '6aea236b-99ec-4b73-967f-a28efb5d3f87' and era is distinct from 'Vintage'; -- SKARMORY | Skyridge | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'cdb20e1a-556f-4a30-8702-c062d1cf5f24' and era is distinct from 'Mid-Era'; -- UNOWN B | Space-Time Creation | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '89e2e833-ef00-4252-b3b2-105afa01186f' and era is distinct from 'Vintage'; -- ROCKET'S SNEASEL | P Promotional Cards | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '80b70d49-0ad4-4bd7-8479-ea489b1d406b' and era is distinct from 'Vintage'; -- DARK TYRANITAR | Rocket Gang Strikes Back | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'e8610e90-058a-4955-a1ad-0d12c5fada9e' and era is distinct from 'Mid-Era'; -- RALTS | Shiny Collection | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '9512e2dd-f2d1-4792-af09-afe278cb1f89' and era is distinct from 'Mid-Era'; -- TYRANITAR (PRIME) | Unleashed | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'ed309f75-773f-47ec-8d14-ae5f22e04651' and era is distinct from 'Vintage'; -- MEGANIUM NEO PREMIUM FILE 1 | Unnumbered Promos (1999) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'd0dcd7b1-0817-416f-bfe3-c39015fedb92' and era is distinct from 'Vintage'; -- PIKACHU (1) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '83c8b0c8-3e03-42f4-af43-78e7e53f6071' and era is distinct from 'Vintage'; -- ARCANINE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '74069262-2961-40e7-88af-ce218dfca4e3' and era is distinct from 'Vintage'; -- EEVEE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '888c0b6a-cb94-4a65-acab-275459b98111' and era is distinct from 'Vintage'; -- MEW (9) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'acdb43fc-8ebc-42ac-9c7d-61bee43085c0' and era is distinct from 'Mid-Era'; -- MGARDEVOIR EX | Tidal Storm | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'b2a3e195-d9b3-49cd-a9cf-d7589134a65b' and era is distinct from 'Vintage'; -- TYRANITAR | Wind From The Sea | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '9a6f472f-1d3f-47bc-8335-974929621ecb' and era is distinct from 'Vintage'; -- MISTY (18) | Gym Heroes | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'b44caeec-b20b-4b51-871f-c0471f913421' and era is distinct from 'Vintage'; -- MEW (9) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '779092f7-5de5-44fd-a4af-08c4f62004e3' and era is distinct from 'Vintage'; -- AERODACTYL | Fossil | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '1d60772b-1c25-4cc4-afc7-a4455ddfdb85' and era is distinct from 'Vintage'; -- TYRANITAR | Aquapolis | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'ef2ce440-a0c1-40d3-a721-2b7b9b2ad6d0' and era is distinct from 'Mid-Era'; -- LARVITAR | Ex Unseen Forces | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '84054b03-8d17-4aef-9e68-cf8e2f6fe78d' and era is distinct from 'Mid-Era'; -- PUPITAR | Ex Unseen Forces | Modern -> Mid-Era
update public.cards set era = 'Mid-Era' where id = '10031565-9e00-415a-966a-ca240dc19ee5' and era is distinct from 'Mid-Era'; -- RAICHU | 20th Anniversary | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'b79ce388-3be5-41dc-82cf-4018ef5fd29a' and era is distinct from 'Vintage'; -- SHINING CELEBI | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '3758daa5-738a-4e48-87c0-97fdc45ebada' and era is distinct from 'Vintage'; -- TYRANITAR (66) | Expedition | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'b87c6ff9-515d-4361-b036-153b748cd1eb' and era is distinct from 'Vintage'; -- CHIKORITA | Pokemon E-Starter Deck | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '8648a588-21e9-4f3a-a2bc-5c05236381af' and era is distinct from 'Vintage'; -- SHINING RAICHU | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '602e2263-ee43-4da4-8753-16079500205c' and era is distinct from 'Vintage'; -- DARK DRAGONITE | Legendary Collection | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '378a5793-028b-4874-82fc-770a1b3e23b3' and era is distinct from 'Vintage'; -- SHINING GYARADOS | Neo Revelation | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'e15980f8-e1b0-4034-8791-949fdcf28435' and era is distinct from 'Vintage'; -- SHINING TYRANITAR | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'e1bfb72c-41f1-4bf0-8e1f-fe1e96292f27' and era is distinct from 'Vintage'; -- SHINING STEELIX | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '431e77cb-ed3c-4f77-a1d8-c52b035cc3bb' and era is distinct from 'Mid-Era'; -- GYARADOS | 20th Anniversary | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '74fe1346-045a-421d-af53-98f4f95003a0' and era is distinct from 'Vintage'; -- DARK GENGAR | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'b013007f-cc68-4f45-af8c-cca6189bc9e5' and era is distinct from 'Vintage'; -- DARK GENGAR | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '3144177d-c22e-4a42-b8eb-888249a5deda' and era is distinct from 'Vintage'; -- MISDREAVUS | Neo Revelation | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'f421a97d-93a0-4609-a2c6-7d00583c35a2' and era is distinct from 'Vintage'; -- SHINING CELEBI | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '5b0ad192-c869-446c-ae83-d4ecf187c8a7' and era is distinct from 'Vintage'; -- COOL PORYGON | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '23040815-166b-4ebd-b4da-160187f02737' and era is distinct from 'Vintage'; -- MACHAMP | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'b3079ccd-8b06-4ad8-b98e-3d04b62bf379' and era is distinct from 'Mid-Era'; -- VICTINI (98 FULL ART) | Noble Victories | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'd37839c4-fd6f-4d6e-b85b-e5779a719768' and era is distinct from 'Vintage'; -- SHINING RAICHU | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '10aff61a-35d7-4982-93e9-337ecdc41a5f' and era is distinct from 'Vintage'; -- FLYING PIKACHU | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '5f2e2758-8525-4b37-87f0-fa34805596ed' and era is distinct from 'Vintage'; -- SURFING PIKACHU | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '7cd07fcc-fdce-48d0-8b9b-3a31dca1c98e' and era is distinct from 'Vintage'; -- DARK PERSIAN | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'ba1d67b9-3287-47cb-822a-be2e9e8f6508' and era is distinct from 'Mid-Era'; -- TYRANITAR (PRIME) | Unleashed | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '435b3dd1-4edc-4b51-8bfc-d41c34a43b8d' and era is distinct from 'Vintage'; -- CHARMANDER | Mcdonald'S Promo (2002) | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'e6e1bfcf-cb93-4d9b-806a-0568b490e678' and era is distinct from 'Vintage'; -- SHINING GYARADOS | Neo Revelation | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = 'b67c75a5-e59d-438d-8c71-0079048088c2' and era is distinct from 'Mid-Era'; -- ENTEI | Secret Wonders | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = 'ffde4bc9-27c6-4808-aa78-c4fa7374cd69' and era is distinct from 'Vintage'; -- LUCKY STADIUM | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '33caa4f5-0456-4383-8cff-a1935ecad028' and era is distinct from 'Vintage'; -- PIKACHU (1) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '3954751c-3308-4575-a434-093251bf5296' and era is distinct from 'Vintage'; -- ARCANINE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'ed1efea9-e49b-4ee2-a4b7-3aa2ef6275ab' and era is distinct from 'Vintage'; -- EEVEE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '4c52b527-65c7-41ec-80cb-f3e5c392d3c3' and era is distinct from 'Vintage'; -- DARK GENGAR | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'a761d84f-8bfb-4e6f-a952-f7d1b36492df' and era is distinct from 'Vintage'; -- MEW (9) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'ceae432f-548f-44ba-b302-8b482907480d' and era is distinct from 'Vintage'; -- MEW (9) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'f3255ca9-0e82-4624-8997-62101f92f197' and era is distinct from 'Vintage'; -- MEW (9) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '29797114-b35c-4eab-b12c-ec0807470724' and era is distinct from 'Vintage'; -- TYRANITAR (29) | Expedition | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'e429d6df-fe6f-4951-83dd-1f026094f4ef' and era is distinct from 'Vintage'; -- LUCKY STADIUM | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'ca6009f2-81cd-4f9d-b96d-e40af5e9a4c2' and era is distinct from 'Vintage'; -- EEVEE | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Vintage' where id = '20c7f0ea-d168-445d-8700-c7d601a078e9' and era is distinct from 'Vintage'; -- DARK GENGAR | Neo Destiny | Modern -> Vintage
update public.cards set era = 'Vintage' where id = 'ab2c7ee5-c651-4650-bf9f-0875e71452f4' and era is distinct from 'Vintage'; -- MEW (9) | Wotc Promo | Modern -> Vintage
update public.cards set era = 'Mid-Era' where id = '61085a13-0437-4e89-8bb5-43fc882e3459' and era is distinct from 'Mid-Era'; -- MEGA EMBOAR EX | Jumbo Cards | Modern -> Mid-Era
update public.cards set era = 'Vintage' where id = '9cb44f18-0fe6-410d-8d04-465a08535f78' and era is distinct from 'Vintage'; -- KAREN'S TYRANITAR | Pokemon Vs | Modern -> Vintage
commit;

