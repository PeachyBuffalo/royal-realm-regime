# ⚔️ Realm Quest - Idle RPG Adventure

An immersive idle RPG game built using the comprehensive Items.json database. Fight monsters, collect loot, upgrade equipment, and become the ultimate hero!

## 🎮 How to Play

### Getting Started
1. Open `index.html` in your web browser
2. Your adventure begins!
3. **Choose your action** each turn:
   - ⚔️ Normal Attack (safe)
   - 💥 Heavy Attack (power)
   - ⚡ Quick Strike (risky double attack)
   - 🛡️ Block (defense)
4. Watch the enemy's action preview to counter their move
5. Toggle "▶️ Auto: OFF" to enable auto-combat (uses random actions)
6. Use "⚡ Special" when your rage meter is full
7. Reach Level 5 to unlock the Battle Arena!

### Game Features

#### 🗡️ Skill-Based Combat System
- **Strategic Action Selection**: Choose between 4 attack types each turn
  - **⚔️ Normal Attack**: Balanced damage, blocked = 1/4 damage
  - **💥 Heavy Attack**: 1.5x damage, blocked = 1/4 damage + stuns enemy
  - **⚡ Quick Strike**: Double attack when it lands, blocked = 0 damage + you get stunned (high risk/reward!)
  - **🛡️ Block**: Reduce incoming damage to 1/4, stuns heavy attackers
- **Enemy AI**: Enemies choose their own actions based on HP and strategy
- **Enemy Telegraph**: See what the enemy is preparing before you choose your action!
- **Stun Mechanics**: 
  - Stunned units skip their next turn
  - Heavy attacks blocked = stun the attacker
  - Quick strikes blocked = stun the attacker
- **Critical Hits**: All attacks can crit for bonus damage (10% base chance)
- **Rage System**: Build rage by attacking (10 per turn), unleash special attacks at 100 rage
- **Special Attacks**: Use the "⚡ Special" button when rage is full to trigger abilities
- **Progressive difficulty**: Enemies get stronger as you level up
- **Death Penalty**: 
  - Normal Combat: Lose 50% XP + 25% chance to lose equipped item
  - Arena: No penalty (just ends the tournament)

#### 🏆 Battle Arena & Spoils of War
- **Tournament Structure**: Compete in tiered arena battles with escalating difficulty
- **Level Requirements**: Arena unlocks at Level 5, with higher tiers requiring more levels
- **6 Arena Tiers**:
  - 🥉 Bronze Arena (Level 5+, 3 rounds, 1.0x difficulty)
  - 🥈 Silver Arena (Level 10+, 5 rounds, 1.5x difficulty)
  - 🥇 Gold Arena (Level 20+, 7 rounds, 2.0x difficulty)
  - 💎 Platinum Arena (Level 35+, 10 rounds, 2.5x difficulty)
  - 💠 Diamond Arena (Level 50+, 12 rounds, 3.0x difficulty)
  - 👑 Champion's Colosseum (Level 70+, 15 rounds, 4.0x difficulty)
- **Victory Rewards**: Earn massive gold, XP, and guaranteed item drops
- **Progression Choices**:
  - ⬆️ **Advance Tier**: Move to harder arena for better rewards
  - 🔄 **Retry Same Tier**: Fight new opponents at current difficulty
  - 🚪 **Leave Arena**: Return to normal combat
- **Defeat Consequences**: Learn from losses and try again
- **Strategic Depth**: Choose when to push forward or farm current tier

#### ⚡ Abilities System
- **Triggered Abilities**: Abilities activate based on conditions (crits, rage full, enemy death, etc.)
- **Passive Abilities**: Always-active bonuses that change based on your HP or other conditions
- **Conditional Buffs**:
  - Low HP (below 30%): Increased crit chance or dodge
  - Full HP: Massive attack boost
  - Critical Hits: Trigger special healing or damage effects
- **Rage Abilities**: Powerful effects that trigger when rage meter is full
- **Visual Feedback**: Abilities flash when they trigger in combat

#### 📊 Character Progression
- **Level Up**: Gain XP from defeating enemies to level up
- **Stat Point Allocation**: Customize your build with 3 stat points per level
- **Strategic Builds**: Choose to specialize or balance your stats
- **Stat Customization Options**:
  - **Attack**: +2 per point (offensive power)
  - **Defense**: +1 per point (damage reduction)
  - **Max HP**: +10 per point (survivability)
  - **Crit Chance**: +2% per point (critical hit rate)
  - **Dodge**: +2% per point (evasion)
  - **Speed**: +1 per point (future mechanics)
- **Equipment Bonuses**: Equip items to boost your stats further
- **Full Heal on Level**: Restore to max HP when leveling up

#### 🎒 Inventory & Equipment
- **Equipment Slots**:
  - ⚔️ Weapon (adds physical/elemental damage)
  - 🪖 Head (armor)
  - 👔 Chest (armor)
  - 👖 Legs (armor)
  - 📿 Amulet (accessories)
  - 💍 Ring (accessories)

- **Inventory Management**:
  - Click items to view details, stats, and actions
  - Equip items that match your level requirement
  - Sell unwanted items for gold
  - Collect materials for upgrades

#### ⚡ Item Upgrade System
- Find items with upgrade paths
- Collect required materials (Stone, Ore, Wood, Essences)
- Upgrade items to more powerful versions
- Upgraded items have better stats and higher levels

#### 💰 Economy
- **Gold**: Earned from defeating enemies, used to buy items
- **Gems**: Premium currency (future use)
- **Materials**: Used for upgrading items

### Monster Types
- 👹 **Goblin** - Weak but common
- 🧌 **Orc** - Strong melee fighter
- 💀 **Skeleton** - Undead warrior
- 🗡️ **Dark Knight** - Heavily armored foe
- 🐉 **Dragon** - Powerful and dangerous
- 😈 **Demon** - High damage dealer
- 🟢 **Slime** - Easy target
- 🧟 **Zombie** - Slow but tough

### Item Rarity System
Items come in different rarities, each with distinct visual indicators:

- **Common** (Gray) - Basic items
- **Uncommon** (Green) - Slightly better stats
- **Rare** (Blue) - Good stat bonuses
- **Epic** (Purple) - Powerful equipment
- **Legendary** (Gold) - The best of the best

### Stats Explained

#### Offensive Stats
- **⚔️ Attack**: Base damage you deal
- **💥 Crit**: Chance to deal critical hits (2x damage)
- **Weapon Damage**: Additional damage from equipped weapons (Physical, Fire, Lightning, Shadow)

#### Defensive Stats
- **🛡️ Defense**: Reduces incoming damage
- **🌀 Dodge**: Chance to completely avoid attacks (shown as %)

#### Resource Stats
- **⚡ Rage**: Build up to 100 to unleash special attacks
  - Gain 10 rage per normal attack
  - Some abilities grant bonus rage
  - Resets to 0 after using special attack

#### Utility Stats
- **⚡ Speed**: Affects turn order and special abilities (future use)
- **Resistances**: Reduce specific elemental damage types
  - Fire Resist
  - Lightning Resist
  - Shadow Resist

### Active Abilities List

The game features several unique abilities that activate under different conditions:

#### Triggered Abilities
- **Critical Recovery** (OnCrit): Heal 5% HP on critical hit
- **Rage Recovery** (OnRageFull): Heal 20% HP when rage is full
- **Thunderstrike** (OnRageFull): Unleash massive lightning damage when rage is full
- **Battle Fury** (OnEnemyDeath): Gain 25 rage when an enemy dies

#### Passive Abilities
- **Desperation Strike** (Low HP): +20% crit chance when HP below 30%
- **Full Power** (Full HP): +30% attack when HP is 100%
- **Evasive Maneuvers** (Low HP): +20% dodge when HP below 30%

*Note: Abilities are unlocked by equipping items or reaching certain milestones in the game.*

### Combat Action Strategy

#### Attack Type Breakdown

**⚔️ Normal Attack** (Safe Choice)
- **Damage**: 100% base damage
- **Vs Block**: 25% damage still goes through
- **Risk**: Low
- **When to use**: Consistent damage, safe option

**💥 Heavy Attack** (High Damage)
- **Damage**: 150% base damage
- **Vs Block**: 25% damage + enemy stunned
- **Risk**: Medium (gives enemy intel)
- **When to use**: When enemy is low HP or you see them not blocking

**⚡ Quick Strike** (High Risk/Reward)
- **Damage**: 200% damage (double attack!)
- **Vs Block**: 0 damage + YOU get stunned
- **Risk**: Very High
- **When to use**: When enemy is attacking (not blocking) or you're confident

**🛡️ Block** (Defensive)
- **Effect**: Reduce all damage to 25%
- **Bonus**: Stuns heavy attackers and quick strikers
- **Risk**: Low
- **When to use**: Low HP, enemy telegraphs heavy/quick attack

#### Mind Games & Counter-Play

**Reading the Enemy:**
- Enemy shows their action before you choose
- Use this intel to counter their move
- Block when you see heavy/quick incoming
- Attack when you see them blocking

**Baiting Strategies:**
- Low HP enemies often block (punish with heavy for stun)
- Low HP you = enemies go aggressive (block to survive + stun)
- Mix up your patterns to stay unpredictable

**Stun Exploitation:**
- Stunned enemies can't act next turn
- Use heavy or quick against stunned enemies for free damage
- Being stunned is very dangerous - avoid quick strikes when unsure

### Level Up Customization

When you level up, the game pauses and presents you with a **Stat Allocation Screen**:

1. **Gain 3 Stat Points** per level
2. **Allocate freely** - use +/- buttons to distribute points across 6 stats
3. **Plan your build** - Create specialized or balanced characters
4. **Auto-combat pauses** automatically during level up
5. **Confirm when ready** - Apply changes and resume combat

#### Build Archetypes

**Glass Cannon** (High Risk, High Reward)
- Max out Attack and Crit Chance
- Ignore Defense and HP
- Rely on high damage to kill enemies quickly

**Tank** (Survivability Focus)
- Prioritize Max HP and Defense
- Add some Dodge for evasion
- Sustain through long fights

**Critical Assassin** (Burst Damage)
- Stack Crit Chance and Attack
- Use "Critical Recovery" ability for healing
- Dodge to avoid damage

**Balanced Fighter** (Versatile)
- Distribute points evenly
- Adapt to any situation
- Good for beginners

**Dodge Master** (Evasion Build)
- Max Dodge and stack defensive stats
- Avoid most attacks entirely
- Works great with low HP abilities

### Arena Strategy Guide

#### When to Enter Arena
- **Level 5 Minimum**: Arena unlocks at level 5 - focus on leveling first!
- **Strong Equipment**: Make sure you have good gear equipped
- **Level Appropriate**: Match or exceed the tier's recommended level
- **Full Resources**: Enter with full HP and rage meter ready
- **Build Optimized**: Have your stat allocation strategy decided

#### Arena Progression Strategy
1. **Level Up First**: Reach level 5 before attempting Bronze Arena
2. **Start Conservative**: Begin with Bronze Arena to learn mechanics
3. **Farm or Push**: After victory, decide:
   - Need better gear? → Retry same tier for guaranteed rewards
   - Feel strong? → Advance to next tier for challenge
4. **Know Your Limits**: Higher tiers = harder enemies but way better rewards
5. **Defeat Recovery**: Lost? Retry the same tier or drop down to rebuild

#### Arena Rewards By Tier
- **Bronze** 🥉 (Lvl 5+): 100 gold, 50 XP, 30% item chance
- **Silver** 🥈 (Lvl 10+): 250 gold, 150 XP, 50% item chance
- **Gold** 🥇 (Lvl 20+): 500 gold, 300 XP, 70% item chance
- **Platinum** 💎 (Lvl 35+): 1,000 gold, 600 XP, 85% item chance
- **Diamond** 💠 (Lvl 50+): 2,000 gold, 1,200 XP, 100% item chance
- **Champion's** 👑 (Lvl 70+): 5,000 gold, 3,000 XP, 100% item chance (multiple drops!)

### Tips & Strategies

1. **Master Combat Actions**: Learn when to use each attack type - this is skill-based!
2. **Read Enemy Telegraphs**: Enemy shows their action first - use this to your advantage
3. **Quick Strike Timing**: Only use when enemy is NOT blocking (high risk but huge reward)
4. **Block Smartly**: Block heavy attacks and quick strikes to stun enemies
5. **Equip Starter Items**: Equip the starter amulets to boost your early game stats
6. **Level Requirements**: Check item level requirements before trying to equip
7. **Plan Your Build**: Decide on a character archetype early and stick to it
8. **Arena Advantage**: Use arena to get massive rewards with NO death penalty!
9. **Avoid Death**: Dying in normal combat costs you:
   - 50% of your current XP (major setback!)
   - Possible equipment loss (25% chance)
   - Consider arena for safer progression
10. **Item Insurance**: Keep backup gear in inventory in case you lose equipment to death
11. **Rage Management**: Save your rage for tough enemies or when you need healing
12. **Ability Synergy**: Combine abilities like "Battle Fury" with multiple weak enemies for quick rage building
13. **HP Tactics**: 
   - Stay at full HP for the "Full Power" attack boost
   - Drop to low HP intentionally to trigger "Desperation Strike" or "Evasive Maneuvers"
14. **Critical Builds**: Stack crit chance to trigger "Critical Recovery" for sustain in long arena fights
15. **Stat Point Strategy**: You can specialize in 1-2 stats or spread points evenly
16. **Arena Prep**: Before entering higher tiers, upgrade your best equipment
17. **Upgrade Path**: Look for items with upgrade options to build powerful equipment sets
18. **Balance Stats**: Don't focus only on attack - defense, dodge, and crit are crucial (unless going glass cannon!)
19. **Material Management**: Save rare materials for upgrading epic/legendary items
20. **Auto-Combat**: Enable auto-combat (uses random actions) or play manually for skillful play

### Game Progression Tips

**Early Game (Level 1-4)**
- Equip any items you find
- Focus on leveling up quickly to unlock arena
- Fight normal enemies to reach level 5
- Collect materials for future upgrades
- Sell common items you don't need for gold
- Decide on your build archetype

**Early-Mid Game (Level 5-10)**
- **Arena unlocked!** Start with Bronze Arena for easy rewards
- Farm Bronze Arena for consistent gold and items
- Continue leveling through arena victories
- Begin building focused equipment sets
- Prepare for Silver Arena at level 10

**Mid Game (Level 11-35)**
- Progress through Silver → Gold → Platinum Arenas
- Upgrade your favorite items with materials
- Balance your stats (attack, defense, dodge)
- Farm arena tiers for consistent item drops
- Focus stat points on your chosen archetype
- Silver (10+), Gold (20+), Platinum (35+)

**Late Game (Level 36-70)**
- Conquer Diamond Arena (Level 50+)
- Min-max your equipment with perfect stat combinations
- Fully upgrade epic/legendary items
- Reach Level 70 for Champion's Colosseum access
- Farm Champion's for maximum rewards
- Tackle the strongest monsters

**End Game (Level 70+)**
- Farm Champion's Colosseum for ultimate rewards
- Perfect your build with legendary items
- Push your character to maximum potential
- Build the ultimate hero!

**Arena Progression Path**
1. Levels 1-4: Normal combat only (arena locked)
2. Levels 5-9: Bronze Arena unlocked! (learn the system)
3. Levels 10-19: Silver Arena (better rewards)
4. Levels 20-34: Gold Arena (solid gear)
5. Levels 35-49: Platinum Arena (great items)
6. Levels 50-69: Diamond Arena (epic loot)
7. Levels 70+: Champion's Colosseum (maximum rewards!)

## 🎨 Game Interface

### Main Panels
1. **Character Panel** (Left): View your hero's stats, HP, XP, and level
2. **Combat Panel** (Left): Battle arena with enemy information and combat log
3. **Equipment Panel** (Center): Manage your equipped gear
4. **Inventory Panel** (Right): Browse and manage items and materials

### Item Modal
Click any item to open a detailed view showing:
- Item name and rarity
- Description
- Stat bonuses/penalties
- Level requirements
- Upgrade requirements (if applicable)
- Actions: Equip, Upgrade, or Sell

## 🛠️ Technical Details

### Technologies Used
- **HTML5**: Game structure
- **CSS3**: Modern, responsive UI with gradient effects
- **Vanilla JavaScript**: Game logic and mechanics
- **JSON**: Item database (13,860 lines of item data!)

### Features Implemented
- ✅ **Skill-Based Combat System** - 4 action types with rock-paper-scissors mechanics!
- ✅ **Enemy Telegraph System** - See enemy actions before choosing yours
- ✅ **Stun Mechanics** - Block heavy/quick attacks to stun enemies
- ✅ **Strategic Depth** - Counter-play, baiting, and mind games
- ✅ Real-time combat system with auto-combat toggle
- ✅ Critical hit mechanics (bonus damage on all attack types)
- ✅ Rage system with special attacks
- ✅ Dynamic ability system with multiple trigger types
- ✅ Triggered abilities (OnCrit, OnRageFull, OnEnemyDeath)
- ✅ Passive conditional abilities (HP-based buffs)
- ✅ Character progression and leveling
- ✅ **Stat point allocation system** - Customize your build on level up!
- ✅ **Build diversity** - 6 different stats to allocate (Attack, Defense, HP, Crit, Dodge, Speed)
- ✅ Auto-pause on level up for strategic planning
- ✅ **Battle Arena System** - Tournament-style combat with 6 difficulty tiers!
- ✅ **Spoils of War** - Massive rewards for arena victories
- ✅ **Arena Progression** - Advance, retry, or leave based on performance
- ✅ **Tiered Difficulty** - Enemies scale 1x to 4x harder in arenas
- ✅ **Guaranteed Loot** - Up to 100% item drop chance in top tiers
- ✅ Equipment system with 6 slot types
- ✅ Inventory management
- ✅ Item upgrade mechanics
- ✅ Material collection and crafting
- ✅ Monster variety with scaling difficulty
- ✅ Advanced stat calculation system (Attack, Defense, Crit, Dodge)
- ✅ Loot drop system
- ✅ Responsive UI design with ability panel and arena status
- ✅ Combat log with scrolling history
- ✅ Visual feedback for ability triggers
- ✅ Beautiful level-up modal with stat allocation interface
- ✅ Stunning arena selection and rewards modals

### Data Loaded
The game loads from the comprehensive `Items.json` database containing:
- Equipment items (weapons, armor, accessories)
- Crafting materials
- Currency items
- Upgrade paths and requirements
- Stat modifiers and abilities

## 🚀 Future Enhancements

Potential features for future development:
- ✅ ~~Skills and abilities system~~ (Implemented!)
- Ability customization and loadouts
- More ability types (DoT, AoE, Buffs)
- Ability cooldown system
- Combo abilities (chain effects)
- Multiple character classes
- Boss battles with unique mechanics
- Achievement system
- Prestige/rebirth mechanics
- Multiplayer trading
- Dungeon exploration
- Quest system
- Pet companions with their own abilities
- Enchantment system
- Skill trees and talent points

## 📝 Credits

Game developed using the Items.json database from SimpleVG project.

---

**Enjoy your adventure in Realm Quest! May fortune favor your battles!** ⚔️🛡️

