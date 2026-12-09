/* Lanterns of Aelmoor — game data: classes, zones, enemies, bosses, skills, items */
const RAR=[{n:'Common',c:'#a5a5a5'},{n:'Uncommon',c:'#4fbf5a'},{n:'Rare',c:'#3d84ff'},{n:'Epic',c:'#b05cff'},{n:'Legendary',c:'#f0a63a'},{n:'Mythic',c:'#ff3434'},
 {n:'Ancient',c:'#d8c890'},{n:'Relic',c:'#40d0c0'},{n:'Exalted',c:'#ffe066'},{n:'Celestial',c:'#8ad8ff'},{n:'Divine',c:'#fff4c0'},{n:'Primordial',c:'#7ac04a'},{n:'Eternal',c:'#c0a0ff'},{n:'Cosmic',c:'#6a6aff'},{n:'Transcendent',c:'#ff8ad8'},{n:'Ascended',c:'#f8f8ff'},{n:'Abyssal',c:'#9a2aff'},{n:'Sovereign',c:'#ffb000'},{n:'Godforged',c:'#ff5a00'}];

/* eight attributes; level = sum of attributes - 79, capped at 720 (attribute cap 100) */
const STATS=[{k:'vig',n:'Vigor',d:'Maximum health'},{k:'mind',n:'Mind',d:'Maximum mana'},{k:'end',n:'Endurance',d:'Stamina and its recovery'},{k:'str',n:'Strength',d:'Damage with greatswords, maces and scythes'},{k:'dex',n:'Dexterity',d:'Damage with daggers and bows; attack speed'},{k:'int',n:'Intellect',d:'Arcane and Shadow spell power; staff damage'},{k:'fai',n:'Faith',d:'Fire and Holy spell power'},{k:'luk',n:'Luck',d:'Critical chance, item discovery and gold'}];
const LV_CAP=720,ST_CAP=100;
const SCALE={great:'str',mace:'str',scythe:'str',dagger:'dex',bow:'dex',staff:'int'};
const AFFIX=[{k:'hp',n:'% health',lo:3,hi:6},{k:'mp',n:'% mana',lo:4,hi:8},{k:'atk',n:'% weapon damage',lo:3,hi:6},{k:'spell',n:'% spell damage',lo:3,hi:7},{k:'crit',n:'% critical chance',lo:1,hi:3},{k:'steal',n:'% life steal',lo:1,hi:2},{k:'def',n:' armour',lo:2,hi:5},{k:'regen',n:'% stamina recovery',lo:4,hi:9},{k:'find',n:'% ember gain',lo:4,hi:10}];
/* six classes, same order as the title screen */
const CLASSES=[
{n:'Blade Knight',tag:'Heavily armoured vanguard.',wpn:'great',st:[15,8,13,16,11,7,9,9],start:'f1',
 pal:{cape:'#1d2a4a',capeD:'#121a30',legs:'#22232c',armor:'#2a2c38',armorHi:'#c9a24a',helm:'#2a2c38',horns:1,eye:'#6ab4ff',blade:18,bw:2,bladeC:'#9ad0ff',glow:'#4aa8ff',hilt:'#c9a24a'},
 reach:30,mul:1.18,spd:4,def:8,desc:'Greatsword. Slow, wide, heavy blows. Extra armour.'},
{n:'Dark Sorceress',tag:'Master of arcane forces.',wpn:'staff',st:[10,15,10,7,10,17,8,11],start:'a1',
 pal:{cape:'#3a1a5a',capeD:'#24103a',legs:'#1c1424',armor:'#2a1a3a',armorHi:'#c9a24a',skin:'#e0c8b8',hair:'#3a2050',crown:1,blade:15,bw:1,bladeC:'#5a3a2a',glow:'#c07aff',hilt:'#c07aff',staff:1},
 reach:18,mul:.75,spd:0,def:0,ranged:'bolt',mpMul:1.4,spMul:1.3,desc:'Staff. Light attacks fire arcane bolts. Spells hit 30% harder.'},
{n:'Shadow Ranger',tag:'Agile huntress of the dark.',wpn:'bow',st:[11,10,14,10,16,9,7,11],start:'f1',
 pal:{cape:'#1a1820',capeD:'#100e14',legs:'#1e1a22',armor:'#2a2430',armorHi:'#c9a24a',skin:'#d8c0a8',hood:'#16141a',weapon:'bow'},
 reach:0,mul:.9,spd:0,def:2,ranged:'arrow',desc:'Bow. Light attacks shoot arrows; heavy attack fires a piercing shot.'},
{n:'Abyssal Templar',tag:'Holy and dark in perfect balance.',wpn:'mace',st:[14,11,12,13,9,7,15,7],start:'h1',
 pal:{cape:'#e8e0d0',capeD:'#b8ac98',legs:'#c8bca8',armor:'#d8ccb4',armorHi:'#e8c46a',skin:'#e8d0b8',hair:'#f0e6c8',wings:1,blade:12,bw:2,bladeC:'#e8c46a',glow:'#fff2c0',shield:1},
 reach:24,mul:1,spd:1,def:14,desc:'Sword and shield. Takes far less damage; heavy attack is a shield bash.'},
{n:'Void Assassin',tag:'Moves unseen, kills instantly.',wpn:'dagger',st:[11,10,15,9,17,10,7,9],start:'s1',
 pal:{cape:'#1a1022',capeD:'#0e0814',legs:'#140e1a',armor:'#1e1428',armorHi:'#8a5ad0',helm:'#1a1022',eye:'#c080ff',blade:9,bw:1,bladeC:'#c080ff',glow:'#e0b0ff',hilt:'#c9a24a'},
 reach:20,mul:.78,spd:-6,def:2,crit:.22,roll:1.35,desc:'Twin daggers. Very fast, long rolls, frequent critical hits.'},
{n:'Blood Necromancer',tag:'Commands the dead with blood magic.',wpn:'scythe',st:[12,14,11,9,10,14,9,9],start:'s2',
 pal:{cape:'#3a0a10',capeD:'#22060a',legs:'#1a0c10',armor:'#2a1014',armorHi:'#c9a24a',helm:'#2a1418',crown:1,eye:'#ff3a3a',blade:20,bw:1,bladeC:'#5a2a20',glow:'#ff3a3a',scythe:1},
 reach:32,mul:.95,spd:2,def:4,steal:.07,desc:'Scythe. Long reach and every hit drinks a little life.'}];

/* skill tree: four paths of four nodes */
const SK=[
{id:'a1',p:0,n:'Arcane Orb',t:'spell',ic:'a/sp1.png',c:14,cd:50,d:'A slow orb of violet light that seeks the nearest foe.'},
{id:'a2',p:0,n:'Mana Font',t:'pass',ic:'a/gem4.png',d:'+20 maximum MP and faster mana recovery.'},
{id:'a3',p:0,n:'Lightning Lance',t:'spell',ic:'a/sp5.png',c:18,cd:60,d:'Strikes the first foe ahead with blue lightning.'},
{id:'a4',p:0,n:'Starfall',t:'spell',ic:'a/sp7.png',c:34,cd:180,d:'Calls a rain of falling stars on the ground ahead.'},
{id:'f1',p:1,n:'Flame Slash',t:'spell',ic:'assets/sk1.png',c:10,cd:30,d:'Hurls a crescent of fire along the ground. Pierces.'},
{id:'f2',p:1,n:'Kindled Blade',t:'pass',ic:'a/sp0.png',d:'+12% weapon damage.'},
{id:'f3',p:1,n:'Flame Burst',t:'spell',ic:'assets/sk4.png',c:22,cd:80,d:'Erupts in flame around you, scorching all nearby.'},
{id:'f4',p:1,n:'Meteor',t:'spell',ic:'a/sp10.png',c:38,cd:200,d:'A burning stone falls on the nearest foe and explodes.'},
{id:'h1',p:2,n:'Ember Grace',t:'spell',ic:'assets/sk5.png',c:26,cd:240,d:'Golden embers mend a third of your wounds.'},
{id:'h2',p:2,n:'Bulwark',t:'pass',ic:'a/sp3.png',d:'Take 12% less damage.'},
{id:'h3',p:2,n:'Holy Smite',t:'spell',ic:'a/sp11.png',c:24,cd:90,d:'A pillar of light strikes the nearest foe.'},
{id:'h4',p:2,n:'Radiant Aegis',t:'spell',ic:'a/key9.png',c:40,cd:600,d:'A golden ward makes you immune to damage for 3 seconds.'},
{id:'s1',p:3,n:'Shadow Step',t:'spell',ic:'a/sp4.png',c:12,cd:45,d:'Dash through foes untouchable, cutting all you pass.'},
{id:'s2',p:3,n:'Bloodthirst',t:'pass',ic:'a/mat17.png',d:'Heal 4% of all damage you deal.'},
{id:'s3',p:3,n:'Void Blades',t:'spell',ic:'a/sp6.png',c:28,cd:160,d:'Three spectral blades orbit you for six seconds.'},
{id:'s4',p:3,n:'Reaper’s Mark',t:'pass',ic:'a/key12.png',d:'+12% critical chance; +30% damage to foes below 30% health.'}];
const PATHS=[{n:'Arcane',c:'#b07aff'},{n:'Fire',c:'#ff6a3a'},{n:'Holy',c:'#f0c060'},{n:'Shadow',c:'#7a8aff'}];

/* zones: each ends in a boss arena */
const ZONES=[
{n:'The Fallen Arches',sub:'Where the first lantern fell',boss:0,pool:['hollow','hollow','skel','archer','bat'],elite:'skel',
 sky:['#120d1d','#2c2140','#4c3d5a','#5a4a66'],moon:'#d8334f',tree:1,far:'#2a2135',mid:'#342a41',fog:'160,150,190',farT:'castle',midT:'aqueduct',deco:['tree','arch','pillar','banner','statue','lamp'],ground:'#4a5a34'},
{n:'The Weeping Graveyard',sub:'Rows of the nameless dead',boss:1,pool:['skel','ghost','wolf','skel','archer'],elite:'knight',
 sky:['#1a1426','#3a2c48','#5a4a66','#6a5a72'],moon:'#d8334f',paint:'a/sky_grave.jpg',far:'#2c2438',mid:'#3a3046',fog:'180,170,200',farT:'castle',midT:'graves',deco:['grave','cross','fence','brazier','statue','tree','grave'],ground:'#4a5a34'},
{n:'The Crimson Weald',sub:'A forest that drinks the moon',boss:2,pool:['spider','wolf','imp','spider','hollow'],elite:'demon',
 sky:['#1a0a12','#3a1220','#5a1a28','#6a2430'],moon:'#ff5a3a',far:'#2a0e16',mid:'#3a141e',fog:'200,120,130',farT:'trees',midT:'trees',deco:['tree','tree','web','root','tree','rock'],ground:'#5a2a24'},
{n:'The Abyssal Keep',sub:'Fortress of the burning dark',boss:3,pool:['knight','demon','imp','knight','archer'],elite:'knight',
 sky:['#0e0808','#2a1010','#4a1a14','#5a2418'],moon:'#ff7a2a',far:'#1e1012',mid:'#2a1616',fog:'200,110,80',farT:'castle',midT:'walls',deco:['banner','chain','brazier','pillar','banner','statue'],ground:'#3a2a2a',lava:1},
{n:'The Crystal Hollows',sub:'Deep caves of singing stone',boss:4,pool:['construct','spider','voidling','construct','bat'],elite:'construct',
 sky:['#06080e','#101828','#182238','#20304a'],moon:null,far:'#121a2a',mid:'#1a2438',fog:'120,150,220',farT:'crystals',midT:'crystals',deco:['crystal','crystal','rock','lamp','crystal'],ground:'#2a3a5a',cave:1},
{n:'The Fallen Sanctum',sub:'Marble halls of a broken faith',boss:5,pool:['ghost','knight','hound','ghost','archer'],elite:'construct',
 sky:['#1a1620','#3a3040','#6a5a60','#8a7a70'],moon:'#ffd27a',tree:1,far:'#3a3240',mid:'#4a4250',fog:'220,200,170',farT:'spires',midT:'pillars',deco:['pillar','statue','banner','lamp','pillar'],ground:'#6a6050'},
{n:'The Void Peak',sub:'Where the sky tears open',boss:6,pool:['voidling','drake','hound','demon','voidling'],elite:'hound',
 sky:['#08040e','#1a0a2a','#2e1048','#3a1458'],moon:'#b07aff',far:'#1a0a28',mid:'#24103a',fog:'150,100,220',farT:'float',midT:'rocks',deco:['crystal','rock','chain','rock'],ground:'#3a2a50',storm:1}];

/* common enemies */
const EN={
 hollow:{n:'Hollow Soldier',spr:'hum',pal:'hollow',ai:'melee',hp:48,dmg:20,ps:20,w:8,h:21,sp:.95,reach:24,wind:28,ember:40},
 skel:{n:'Undead Skeleton',spr:'hum',pal:'skel',ai:'melee',hp:62,dmg:22,ps:26,w:8,h:21,sp:.9,reach:24,wind:26,ember:55,shield:1},
 knight:{n:'Armored Dark Knight',spr:'hum',pal:'dknight',ai:'melee',hp:120,dmg:30,ps:60,w:9,h:23,sp:.75,reach:26,wind:24,ember:110,shield:1,block:1},
 demon:{n:'Lesser Demon',spr:'hum',pal:'demon',ai:'melee',hp:95,dmg:28,ps:34,w:9,h:22,sp:1.25,reach:24,wind:20,ember:95,fire:1},
 archer:{n:'Skeleton Archer',spr:'hum',pal:'archer',ai:'ranged',proj:'arrow',hp:34,dmg:16,ps:10,w:8,h:21,ember:55,cd:100},
 ghost:{n:'Spectral Ghost',spr:'ghost',ai:'float',hp:44,dmg:18,ps:999,w:9,h:16,sp:.6,ember:60},
 wolf:{n:'Shadowed Wolf',spr:'wolf',ai:'lunge',hp:46,dmg:18,ps:12,w:14,h:10,sp:1.5,ember:50},
 hound:{n:'Abyssal Hound',spr:'wolf',big:1,ai:'lunge',hp:110,dmg:28,ps:40,w:18,h:13,sp:1.7,ember:120},
 spider:{n:'Venomous Spider',spr:'spider',ai:'ranged',proj:'web',hp:42,dmg:14,ps:10,w:14,h:8,ember:55,cd:120,crawl:1},
 bat:{n:'Dark Imp Bat',spr:'bat',ai:'swoop',hp:22,dmg:12,ps:6,w:9,h:7,ember:30,fly:1},
 imp:{n:'Dark Imp',spr:'imp',ai:'flyshoot',proj:'fire',hp:34,dmg:16,ps:8,w:9,h:10,ember:60,fly:1,cd:110},
 construct:{n:'Arcane Construct',spr:'golem',ai:'melee',hp:170,dmg:34,ps:90,w:14,h:24,sp:.5,reach:28,wind:36,ember:150},
 voidling:{n:'Void Beast',spr:'blob',ai:'ranged',proj:'orb',hp:72,dmg:22,ps:30,w:12,h:12,ember:100,cd:110},
 drake:{n:'Shadow Drake',spr:'drake',ai:'flyshoot',proj:'fire',hp:90,dmg:24,ps:30,w:16,h:10,ember:140,fly:1,cd:90}};

/* bosses (art from the Monsters & Bosses sheet) */
const BOSSES=[
{n:'Ashen Warden',t:'Keeper of the Root',spr:'hum',pal:'warden',sc:1.75,w:18,h:40,art:null,col:'#ff8a3a',moves:['slash','charge','leap'],p2:['slash','charge','leap','nova'],fire:1},
{n:'Zal’thoris',t:'The Archlich',spr:'lich',sc:1.8,w:16,h:42,art:'a/boss1.jpg',col:'#b07aff',moves:['volley','summon','teleport','spikes'],p2:['volley','summon','teleport','spikes','nova','rain'],add:'skel',proj:'orb',spike:'#d8d0c0'},
{n:'Lilithrax',t:'Blood Queen, Spider Empress',spr:'spiderq',sc:1.6,w:34,h:34,art:'a/boss4.jpg',col:'#ff3a4a',moves:['slash','leap','volley','rain'],p2:['slash','leap','volley','rain','summon','charge'],add:'spider',proj:'web',rainK:'blood'},
{n:'Malthazor',t:'Abyssal Overlord',spr:'demonlord',sc:2,w:22,h:46,art:'a/boss2.jpg',col:'#ff5a2a',moves:['slash','pillars','charge','volley'],p2:['slash','pillars','charge','volley','dive','nova'],proj:'fire',fire:1,pill:'#ff6a2a'},
{n:'Gorgonax',t:'Earthshaker Colossus',spr:'golem',sc:2.6,w:34,h:56,art:'a/boss5.jpg',col:'#b07aff',moves:['slash','leap','spikes','volley'],p2:['slash','leap','spikes','volley','rain','nova'],proj:'rock',spike:'#b07aff',rainK:'crystal'},
{n:'Seraphon',t:'The Fallen Templar',spr:'angel',sc:1.85,w:18,h:44,art:'a/boss3.jpg',col:'#ffe08a',moves:['slash','teleport','rain','charge'],p2:['slash','teleport','rain','charge','nova','pillars','dive'],rainK:'spear',pill:'#fff2c0'},
{n:'Voralthax',t:'The Void Dragon',spr:'dragon',sc:1,w:60,h:40,art:'a/boss0.jpg',col:'#b07aff',moves:['slash','breath','dive','rain'],p2:['slash','breath','dive','rain','nova','volley','summon'],add:'voidling',proj:'orb',rainK:'void'}];

/* item bases */
const WPN={
 great:{ic:r=>`a/w_gs${r}.png`,names:['Iron Greatsword','Gilded Greatsword','Frostbrand Greatsword','Voidrend Greatsword','Sunforged Greatsword','Bloodmoon Greatsword']},
 staff:{ic:r=>`a/w_st${r}.png`,names:['Ashwood Staff','Gilded Staff','Tidecaller Staff','Nightbloom Staff','Sunspire Staff','Crimson Sceptre']},
 bow:{ic:r=>`a/w_bow${Math.min(3,r)}.png`,names:['Hunter’s Bow','Gilded Longbow','Frostwing Bow','Duskstring Bow','Sunarc Bow','Bloodthorn Bow']},
 mace:{ic:r=>`a/w_mc${r}.png`,names:['Iron Mace','Gilded Mace','Sapphire Mace','Ember Mace','Sunburst Mace','Bloodstar Mace']},
 dagger:{ic:r=>`a/w_dg${r}.png`,names:['Rusted Daggers','Twin Fangs','Violet Kris','Voidsting Daggers','Gold Talons','Blood Fangs']},
 scythe:{ic:r=>`a/w_ax${Math.min(4,r)}.png`,names:['Grave Scythe','Gilded Scythe','Violet Reaper','Nightfall Scythe','Sunreaper','Bloodharvest']}};
const ARM={
 helm:{n:['Iron Helm','Gilded Helm','Knight’s Helm','Horned Helm','Sunlord Helm','Demon Visage'],ic:r=>r<3?'assets/it_helm.png':r<5?'a/iv4.png':'a/iv5.png',def:1},
 chest:{n:['Leather Jerkin','Chain Hauberk','Plate Cuirass','Void Plate','Sunforged Plate','Blood Plate'],ic:()=>'a/iv1.png',def:1.6},
 hands:{n:['Cloth Wraps','Iron Gauntlets','Steel Gauntlets','Shadow Grips','Sunforged Gauntlets','Blood Claws'],ic:()=>'assets/it_gauntlet.png',def:.7},
 offhand:{n:['Wooden Buckler','Iron Kite Shield','Warded Tome','Void Aegis','Sun Bulwark','Blood Grimoire'],ic:r=>r===2||r===5?'a/iv14.png':'assets/it_shield.png',def:1},
 shoulders:{n:['Leather Mantle','Iron Pauldrons','Steel Spaulders','Shadow Pauldrons','Sunforged Mantle','Blood Spaulders'],ic:()=>'a/ic_shoulders.png',def:.8},
 belt:{n:['Rope Belt','Leather Girdle','Studded Belt','Void Sash','Sunforged Girdle','Blood Cord'],ic:()=>'a/ic_belt.png',def:.5},
 legs:{n:['Cloth Trousers','Chain Leggings','Plate Greaves','Void Greaves','Sunforged Greaves','Blood Legplates'],ic:()=>'a/ic_legs.png',def:1.2},
 boots:{n:['Worn Boots','Iron Sabatons','Steel Boots','Shadow Treads','Sunforged Boots','Blood Striders'],ic:()=>'a/ic_boots.png',def:.6},
 ring:{n:['Copper Ring','Jade Ring','Sapphire Ring','Amethyst Ring','Sunstone Ring','Bloodstone Ring'],ic:r=>`a/rg${r%3}.png`},
 amulet:{n:['Bone Charm','Jade Amulet','Sapphire Amulet','Amethyst Amulet','Sunstone Amulet','Heart of Blood'],ic:r=>`a/rg${3+r%3}.png`}};
const USE={
 hp:{n:'Crimson Draught',ic:r=>`a/p_hp${Math.min(4,r)}.png`,d:'Restores 40% health.',v:12},
 mp:{n:'Azure Draught',ic:r=>`a/p_mp${Math.min(5,r)}.png`,d:'Restores 50% mana.',v:12},
 sp:{n:'Verdant Tonic',ic:r=>`a/p_sp${Math.min(5,r)}.png`,d:'Stamina recovers twice as fast for 30 seconds.',v:10},
 bf:{n:'Violet Elixir',ic:r=>`a/p_bf${Math.min(5,r)}.png`,d:'+25% damage for 30 seconds.',v:20},
 bomb:{n:'Fire Bomb',ic:()=>'a/fd12.png',d:'Throw to burst in flame. Use from the inventory or press B.',v:15},
 oil:{n:'Lantern Oil',ic:()=>'a/p_an4.png',d:'Restores one Crimson Flask charge.',v:30},
 food:{n:'Roast Haunch',ic:()=>'a/fd0.png',d:'Slowly restores 30% health over 10 seconds.',v:8}};
const ETC=[{n:'Iron Ore',ic:'a/mat0.png',v:6},{n:'Gold Ore',ic:'a/mat2.png',v:14},{n:'Red Crystal',ic:'a/mat5.png',v:18},{n:'Blue Crystal',ic:'a/mat6.png',v:18},{n:'Bone Claw',ic:'a/mat15.png',v:10},{n:'Demon Heart',ic:'a/mat17.png',v:24},{n:'Violet Dust',ic:'a/mat20.png',v:16},{n:'Ruby',ic:'a/gem0.png',v:60},{n:'Sapphire',ic:'a/gem1.png',v:60},{n:'Emerald',ic:'a/gem2.png',v:60},{n:'Diamond',ic:'a/gem3.png',v:90},{n:'Soul Stone',ic:'a/gem5.png',v:120},
 {n:'Silver Ore',ic:'a/mat1.png',v:9},{n:'Crimson Ore',ic:'a/mat4.png',v:22},{n:'Amethyst Ore',ic:'a/mat3.png',v:30},{n:'Green Herb',ic:'a/mat10.png',v:5},{n:'Violet Herb',ic:'a/mat11.png',v:9},{n:'Bloodcoral',ic:'a/mat12.png',v:14},{n:'Gloomcap',ic:'a/mat13.png',v:18},{n:'Goldleaf',ic:'a/mat14.png',v:26},{n:'Rough Hide',ic:'a/m_hide.png',v:6},{n:'Beast Horn',ic:'a/mat16.png',v:12},{n:'Shadow Scale',ic:'a/mat18.png',v:24},{n:'Spirit Dust',ic:'a/mat21.png',v:12},{n:'Life Dust',ic:'a/mat22.png',v:14},{n:'Ember Dust',ic:'a/mat23.png',v:16},{n:'Sun Dust',ic:'a/mat24.png',v:30},{n:'Rune Blank',ic:'a/mat25.png',v:20},{n:'Timber',ic:'a/m_timber.png',v:4},{n:'Fish',ic:'a/m_fish.png',v:5},{n:'Glimmerfish',ic:'a/m_gfish.png',v:40},{n:'Linen Cloth',ic:'a/m_cloth.png',v:5},{n:'Raw Meat',ic:'a/m_meat.png',v:4}];
const SIGILS=['a/key3.png','a/key8.png','a/key13.png','a/key14.png','a/key6.png','a/key4.png','a/key12.png'];
