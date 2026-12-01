// Candidate data. Not approved balance.
export function groveContent(base){
 const x=base();
 x.version="grove_candidate_v2";
 x.enemies=[
 {id:"mushroom",hp:24,attack:5,period_ticks:16,range:25,speed:9,base_damage:12,kill_energy_milli:150},
 {id:"thorn_slime",hp:70,attack:7,period_ticks:24,range:30,speed:5,base_damage:22,kill_energy_milli:300},
 {id:"spriggan",hp:26,attack:8,period_ticks:10,range:30,speed:16,base_damage:18,kill_energy_milli:200},
 {id:"mushroom_lord",hp:240,attack:19,period_ticks:24,range:65,speed:4,base_damage:100,kill_energy_milli:0}
 ];
 const spawn=(...pairs)=>pairs.map(([enemy_id,at])=>({enemy_id,at}));
 x.stages[0].waves=[
 {reward:40,spawns:spawn(["mushroom",15],["mushroom",65],["mushroom",110])},
 {reward:60,spawns:spawn(["thorn_slime",10],["mushroom",50],["spriggan",100])},
 {reward:80,spawns:spawn(["spriggan",10],["spriggan",40],["thorn_slime",65],["mushroom",105])},
 {reward:150,spawns:spawn(["mushroom_lord",30],["mushroom",85],["spriggan",140])}
 ];
 x.stages[0].first_clear_bonus=25;
 x.stages[1].waves=[{reward:100,spawns:spawn(["thorn_slime",10],["spriggan",40],["spriggan",70],["thorn_slime",100])},{reward:200,spawns:spawn(["mushroom_lord",20],["thorn_slime",70],["spriggan",110],["spriggan",150])}];
 return x;
}
