// Provisional data, not approved balance.
export function fixtureContent(){
  const make=(id,role,hp,attack,range,speed,period_ticks,unlock_cost,requires_stages=[])=>({id,role,level_cap:5,range,speed,period_ticks,unlock_cost,requires_stages,levels:Array.from({length:5},(_,i)=>({hp:Math.round(hp*(100+8*i)/100),attack:Math.round(attack*(100+8*i)/100),upgrade_cost:i===4?null:[100,118,139,164][i]}))});
  return {version:"progression_fixture_v1",starter_ids:["capybara_paladin","duck_mage","turtle_guardian"],heroes:[
    make("capybara_paladin","melee",45,10,35,12,12,0),make("duck_mage","ranged",25,7,220,8,14,0),make("turtle_guardian","tank",80,4,30,8,16,0),
    make("fox_assassin","melee",30,12,35,18,9,100,["grove"]),make("owl_engineer","ranged",32,6,190,8,15,200,["grove"]),make("hamster_berserker","melee",50,15,40,10,18,250,["grove"])
  ],enemies:[{id:"mushroom",hp:20,attack:5,period_ticks:16,range:25,speed:9,base_damage:15,kill_energy_milli:100}],rules:{},stages:[
    {id:"grove",min_power:3,requires_heroes:[],requires_stages:[],first_clear_bonus:25,waves:[{reward:50,spawns:[{enemy_id:"mushroom",at:10},{enemy_id:"mushroom",at:80}]},{reward:100,spawns:[{enemy_id:"mushroom",at:10},{enemy_id:"mushroom",at:30},{enemy_id:"mushroom",at:60}]}]},
    {id:"grove_deep",min_power:5,requires_heroes:["fox_assassin"],requires_stages:["grove"],first_clear_bonus:50,waves:[{reward:100,spawns:[{enemy_id:"mushroom",at:5},{enemy_id:"mushroom",at:20},{enemy_id:"mushroom",at:35}]}]}
  ]};
}
