/* Lanterns of Aelmoor — original story: 12 acts, 50 chapters, 12 hubs, side quests; plus dungeons, raids, trials */

/* hub towns, one per act; theme = which zone's look the hub borrows */
const HUBS=[
{n:'Emberwatch',sub:'A watch-fort at the edge of the fallen arches',theme:0},
{n:'Gravesend Chapel',sub:'Bells that ring for no one',theme:1},
{n:'Thornhollow',sub:'A village grown inside a single great root',theme:2},
{n:'Cinder Bastion',sub:'The last wall before the burning dark',theme:3},
{n:'Glimmerdeep',sub:'Miners who sing so the stone will answer',theme:4},
{n:'Hallowed Steps',sub:'Pilgrims climbing toward a broken altar',theme:5},
{n:'Riftwatch Spire',sub:'A tower that leans away from the sky-tear',theme:6},
{n:'Ashfall Market',sub:'Traders who sell the light by the ounce',theme:0},
{n:'Mourning Harbor',sub:'Ships of the dead, moored in fog',theme:1},
{n:'Bloodroot Camp',sub:'Hunters sworn to the red wood',theme:2},
{n:'Obsidian Gate',sub:'A door cut into the night itself',theme:3},
{n:'The Last Lantern',sub:'Where every road in Aelmoor ends',theme:6}];

/* objective kinds: talk, reach{z}, lit{z}, kill{n,ty?,z?}, boss{z}, dungeon{i?,d}, raid{i}, tower{f}, trial{n}, level{lv} */
const ACTS=[
{n:'The Fallen Light',hub:0,giver:'Warden Hale',pal:'npcWarden',intro:['The lanterns of Aelmoor went dark one by one, and now only the Great Tree still burns.','You carry a flame. That makes you either a fool or the last hope we have.','Go to the Fallen Arches. Light the old wayshrines, thin the hollow ranks, and break the Ashen Warden who guards the first lantern.'],
 ch:[{n:'A Flame in the Ash',o:{k:'talk'},d:'Speak with Warden Hale in Emberwatch.'},{n:'Old Fires',o:{k:'lit',z:0},d:'Light both wayshrines in the Fallen Arches.'},{n:'Thinning the Ranks',o:{k:'kill',n:12,z:0},d:'Defeat 12 foes in the Fallen Arches.'},{n:'Keeper of the Root',o:{k:'boss',z:0},d:'Defeat the Ashen Warden.'}]},
{n:'Bells for No One',hub:1,giver:'Sister Wendeline',pal:'npcNun',intro:['Every night the chapel bells ring, though the ropes were cut a hundred years ago.','Something in the graveyard is calling the dead to stand. A lich, crowned in bone.','Walk the Weeping Graveyard, clear the catacombs beneath us, and silence Zal’thoris.'],
 ch:[{n:'The Ringing',o:{k:'talk'},d:'Speak with Sister Wendeline at Gravesend Chapel.'},{n:'Among the Nameless',o:{k:'reach',z:1},d:'Enter the Weeping Graveyard.'},{n:'Beneath the Chapel',o:{k:'dungeon',i:0,d:0},d:'Clear the Catacombs of the Fallen Arch on Normal or harder.'},{n:'The Bone Crown',o:{k:'boss',z:1},d:'Defeat Zal’thoris, the Archlich.'}]},
{n:'The Red Wood',hub:2,giver:'Elder Bramwyn',pal:'npcElder',intro:['Our village lives inside one root of the red wood. Lately the root has started to bleed.','The spiders came first. Then the queen who wears their legs as a crown.','Burn out the brood, light the forest shrines, and end Lilithrax before the root dies.'],
 ch:[{n:'Sap Like Blood',o:{k:'talk'},d:'Speak with Elder Bramwyn in Thornhollow.'},{n:'Brood Clearing',o:{k:'kill',n:15,ty:'spider'},d:'Defeat 15 venomous spiders.'},{n:'Light Beneath Leaves',o:{k:'lit',z:2},d:'Light both wayshrines in the Crimson Weald.'},{n:'The Spider Empress',o:{k:'boss',z:2},d:'Defeat Lilithrax, Blood Queen.'}]},
{n:'The Burning Wall',hub:3,giver:'Commander Isolde Varr',pal:'npcKnight',intro:['Cinder Bastion has held for forty years. It will not hold for four more days.','The Abyssal Keep is waking. Its overlord has wings now, and fire that climbs walls.','Prove yourself in the Ossuary, climb the old tower to see their numbers, then take the keep.'],
 ch:[{n:'Muster',o:{k:'talk'},d:'Speak with Commander Isolde Varr at Cinder Bastion.'},{n:'Whispers Below',o:{k:'dungeon',i:1,d:0},d:'Clear the Ossuary of Whispers.'},{n:'A View From Above',o:{k:'tower',f:5},d:'Reach floor 5 of the Tower of Aelmoor.'},{n:'The Overlord',o:{k:'boss',z:3},d:'Defeat Malthazor, Abyssal Overlord.'}]},
{n:'Songs in the Stone',hub:4,giver:'Foreman Tobin Grist',pal:'npcMiner',intro:['Down here we sing while we dig. The crystals sing back. That is how you know they are alive.','Last month they stopped singing. Then the Colossus woke.','Go into the Hollows. Pass a trial of the old miners, and bring the Earthshaker down.'],
 ch:[{n:'Silence Underground',o:{k:'talk'},d:'Speak with Foreman Tobin Grist in Glimmerdeep.'},{n:'Into the Hollows',o:{k:'reach',z:4},d:'Enter the Crystal Hollows.'},{n:'The Miner’s Test',o:{k:'trial',n:1},d:'Complete any trial.'},{n:'Earthshaker',o:{k:'boss',z:4},d:'Defeat Gorgonax, Earthshaker Colossus.'}]},
{n:'The Broken Altar',hub:5,giver:'Pilgrim Ansel',pal:'npcPilgrim',intro:['I have climbed these steps every day for thirty years. Yesterday an angel threw me down them.','Seraphon was the sanctum’s guardian. Now he guards it from everyone.','Thin the faithless ghosts, cleanse the Broodnest, and face the Fallen Templar.'],
 ch:[{n:'Climbing Pilgrims',o:{k:'talk'},d:'Speak with Pilgrim Ansel on the Hallowed Steps.'},{n:'The Faithless',o:{k:'kill',n:20,z:5},d:'Defeat 20 foes in the Fallen Sanctum.'},{n:'Broodnest',o:{k:'dungeon',i:2,d:0},d:'Clear Broodnest Hollow.'},{n:'Fallen Templar',o:{k:'boss',z:5},d:'Defeat Seraphon, the Fallen Templar.'}]},
{n:'The Sky Tear',hub:6,giver:'Astromancer Quill',pal:'npcMage',intro:['Look up. That wound in the sky is getting wider, and something is breathing on the other side.','A dragon made of the void itself. It ate the seventh lantern whole.','Light the peak shrines, climb the tower to floor ten, and close the tear.'],
 ch:[{n:'Stargazing',o:{k:'talk'},d:'Speak with Astromancer Quill at Riftwatch Spire.'},{n:'Peak Fires',o:{k:'lit',z:6},d:'Light both wayshrines on the Void Peak.'},{n:'Tenth Floor',o:{k:'tower',f:10},d:'Reach floor 10 of the Tower of Aelmoor.'},{n:'The Void Dragon',o:{k:'boss',z:6},d:'Defeat Voralthax, the Void Dragon.'}]},
{n:'Light by the Ounce',hub:7,giver:'Merchant-Prince Oren',pal:'npcMerchant',intro:['Seven lanterns burn again. Wonderful. Now everyone wants to buy light, and I want to sell it.','But the lanterns flicker. Someone is stealing their fire and hiding it in the deep places.','Clear a hard dungeon, break the Vigil of Bones, and grow strong enough to matter.'],
 ch:[{n:'A Business Proposal',o:{k:'talk'},d:'Speak with Merchant-Prince Oren in Ashfall Market.'},{n:'Hard Ground',o:{k:'dungeon',d:1},d:'Clear any dungeon on Hard.'},{n:'Vigil of Bones',o:{k:'raid',i:0},d:'Clear the raid Vigil of Bones.'},{n:'Worth the Price',o:{k:'level',lv:60},d:'Reach level 60.'}]},
{n:'Ships of the Dead',hub:8,giver:'Harbormaster Neve',pal:'npcSailor',intro:['The dead sail into my harbor every night. They pay their mooring fees in old coins.','Last night one paid me with a lantern-shard. Stolen fire, I would wager.','Climb the tower to see where they sail from, pass the old trials, and break the siege at the keep.'],
 ch:[{n:'Mooring Fees',o:{k:'talk'},d:'Speak with Harbormaster Neve at Mourning Harbor.'},{n:'Crow’s Nest',o:{k:'tower',f:25},d:'Reach floor 25 of the Tower of Aelmoor.'},{n:'Twice Tested',o:{k:'trial',n:2},d:'Complete two different trials.'},{n:'Siege of the Keep',o:{k:'raid',i:1},d:'Clear the raid Siege of the Abyssal Keep.'}]},
{n:'The Hunt',hub:9,giver:'Huntmaster Kael Rowan',pal:'npcHunter',intro:['We hunt what hunts the red wood. Lately, that means everything.','The stolen fire went into the Colossus’s heart before it fell. Someone carried it out.','Clear a nightmare dungeon, cull the wood, and tear open the Heart of the Colossus.'],
 ch:[{n:'Join the Hunt',o:{k:'talk'},d:'Speak with Huntmaster Kael Rowan at Bloodroot Camp.'},{n:'Nightmare Delve',o:{k:'dungeon',d:2},d:'Clear any dungeon on Nightmare.'},{n:'The Cull',o:{k:'kill',n:60},d:'Defeat 60 foes anywhere.'},{n:'Heart of the Colossus',o:{k:'raid',i:2},d:'Clear the raid Heart of the Colossus.'}]},
{n:'The Door in the Night',hub:10,giver:'Gatekeeper Morrow',pal:'npcGate',intro:['I keep a door that opens onto nothing. For a thousand years nothing came through.','This week, footsteps. A thief carrying seven stolen flames, walking toward the void.','Climb, prove yourself, and grow strong. When you are ready, I will open the door.'],
 ch:[{n:'Footsteps',o:{k:'talk'},d:'Speak with Gatekeeper Morrow at the Obsidian Gate.'},{n:'Fortieth Floor',o:{k:'tower',f:40},d:'Reach floor 40 of the Tower of Aelmoor.'},{n:'Thrice Tested',o:{k:'trial',n:3},d:'Complete three different trials.'},{n:'Hardened',o:{k:'level',lv:120},d:'Reach level 120.'},{n:'Burning Rift',o:{k:'raid',i:3},d:'Clear the raid Furnace Ascendant.'}]},
{n:'The Last Lantern',hub:11,giver:'Warden Hale',pal:'npcWarden',intro:['You came all this way. I am glad. I lit the first fire in Emberwatch, and I will see the last one lit.','The thief is the void wearing a crown. It wants every lantern, so it can put out the Tree.','Climb to the fiftieth floor, then walk through the door. End the Crown of the Void.'],
 ch:[{n:'Old Friends',o:{k:'talk'},d:'Speak with Warden Hale at the Last Lantern.'},{n:'Fiftieth Floor',o:{k:'tower',f:50},d:'Reach floor 50 of the Tower of Aelmoor.'},{n:'Worthy of the Flame',o:{k:'level',lv:150},d:'Reach level 150.'},{n:'Crown of the Void',o:{k:'raid',i:4},d:'Clear the raid Crown of the Void.'},{n:'The Light Returns',o:{k:'talk'},d:'Return to Warden Hale at the Last Lantern.'}]}];
const EPILOGUE=['It is done. Every lantern burns, and the Tree’s light reaches the ground again.','They will sing about you in Emberwatch. Badly, probably. But they will sing.','The tower still stands, and the dead still sail. There is always more road. Go on, Lightbringer.'];

/* side quests: two per hub */
const SIDE=[
{h:0,id:'s0a',n:'The Missing Patrol',giver:'Sergeant Brask',pal:'npcKnight',lines:['Three of my scouts went into the arches and came back hollow.','Put them to rest. They would want that.'],o:{k:'kill',n:8,ty:'hollow'},d:'Defeat 8 hollow soldiers.',rw:{gold:300,embers:600}},
{h:0,id:'s0b',n:'Oil for the Lamps',giver:'Lamplighter Pell',pal:'npcPilgrim',lines:['Every lamp in Emberwatch is running dry.','Bring me 3 Iron Ore and I can forge new wicks.'],o:{k:'give',e:0,n:3},d:'Bring 3 Iron Ore to Lamplighter Pell.',rw:{gold:250,item:1}},
{h:1,id:'s1a',n:'Grave Robbers',giver:'Gravedigger Mott',pal:'npcMiner',lines:['Skeletons keep digging themselves up and walking off with the good shovels.','Break a few. I want my shovels back.'],o:{k:'kill',n:12,ty:'skel'},d:'Defeat 12 undead skeletons.',rw:{gold:450,embers:1200}},
{h:1,id:'s1b',n:'A Candle for Every Name',giver:'Acolyte Rhea',pal:'npcNun',lines:['We light one candle for every grave. We have run out of coin for candles.','Could you donate 500 gold to the chapel?'],o:{k:'pay',n:500},d:'Donate 500 gold to Acolyte Rhea.',rw:{marks:30,item:2}},
{h:2,id:'s2a',n:'Wolves at the Root',giver:'Trapper Finch',pal:'npcHunter',lines:['Shadow wolves are gnawing the root. If they get through, the village falls.','Hunt ten of them.'],o:{k:'kill',n:10,ty:'wolf'},d:'Defeat 10 shadowed wolves.',rw:{gold:600,embers:2000}},
{h:2,id:'s2b',n:'Red Crystal Remedy',giver:'Herbalist Ivy',pal:'npcElder',lines:['The root’s bleeding can be stopped with red crystal, ground fine.','Bring me two.'],o:{k:'give',e:2,n:2},d:'Bring 2 Red Crystals to Herbalist Ivy.',rw:{gold:500,item:2}},
{h:3,id:'s3a',n:'Knights of the Other Side',giver:'Squire Cael',pal:'npcKnight',lines:['The dark knights wear our order’s old armour. It is an insult.','Defeat eight of them and I will forge you something worthy.'],o:{k:'kill',n:8,ty:'knight'},d:'Defeat 8 armored dark knights.',rw:{gold:900,item:3}},
{h:3,id:'s3b',n:'Demon Hearts',giver:'Alchemist Vex',pal:'npcMage',lines:['A demon’s heart, boiled with salt, makes the finest lamp oil.','Three, please. Fresh-ish.'],o:{k:'give',e:5,n:3},d:'Bring 3 Demon Hearts to Alchemist Vex.',rw:{gold:1200,marks:40}},
{h:4,id:'s4a',n:'Quiet the Constructs',giver:'Miner Dagny',pal:'npcMiner',lines:['The arcane constructs keep collapsing our tunnels.','Six of them, smashed. Please.'],o:{k:'kill',n:6,ty:'construct'},d:'Defeat 6 arcane constructs.',rw:{gold:1400,embers:5000}},
{h:4,id:'s4b',n:'The Deep Shaft',giver:'Prospector Hollis',pal:'npcMiner',lines:['The old shaft goes down into the Resonant Depths. Nobody comes back up.','Clear it, and the singing might return.'],o:{k:'dungeon',i:4,d:0},d:'Clear the Resonant Depths.',rw:{marks:60,item:3}},
{h:5,id:'s5a',n:'Restless Spirits',giver:'Priestess Oriel',pal:'npcNun',lines:['The ghosts on the steps were pilgrims once.','Free fifteen of them.'],o:{k:'kill',n:15,ty:'ghost'},d:'Defeat 15 spectral ghosts.',rw:{gold:1600,embers:7000}},
{h:5,id:'s5b',n:'Reliquary of Ash',giver:'Brother Tam',pal:'npcPilgrim',lines:['The sanctum’s relics were carried into the Reliquary below.','Recover them. Clear the reliquary.'],o:{k:'dungeon',i:5,d:0},d:'Clear the Reliquary of Ash.',rw:{marks:70,item:3}},
{h:6,id:'s6a',n:'Drakes on the Wind',giver:'Watcher Lune',pal:'npcMage',lines:['Shadow drakes circle the spire every dusk.','Bring down eight.'],o:{k:'kill',n:8,ty:'drake'},d:'Defeat 8 shadow drakes.',rw:{gold:2200,embers:10000}},
{h:6,id:'s6b',n:'Rift Survey',giver:'Cartographer Sel',pal:'npcGate',lines:['I am mapping the Rift of Unmaking. From a distance.','You go. Clear it. I will draw.'],o:{k:'dungeon',i:6,d:0},d:'Clear the Rift of Unmaking.',rw:{marks:90,item:4}},
{h:7,id:'s7a',n:'Market Protection',giver:'Guard Captain Rook',pal:'npcKnight',lines:['Merchants pay me to keep the peace. I pay you to keep it for me.','Defeat 40 foes, anywhere you like.'],o:{k:'kill',n:40},d:'Defeat 40 foes anywhere.',rw:{gold:3000,marks:50}},
{h:7,id:'s7b',n:'A Rare Gem',giver:'Jeweler Amarante',pal:'npcMerchant',lines:['A sapphire for the merchant-prince’s new crown.','Bring me one and name your price. Well, my price.'],o:{k:'give',e:8,n:1},d:'Bring 1 Sapphire to Jeweler Amarante.',rw:{gold:2500,item:4}},
{h:8,id:'s8a',n:'Climb for the Captain',giver:'First Mate Gully',pal:'npcSailor',lines:['The captain wants to know what sails above the tower’s fifteenth floor.','Go look.'],o:{k:'tower',f:15},d:'Reach floor 15 of the tower.',rw:{marks:80,embers:15000}},
{h:8,id:'s8b',n:'Cargo of Souls',giver:'Smuggler Wren',pal:'npcSailor',lines:['I deal in soul stones. Do not ask where they come from.','Bring me two.'],o:{k:'give',e:11,n:2},d:'Bring 2 Soul Stones to Smuggler Wren.',rw:{gold:5000,item:4}},
{h:9,id:'s9a',n:'Hound Season',giver:'Tracker Joss',pal:'npcHunter',lines:['Abyssal hounds have come up out of the keep and into our wood.','Twelve pelts.'],o:{k:'kill',n:12,ty:'hound'},d:'Defeat 12 abyssal hounds.',rw:{gold:5500,embers:30000}},
{h:9,id:'s9b',n:'Trial by Blood',giver:'Bloodsworn Ada',pal:'npcHunter',lines:['Our hunters prove themselves in the old trials.','Finish one, and you are one of us.'],o:{k:'trial',n:1},d:'Complete any trial.',rw:{marks:100,item:4}},
{h:10,id:'s10a',n:'Void-Touched',giver:'Seer Imogen',pal:'npcMage',lines:['Void beasts gather at the gate like moths at a lamp.','Twenty of them, gone.'],o:{k:'kill',n:20,ty:'voidling'},d:'Defeat 20 void beasts.',rw:{gold:8000,embers:60000}},
{h:10,id:'s10b',n:'The Long Climb',giver:'Old Climber Ferro',pal:'npcPilgrim',lines:['I climbed to the thirtieth floor in my youth. Show me you can match it.'],o:{k:'tower',f:30},d:'Reach floor 30 of the tower.',rw:{marks:150,item:5}},
{h:11,id:'s11a',n:'Every Last Shadow',giver:'Lantern-Keeper Bel',pal:'npcNun',lines:['The final lantern draws every shadow left in Aelmoor.','Defeat one hundred foes so the light can breathe.'],o:{k:'kill',n:100},d:'Defeat 100 foes anywhere.',rw:{gold:15000,marks:200}},
{h:11,id:'s11b',n:'Summit of the Tower',giver:'Warden-Captain Lys',pal:'npcKnight',lines:['They say the hundredth floor looks out over every lantern at once.','I would like to know if that is true.'],o:{k:'tower',f:100},d:'Reach floor 100 of the tower.',rw:{marks:500,item:5}}];

/* challenge content */
const DUNGEONS=[
{n:'Catacombs of the Fallen Arch',z:0},{n:'Ossuary of Whispers',z:1},{n:'Broodnest Hollow',z:2},{n:'Furnace of the Keep',z:3},{n:'Resonant Depths',z:4},{n:'Reliquary of Ash',z:5},{n:'Rift of Unmaking',z:6}];
const DIFFS=[{n:'Normal',t:1,hm:1.2,mk:15},{n:'Hard',t:3,hm:1.6,mk:35},{n:'Nightmare',t:6,hm:2.2,mk:80}];
const RAIDS=[
{n:'Vigil of Bones',theme:1,bosses:[0,1],tier:4,need:2,d:'The Warden and the Archlich, risen together.'},
{n:'Siege of the Abyssal Keep',theme:3,bosses:[2,3],tier:6,need:4,d:'The Blood Queen and the Overlord hold the keep.'},
{n:'Heart of the Colossus',theme:4,bosses:[4,5],tier:8,need:5,d:'The Colossus wakes with the Templar at its side.'},
{n:'Furnace Ascendant',theme:3,bosses:[3,4,5],tier:10,need:6,d:'Three great foes in a burning gauntlet.'},
{n:'Crown of the Void',theme:6,bosses:[1,3,5,6],tier:12,need:7,d:'Four great foes, ending at the Void Dragon.'}];
const TRIALS=[
{n:'Trial of Haste',d:'Defeat a great foe within two minutes.',mods:{timer:7200},kind:'boss'},
{n:'Trial of Glass',d:'Any hit is fatal. Survive four waves.',mods:{glass:1},waves:4},
{n:'Trial of the Horde',d:'Survive ten waves without rest.',mods:{},waves:10},
{n:'Trial of Silence',d:'Spells are sealed. Defeat a great foe.',mods:{noSpell:1},kind:'boss'},
{n:'Trial of the Dark Lantern',d:'Flasks are sealed. Five waves, then a great foe.',mods:{noFlask:1},waves:5,boss:1}];
const ALLY_DEF=[{n:'Aldric',c:0,role:'Vanguard'},{n:'Morwen',c:1,role:'Arcanist'},{n:'Sable',c:2,role:'Marksman'},{n:'Ilsa',c:3,role:'Healer'},{n:'Veyl',c:4,role:'Striker'},{n:'Corvin',c:5,role:'Reaper'}];

/* NPC palettes */
Object.assign(PAL,{
 npcWarden:{legs:'#3a3640',armor:'#5a5560',armorHi:'#c9a24a',skin:'#c8a888',hair:'#d8d8d8',cape:'#7a1a22',capeD:'#4a0e14',blade:0},
 npcNun:{robe:'#2a2438',robeHi:'#c9a24a',armor:'#2a2438',armorHi:'#e8e0d0',skin:'#e0c8b0',hood:'#e8e0d0',blade:0},
 npcElder:{robe:'#3a2a1a',robeHi:'#8a6a3a',armor:'#4a3a24',armorHi:'#6a5a34',skin:'#b89878',hair:'#e8e8e8',blade:0},
 npcKnight:{legs:'#2a2a34',armor:'#4a4a58',armorHi:'#8a8e98',helm:'#4a4a58',eye:'#111',cape:'#1a3a6a',capeD:'#102448',blade:0},
 npcMiner:{legs:'#3a2a1a',armor:'#5a4024',armorHi:'#7a5a34',skin:'#c89878',hood:'#8a6a20',blade:0},
 npcPilgrim:{robe:'#5a4a34',robeHi:'#8a7a54',armor:'#5a4a34',armorHi:'#8a7a54',skin:'#d8b898',hood:'#4a3a24',blade:0},
 npcMage:{robe:'#1a2a5a',robeHi:'#c9a24a',armor:'#1a2a5a',armorHi:'#4a6ab0',skin:'#d8c0a8',hair:'#8a8aa8',crown:0,blade:0},
 npcMerchant:{robe:'#5a1a3a',robeHi:'#e8c46a',armor:'#5a1a3a',armorHi:'#e8c46a',skin:'#d8b090',hair:'#2a1a10',crown:1,blade:0},
 npcSailor:{legs:'#1a2430',armor:'#2a3a4a',armorHi:'#5a6a7a',skin:'#c09878',hood:'#3a2a1a',blade:0},
 npcHunter:{legs:'#2a2018',armor:'#3a3020',armorHi:'#5a4a30',skin:'#c8a080',hood:'#2a3a20',cape:'#3a2a1a',capeD:'#24180e',blade:0},
 npcGate:{robe:'#101018',robeHi:'#b07aff',armor:'#101018',armorHi:'#b07aff',skin:'#c0b0c8',hood:'#1a1028',blade:0},
 npcVendor:{robe:'#2a3a2a',robeHi:'#c9a24a',armor:'#2a3a2a',armorHi:'#c9a24a',skin:'#d0b090',hair:'#5a3a20',blade:0}});
