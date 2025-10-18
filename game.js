// Game State
let gameState = {
    player: {
        level: 1,
        xp: 0,
        xpToNextLevel: 150, // Increased from 100
        hp: 150,
        maxHp: 150,
        baseAttack: 12,
        baseDefense: 8,
        baseSpeed: 5,
        baseDodge: 0.08,
        baseCrit: 0.12,
        rage: 0,
        maxRage: 100,
        gold: 0,
        gems: 0,
        statPoints: 0
    },
    pendingStatAllocation: {
        attack: 0,
        defense: 0,
        maxhp: 0,
        crit: 0,
        dodge: 0,
        speed: 0
    },
    currentEnemy: null,
    equipment: {
        Weapon: null,
        Head: null,
        Chest: null,
        Legs: null,
        Amulet: null,
        Ring: null
    },
    inventory: [],
    materials: [],
    itemDatabase: {},
    activeAbilities: [],
    abilityDefinitions: {},
    combatInterval: null,
    autoAttackInterval: null,
    autoCombatEnabled: false,
    autoCombatConfig: {
        normal: 'occasionally',
        heavy: 'occasionally',
        quick: 'occasionally',
        block: 'occasionally'
    },
    arena: {
        inArena: false,
        currentTier: 1,
        currentRound: 0,
        totalRounds: 5,
        victoriesInRound: 0,
        defeatsInRound: 0
    },
    combat: {
        playerStunned: false,
        enemyStunned: false,
        playerAction: null,
        enemyAction: null,
        awaitingPlayerAction: false
    },
    resting: false,
    restCooldown: 0,
    merchant: {
        inventory: [],
        lastInventoryUpdate: 0,
        nextInventoryUpdate: 0, // When to refresh inventory
        inventoryRefreshInterval: 3 // Refresh every 3 battles
    },
    enchantments: {
        // Available enchantments for items
        fire: { name: "Fire", icon: "🔥", damageBonus: 5, description: "+5 Fire Damage" },
        ice: { name: "Ice", icon: "❄️", damageBonus: 4, description: "+4 Ice Damage" },
        lightning: { name: "Lightning", icon: "⚡", damageBonus: 6, description: "+6 Lightning Damage" },
        poison: { name: "Poison", icon: "☠️", damageBonus: 3, description: "+3 Poison Damage" },
        holy: { name: "Holy", icon: "✨", damageBonus: 7, description: "+7 Holy Damage" },
        shadow: { name: "Shadow", icon: "🌑", damageBonus: 5, description: "+5 Shadow Damage" }
    }
};

// Monster Templates (XP rewards balanced for meaningful progression)
const monsterTemplates = [
    { name: "Goblin", emoji: "👹", hpMultiplier: 1, attackMultiplier: 0.8, xpReward: 20, goldMin: 8, goldMax: 18 },
    { name: "Orc", emoji: "🧌", hpMultiplier: 1.5, attackMultiplier: 1.2, xpReward: 30, goldMin: 15, goldMax: 30 },
    { name: "Skeleton", emoji: "💀", hpMultiplier: 1.2, attackMultiplier: 1, xpReward: 25, goldMin: 12, goldMax: 25 },
    { name: "Dark Knight", emoji: "🗡️", hpMultiplier: 2, attackMultiplier: 1.5, xpReward: 40, goldMin: 25, goldMax: 45 },
    { name: "Dragon", emoji: "🐉", hpMultiplier: 3, attackMultiplier: 2, xpReward: 70, goldMin: 60, goldMax: 110 },
    { name: "Demon", emoji: "😈", hpMultiplier: 2.5, attackMultiplier: 1.8, xpReward: 55, goldMin: 40, goldMax: 70 },
    { name: "Slime", emoji: "🟢", hpMultiplier: 0.8, attackMultiplier: 0.6, xpReward: 15, goldMin: 5, goldMax: 15 },
    { name: "Zombie", emoji: "🧟", hpMultiplier: 1.3, attackMultiplier: 0.9, xpReward: 25, goldMin: 15, goldMax: 27 }
];

// Arena Tiers
const arenaTiers = [
    {
        tier: 1,
        name: "Bronze Arena",
        emoji: "🥉",
        rounds: 3,
        difficultyMultiplier: 1.0,
        requiredLevel: 5,
        rewards: { gold: 100, xp: 50, itemChance: 0.3 }
    },
    {
        tier: 2,
        name: "Silver Arena",
        emoji: "🥈",
        rounds: 5,
        difficultyMultiplier: 1.5,
        requiredLevel: 10,
        rewards: { gold: 250, xp: 150, itemChance: 0.5 }
    },
    {
        tier: 3,
        name: "Gold Arena",
        emoji: "🥇",
        rounds: 7,
        difficultyMultiplier: 2.0,
        requiredLevel: 20,
        rewards: { gold: 500, xp: 300, itemChance: 0.7 }
    },
    {
        tier: 4,
        name: "Platinum Arena",
        emoji: "💎",
        rounds: 10,
        difficultyMultiplier: 2.5,
        requiredLevel: 35,
        rewards: { gold: 1000, xp: 600, itemChance: 0.85 }
    },
    {
        tier: 5,
        name: "Diamond Arena",
        emoji: "💠",
        rounds: 12,
        difficultyMultiplier: 3.0,
        requiredLevel: 50,
        rewards: { gold: 2000, xp: 1200, itemChance: 1.0 }
    },
    {
        tier: 6,
        name: "Champion's Colosseum",
        emoji: "👑",
        rounds: 15,
        difficultyMultiplier: 4.0,
        requiredLevel: 70,
        rewards: { gold: 5000, xp: 3000, itemChance: 1.0 }
    }
];

// Ability Definitions (inspired by ability mechanics)
const abilityDefinitions = {
    BasicRageHeal: {
        id: 'BasicRageHeal',
        name: 'Warrior\'s Will',
        trigger: 'OnRageFull',
        description: 'Heal 15% HP when using Special',
        effect: (gameState) => {
            const healAmount = Math.floor(gameState.player.maxHp * 0.15);
            gameState.player.hp = Math.min(gameState.player.maxHp, gameState.player.hp + healAmount);
            addCombatLog(`💚 Warrior's Will! Healed ${healAmount} HP!`);
        }
    },
    HealOnRage: {
        id: 'HealOnRage',
        name: 'Rage Recovery',
        trigger: 'OnRageFull',
        description: 'Heal 20% HP when rage is full',
        effect: (gameState) => {
            const healAmount = Math.floor(gameState.player.maxHp * 0.2);
            gameState.player.hp = Math.min(gameState.player.maxHp, gameState.player.hp + healAmount);
            addCombatLog(`💚 Rage Recovery! Healed ${healAmount} HP!`);
        }
    },
    HealOnCrit: {
        id: 'HealOnCrit',
        name: 'Critical Recovery',
        trigger: 'OnCrit',
        description: 'Heal 5% HP on critical hit',
        effect: (gameState) => {
            const healAmount = Math.floor(gameState.player.maxHp * 0.05);
            gameState.player.hp = Math.min(gameState.player.maxHp, gameState.player.hp + healAmount);
            addCombatLog(`💚 Critical Recovery! Healed ${healAmount} HP!`);
        }
    },
    LowHpCritBoost: {
        id: 'LowHpCritBoost',
        name: 'Desperation Strike',
        trigger: 'Passive',
        description: 'Crit chance +20% when HP below 30%',
        effect: () => {} // Passive, handled in stat calculation
    },
    HighHpAttackBoost: {
        id: 'HighHpAttackBoost',
        name: 'Full Power',
        trigger: 'Passive',
        description: 'Attack +30% when HP is 100%',
        effect: () => {} // Passive, handled in stat calculation
    },
    RageOnEnemyDeath: {
        id: 'RageOnEnemyDeath',
        name: 'Battle Fury',
        trigger: 'OnEnemyDeath',
        description: 'Gain 25 rage on enemy death',
        effect: (gameState) => {
            gameState.player.rage = Math.min(gameState.player.maxRage, gameState.player.rage + 25);
            addCombatLog(`⚡ Battle Fury! +25 Rage!`);
        }
    },
    LowHpDodgeBoost: {
        id: 'LowHpDodgeBoost',
        name: 'Evasive Maneuvers',
        trigger: 'Passive',
        description: 'Dodge +20% when HP below 30%',
        effect: () => {} // Passive, handled in stat calculation
    },
    LightningOnRage: {
        id: 'LightningOnRage',
        name: 'Thunderstrike',
        trigger: 'OnRageFull',
        description: 'Unleash lightning bolt when rage is full',
        effect: (gameState) => {
            if (!gameState.currentEnemy) return;
            const damage = Math.floor(gameState.player.baseAttack * 3);
            gameState.currentEnemy.hp = Math.max(0, gameState.currentEnemy.hp - damage);
            addCombatLog(`⚡ Thunderstrike! Dealt ${damage} lightning damage!`);
        }
    },
    // New abilities for better item variety
    CritHeal: {
        id: 'CritHeal',
        name: 'Critical Recovery',
        trigger: 'OnCrit',
        description: 'Heal 25% HP on critical hits',
        effect: (gameState) => {
            const healAmount = Math.floor(gameState.player.maxHp * 0.25);
            gameState.player.hp = Math.min(gameState.player.maxHp, gameState.player.hp + healAmount);
            addCombatLog(`💚 Critical Recovery! Healed ${healAmount} HP!`);
        }
    },
    BlockCounter: {
        id: 'BlockCounter',
        name: 'Counter Strike',
        trigger: 'OnBlock',
        description: 'Counter-attack when blocking enemy attacks',
        effect: (gameState) => {
            const counterDamage = Math.floor(gameState.player.baseAttack * 0.8);
            gameState.currentEnemy.hp = Math.max(0, gameState.currentEnemy.hp - counterDamage);
            addCombatLog(`⚔️ Counter Strike! Dealt ${counterDamage} damage!`);
        }
    },
    FireDamage: {
        id: 'FireDamage',
        name: 'Burning Strike',
        trigger: 'OnAttack',
        description: 'Add +5 Fire damage to all attacks',
        effect: (gameState) => {
            // This will be handled in damage calculation
            addCombatLog(`🔥 Burning Strike! +5 Fire damage!`);
        }
    },
    IceDamage: {
        id: 'IceDamage',
        name: 'Frost Bite',
        trigger: 'OnAttack',
        description: 'Add +4 Ice damage and slow enemies',
        effect: (gameState) => {
            addCombatLog(`❄️ Frost Bite! +4 Ice damage!`);
        }
    },
    LightningDamage: {
        id: 'LightningDamage',
        name: 'Thunder Strike',
        trigger: 'OnAttack',
        description: 'Add +6 Lightning damage with chain effect',
        effect: (gameState) => {
            addCombatLog(`⚡ Thunder Strike! +6 Lightning damage!`);
        }
    },
    Lifesteal: {
        id: 'Lifesteal',
        name: 'Vampiric Touch',
        trigger: 'OnAttack',
        description: 'Heal 10% of damage dealt',
        effect: (gameState) => {
            // This will be handled in damage calculation
            addCombatLog(`🩸 Vampiric Touch! Life stolen!`);
        }
    },
    RageBoost: {
        id: 'RageBoost',
        name: 'Berserker\'s Fury',
        trigger: 'OnTurnStart',
        description: 'Gain +2 Rage per turn',
        effect: (gameState) => {
            gameState.player.rage = Math.min(gameState.player.maxRage, gameState.player.rage + 2);
            addCombatLog(`⚡ Berserker's Fury! +2 Rage!`);
        }
    }
};

// Load Items Database
async function loadItemsDatabase() {
    try {
        console.log('=== LOADING ITEMS DATABASE ===');
        console.log('Attempting to fetch Items.json...');
        
        const response = await fetch(`Items.json?t=${Date.now()}&v=2`, {
            cache: 'no-cache',
            headers: {
                'Cache-Control': 'no-cache'
            }
        });
        console.log('Fetch response status:', response.status);
        console.log('Fetch response ok:', response.ok);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const items = await response.json();
        console.log('Items parsed successfully');
        console.log('Number of items:', Object.keys(items).length);
        
        gameState.itemDatabase = items;
        console.log('Items loaded into gameState:', Object.keys(gameState.itemDatabase).length);
        
        // Show first few item keys
        const keys = Object.keys(items);
        console.log('First 10 item keys:', keys.slice(0, 10));
        console.log('Looking for RustyDagger:', keys.includes('RustyDagger'));
        console.log('Looking for LeatherArmor:', keys.includes('LeatherArmor'));
        
        return items;
    } catch (error) {
        console.error('Error loading items:', error);
        console.error('Error details:', error.message);
        console.error('Error stack:', error.stack);
        return {};
    }
}

// Save/Load System
function saveGame() {
    try {
        // Create a clean save object (exclude intervals and temporary state)
        const saveData = {
            player: gameState.player,
            pendingStatAllocation: gameState.pendingStatAllocation,
            currentEnemy: gameState.currentEnemy,
            equipment: gameState.equipment,
            inventory: gameState.inventory,
            materials: gameState.materials,
            activeAbilities: gameState.activeAbilities,
            arena: gameState.arena,
            combat: {
                playerStunned: gameState.combat.playerStunned,
                enemyStunned: gameState.combat.enemyStunned,
                playerAction: null,
                enemyAction: null,
                awaitingPlayerAction: false
            },
            resting: gameState.resting,
            restCooldown: gameState.restCooldown,
            autoCombatConfig: gameState.autoCombatConfig,
            merchant: gameState.merchant,
            saveTimestamp: Date.now()
        };
        
        localStorage.setItem('realmquest_save', JSON.stringify(saveData));
        console.log('Game saved successfully!');
        return true;
    } catch (error) {
        console.error('Error saving game:', error);
        addCombatLog('❌ Failed to save game!');
        return false;
    }
}

function loadGame() {
    try {
        const savedData = localStorage.getItem('realmquest_save');
        if (!savedData) {
            console.log('No saved game found');
            return false;
        }
        
        const saveData = JSON.parse(savedData);
        
        // Restore player state
        gameState.player = saveData.player;
        gameState.pendingStatAllocation = saveData.pendingStatAllocation || gameState.pendingStatAllocation;
        gameState.currentEnemy = saveData.currentEnemy;
        gameState.equipment = saveData.equipment;
        gameState.inventory = saveData.inventory;
        gameState.materials = saveData.materials;
        gameState.activeAbilities = saveData.activeAbilities || [];
        gameState.arena = saveData.arena || gameState.arena;
        gameState.combat.playerStunned = saveData.combat.playerStunned || false;
        gameState.combat.enemyStunned = saveData.combat.enemyStunned || false;
        gameState.resting = saveData.resting || false;
        gameState.restCooldown = saveData.restCooldown || 0;
        gameState.autoCombatConfig = saveData.autoCombatConfig || gameState.autoCombatConfig;
        gameState.merchant = saveData.merchant || gameState.merchant;
        
        console.log('Game loaded successfully!');
        return true;
    } catch (error) {
        console.error('Error loading game:', error);
        addCombatLog('❌ Failed to load save! Starting new game.');
        return false;
    }
}

function deleteSave() {
    try {
        localStorage.removeItem('realmquest_save');
        addCombatLog('💾 Save deleted! Refresh to start a new game.');
        return true;
    } catch (error) {
        console.error('Error deleting save:', error);
        return false;
    }
}

function exportSave() {
    try {
        const savedData = localStorage.getItem('realmquest_save');
        if (!savedData) {
            addCombatLog('❌ No save to export!');
            return;
        }
        
        // Create download link
        const blob = new Blob([savedData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `realmquest_save_${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        addCombatLog('💾 Save exported to file!');
    } catch (error) {
        console.error('Error exporting save:', error);
        addCombatLog('❌ Failed to export save!');
    }
}

// Initialize Game
async function initGame() {
    try {
        console.log('Initializing game...');
        await loadItemsDatabase();
        console.log('Items database loaded');
        
        // Initialize merchant
        if (!gameState.merchant.nextInventoryUpdate) {
            gameState.merchant.nextInventoryUpdate = Date.now() + (gameState.merchant.inventoryRefreshInterval * 60000);
        }
        
        // Generate initial merchant inventory
        if (gameState.merchant.inventory.length === 0) {
            gameState.merchant.inventory = generateMerchantInventory();
        }
        
        // Try to load saved game
        const loadedSave = loadGame();
        
        if (!loadedSave) {
            // New game - give player starter items
            giveStarterItems();
            addCombatLog('⚔️ Welcome to Realm Quest! Your adventure begins!');
            addCombatLog('💡 You start with a Rusty Dagger and Leather Armor');
            addCombatLog('💡 Click Attack to begin combat, or enable Auto-Combat');
        } else {
            addCombatLog('⚔️ Welcome back, hero! Your progress has been loaded.');
            addCombatLog(`💾 Level ${gameState.player.level} with ${gameState.player.gold} gold`);
            
            // Migrate old starter items if they exist
            migrateOldStarterItems();
        }
        
        // Update active abilities from equipped items
        updateActiveAbilities();
        
        // Spawn first enemy if none exists
        if (!gameState.currentEnemy) {
            spawnEnemy();
        }
        
        // Update UI
        console.log('About to update UI...');
        console.log('Equipment state before UI update:', gameState.equipment);
        updateUI();
        console.log('UI update complete');
        
        // Initialize merchant display
        showMerchant();
        
        // Setup event listeners
        console.log('Setting up event listeners...');
        setupEventListeners();
        console.log('Game initialization complete');
        
    } catch (error) {
        console.error('Error initializing game:', error);
        addCombatLog('❌ Failed to initialize game! Please refresh the page.');
    }
}

// Give Starter Items
function giveStarterItems() {
    console.log('Giving starter items...');
    console.log('Item database keys:', Object.keys(gameState.itemDatabase));
    
    // Add starting gold (increased for early game survival)
    gameState.player.gold = 250;
    
    // Use existing items from the database instead of creating new ones
    // Equip Rusty Dagger (level 1 weapon)
    if (gameState.itemDatabase['RustyDagger']) {
        console.log('Equipping RustyDagger');
        gameState.equipment.Weapon = 'RustyDagger';
    } else {
        console.warn('RustyDagger not found in database - creating fallback');
        // Fallback: create the item if not found (cache issue)
        gameState.itemDatabase['RustyDagger'] = {
            id: 'RustyDagger',
            name: 'Rusty Dagger',
            rarity: 'common',
            equipSlots: ['Weapon'],
            requiredLevel: 1,
            description: 'A basic dagger for new adventurers. Light and quick, but not very powerful.',
            damage: { physical: 8 },
            statModifiers: [{ stat: 'Attack', value: 2, modifierType: 'add' }],
            sellPrice: 25
        };
        gameState.equipment.Weapon = 'RustyDagger';
    }
    
    // Equip Leather Armor (level 1 armor)
    if (gameState.itemDatabase['LeatherArmor']) {
        console.log('Equipping LeatherArmor');
        gameState.equipment.Chest = 'LeatherArmor';
    } else {
        console.warn('LeatherArmor not found in database - creating fallback');
        // Fallback: create the item if not found (cache issue)
        gameState.itemDatabase['LeatherArmor'] = {
            id: 'LeatherArmor',
            name: 'Leather Armor',
            rarity: 'common',
            equipSlots: ['Chest'],
            requiredLevel: 1,
            description: 'Basic protection made from treated animal hide. Light and flexible.',
            statModifiers: [{ stat: 'Defense', value: 15, modifierType: 'add' }],
            sellPrice: 30
        };
        gameState.equipment.Chest = 'LeatherArmor';
    }
    
    console.log('Final equipment state:', gameState.equipment);
    
    // Add some materials
    addMaterial('Gold', 150);
    addMaterial('Stone', 75);
    addMaterial('Ore', 50);
}

// Migrate old starter items to new ones
function migrateOldStarterItems() {
    // Check if player has old starter items equipped
    if (gameState.equipment.Weapon === 'StarterSword') {
        // Replace with Rusty Dagger
        if (gameState.itemDatabase['RustyDagger']) {
            gameState.equipment.Weapon = 'RustyDagger';
            addCombatLog('🔄 Migrated old starter weapon to Rusty Dagger');
        }
    }
    
    if (gameState.equipment.Chest === 'StarterArmor') {
        // Replace with Leather Armor
        if (gameState.itemDatabase['LeatherArmor']) {
            gameState.equipment.Chest = 'LeatherArmor';
            addCombatLog('🔄 Migrated old starter armor to Leather Armor');
        }
    }
    
    // Remove old starter items from inventory if they exist
    gameState.inventory = gameState.inventory.filter(item => 
        item.id !== 'StarterSword' && item.id !== 'StarterArmor'
    );
    
    updateEquipmentUI();
}

// Spawn Enemy
function spawnEnemy() {
    const levelFactor = gameState.player.level;
    const template = monsterTemplates[Math.floor(Math.random() * monsterTemplates.length)];
    
    let difficultyMultiplier = 1;
    
    // If in arena, make enemies harder based on tier
    if (gameState.arena.inArena) {
        const tierData = arenaTiers.find(t => t.tier === gameState.arena.currentTier);
        if (tierData) {
            difficultyMultiplier = tierData.difficultyMultiplier;
        }
    }
    
    // Early game scaling is gentler (reduced base values and scaling)
    const enemyMaxHp = Math.floor((35 + (levelFactor * 12)) * template.hpMultiplier * difficultyMultiplier);
    const enemyAttack = Math.floor((4 + (levelFactor * 2.5)) * template.attackMultiplier * difficultyMultiplier);
    
    gameState.currentEnemy = {
        name: template.name,
        emoji: template.emoji,
        hp: enemyMaxHp,
        maxHp: enemyMaxHp,
        attack: enemyAttack,
        xpReward: Math.floor(template.xpReward * (1 + levelFactor * 0.1) * difficultyMultiplier),
        goldReward: Math.floor((template.goldMin + Math.random() * (template.goldMax - template.goldMin)) * difficultyMultiplier)
    };
    
    updateEnemyUI();
}

// Combat System - Rock-Paper-Scissors
function choosePlayerAction(action) {
    if (gameState.combat.playerStunned) {
        addCombatLog('😵 You are stunned and cannot act!');
        gameState.combat.playerStunned = false;
        gameState.combat.playerAction = 'stunned';
        
        // Enemy chooses action and combat resolves normally
        // (Player does nothing, but enemy still gets their ONE action)
        chooseEnemyAction();
        
        setTimeout(() => {
            resolveCombatRound();
        }, 500);
        return;
    }
    
    if (!gameState.currentEnemy || gameState.currentEnemy.hp <= 0) {
        spawnEnemy();
        // Continue with action after spawning new enemy
        // (Don't return - we want to attack the new enemy)
    }
    
    gameState.combat.playerAction = action;
    
    // Enemy chooses action
    chooseEnemyAction();
    
    // Resolve combat round
    setTimeout(() => {
        resolveCombatRound();
    }, 500);
}

function chooseEnemyAction() {
    if (gameState.combat.enemyStunned) {
        gameState.combat.enemyAction = 'stunned';
        gameState.combat.enemyStunned = false;
        updateEnemyActionPreview('Stunned!');
        return;
    }
    
    // Safety check - ensure enemy exists
    if (!gameState.currentEnemy) {
        gameState.combat.enemyAction = 'normal';
        updateEnemyActionPreview('?');
        return;
    }
    
    // Simple AI: Random choice weighted by situation
    const roll = Math.random();
    const playerHpPercent = gameState.player.hp / gameState.player.maxHp;
    const enemyHpPercent = gameState.currentEnemy.hp / gameState.currentEnemy.maxHp;
    
    // If player is low HP, enemy more likely to go aggressive
    if (playerHpPercent < 0.3 && roll < 0.5) {
        gameState.combat.enemyAction = 'heavy';
    } else if (enemyHpPercent < 0.3 && roll < 0.4) {
        // If enemy is low HP, more likely to block
        gameState.combat.enemyAction = 'block';
    } else {
        // Random choice (now includes quick strike)
        const choice = Math.floor(Math.random() * 4);
        gameState.combat.enemyAction = choice === 0 ? 'normal' : 
                                       choice === 1 ? 'heavy' : 
                                       choice === 2 ? 'quick' : 'block';
    }
    
    updateEnemyActionPreview(gameState.combat.enemyAction);
}

function updateEnemyActionPreview(action) {
    const previewText = document.getElementById('enemy-action-text');
    const previewContainer = document.getElementById('enemy-action-preview');
    
    if (action === 'normal') {
        previewText.textContent = '⚔️ Normal Attack';
        previewContainer.style.borderColor = '#3b82f6';
    } else if (action === 'heavy') {
        previewText.textContent = '💥 Heavy Attack';
        previewContainer.style.borderColor = '#dc2626';
    } else if (action === 'quick') {
        previewText.textContent = '⚡ Quick Strike';
        previewContainer.style.borderColor = '#10b981';
    } else if (action === 'block') {
        previewText.textContent = '🛡️ Block';
        previewContainer.style.borderColor = '#8b5cf6';
    } else if (action === 'stunned') {
        previewText.textContent = '😵 Stunned';
        previewContainer.style.borderColor = '#f59e0b';
    } else {
        previewText.textContent = '?';
        previewContainer.style.borderColor = '#334155';
    }
}

function resolveCombatRound() {
    // Safety check - ensure enemy exists
    if (!gameState.currentEnemy) {
        addCombatLog('❌ No enemy to fight!');
        return;
    }
    
    const playerAction = gameState.combat.playerAction;
    const enemyAction = gameState.combat.enemyAction;
    const stats = calculatePlayerStats();
    
    let playerDamage = 0;
    let enemyDamage = 0;
    let playerStunned = false;
    let enemyStunned = false;
    
    // Calculate base damages
    const playerBaseDamage = Math.max(1, stats.attack + getWeaponDamage());
    const enemyBaseDamage = Math.max(1, Math.floor(gameState.currentEnemy.attack - stats.defense * 0.3));
    
    // Player attacking enemy
    if (playerAction === 'stunned') {
        addCombatLog('😵 You were stunned and did nothing!');
    } else if (playerAction === 'normal' || playerAction === 'heavy' || playerAction === 'quick') {
        if (enemyAction === 'block') {
            // Enemy blocked
            if (playerAction === 'heavy') {
                const damageMultiplier = 0.25;
                playerDamage = Math.floor(playerBaseDamage * damageMultiplier);
                enemyStunned = true;
                addCombatLog(`💥 Heavy Attack! Enemy blocked but is stunned! ${playerDamage} damage dealt!`);
            } else if (playerAction === 'quick') {
                // Quick strike blocked = 0 damage + player stunned
                playerDamage = 0;
                playerStunned = true;
                addCombatLog(`⚡ Quick Strike blocked! You are stunned!`);
            } else {
                // Normal attack blocked
                playerDamage = Math.floor(playerBaseDamage * 0.25);
                addCombatLog(`⚔️ Normal Attack blocked! Only ${playerDamage} damage dealt.`);
            }
        } else {
            // Enemy didn't block
            if (playerAction === 'heavy') {
                playerDamage = Math.floor(playerBaseDamage * 1.5); // Heavy does 1.5x damage
                // Check crit on heavy
                if (Math.random() < stats.crit) {
                    playerDamage = Math.floor(playerDamage * 1.5);
                    addCombatLog(`💥 HEAVY CRITICAL! ${playerDamage} damage to ${gameState.currentEnemy.name}!`);
                    triggerAbilities('OnCrit');
                } else {
                    addCombatLog(`💥 Heavy Attack! ${playerDamage} damage to ${gameState.currentEnemy.name}!`);
                }
            } else if (playerAction === 'quick') {
                // Quick strike lands = normal damage + bonus regular attack
                playerDamage = playerBaseDamage;
                const bonusAttack = playerBaseDamage;
                playerDamage += bonusAttack;
                
                // Check crit on quick strike
                if (Math.random() < stats.crit) {
                    playerDamage = Math.floor(playerDamage * 1.5);
                    addCombatLog(`⚡ QUICK STRIKE! Double attack + crit! ${playerDamage} damage to ${gameState.currentEnemy.name}!`);
                    triggerAbilities('OnCrit');
                } else {
                    addCombatLog(`⚡ Quick Strike! Double attack! ${playerDamage} damage to ${gameState.currentEnemy.name}!`);
                }
            } else {
                // Normal attack
                playerDamage = playerBaseDamage;
                // Check crit on normal
                if (Math.random() < stats.crit) {
                    playerDamage = Math.floor(playerDamage * 2);
                    addCombatLog(`💥 CRITICAL! ${playerDamage} damage to ${gameState.currentEnemy.name}!`);
                    triggerAbilities('OnCrit');
                } else {
                    addCombatLog(`⚔️ Normal Attack! ${playerDamage} damage to ${gameState.currentEnemy.name}!`);
                }
            }
        }
        
        // Build rage on attack
        gameState.player.rage = Math.min(gameState.player.maxRage, gameState.player.rage + 10);
    } else if (playerAction === 'block') {
        addCombatLog('🛡️ You brace for defense!');
    }
    
    // Enemy attacking player
    if (enemyAction === 'stunned') {
        addCombatLog(`😵 ${gameState.currentEnemy.name} is stunned!`);
    } else if (enemyAction === 'normal' || enemyAction === 'heavy' || enemyAction === 'quick') {
        if (playerAction === 'block') {
            // Player blocked
            if (enemyAction === 'heavy') {
                const damageMultiplier = 0.25;
                enemyDamage = Math.floor(enemyBaseDamage * damageMultiplier);
                enemyStunned = true; // Enemy gets stunned for attacking into a block
                addCombatLog(`💥 Enemy Heavy Attack blocked! Enemy is stunned! ${enemyDamage} damage taken.`);
            } else if (enemyAction === 'quick') {
                // Quick strike blocked = 0 damage + enemy stunned
                enemyDamage = 0;
                enemyStunned = true;
                addCombatLog(`⚡ Enemy Quick Strike blocked! Enemy is stunned!`);
            } else {
                // Normal attack blocked
                enemyDamage = Math.floor(enemyBaseDamage * 0.25);
                addCombatLog(`⚔️ Enemy attack blocked! Only ${enemyDamage} damage taken.`);
            }
        } else {
            // Player didn't block
            if (enemyAction === 'heavy') {
                enemyDamage = Math.floor(enemyBaseDamage * 1.5);
                addCombatLog(`💥 Enemy Heavy Attack! ${enemyDamage} damage to you!`);
            } else if (enemyAction === 'quick') {
                // Quick strike lands = double attack
                enemyDamage = enemyBaseDamage * 2;
                addCombatLog(`⚡ Enemy Quick Strike! Double attack! ${enemyDamage} damage to you!`);
            } else {
                enemyDamage = enemyBaseDamage;
                addCombatLog(`💥 Enemy attacked! ${enemyDamage} damage to you!`);
            }
        }
    } else if (enemyAction === 'block') {
        addCombatLog(`🛡️ ${gameState.currentEnemy.name} guards!`);
    }
    
    // Apply damage
    gameState.currentEnemy.hp = Math.max(0, gameState.currentEnemy.hp - playerDamage);
    gameState.player.hp = Math.max(0, gameState.player.hp - enemyDamage);
    
    // Apply stun states
    gameState.combat.playerStunned = playerStunned;
    gameState.combat.enemyStunned = enemyStunned;
    
    // Update UI
    updateEnemyUI();
    updatePlayerUI();
    
    // Check for death
    if (gameState.player.hp <= 0) {
        playerDeath();
        return;
    }
    
    if (gameState.currentEnemy.hp <= 0) {
        enemyDefeated();
        return;
    }
    
    // Reset for next round
    gameState.combat.playerAction = null;
    gameState.combat.enemyAction = null;
    updateEnemyActionPreview('?');
    updateFleeRestButtons();
}

function enemyDefeated() {
    const enemy = gameState.currentEnemy;
    
    // Give rewards
    gameState.player.xp += enemy.xpReward;
    gameState.player.gold += enemy.goldReward;
    
    addCombatLog(`🎉 Defeated ${enemy.name}! +${enemy.xpReward} XP, +${enemy.goldReward} Gold`);
    
    // Trigger OnEnemyDeath abilities
    triggerAbilities('OnEnemyDeath');
    
    // Handle arena logic
    if (gameState.arena.inArena) {
        gameState.arena.victoriesInRound++;
        gameState.arena.currentRound++;
        updateArenaUI();
        
        const tierData = arenaTiers.find(t => t.tier === gameState.arena.currentTier);
        if (tierData && gameState.arena.currentRound >= tierData.rounds) {
            // Arena completed!
            completeArena(true);
            return;
        }
    }
    
    // Random item drop
    if (Math.random() < 0.3) {
        dropRandomItem();
    }
    
    // Check level up
    checkLevelUp();
    
    // Reduce rest cooldown
    if (gameState.restCooldown > 0) {
        gameState.restCooldown--;
        if (gameState.restCooldown === 0) {
            addCombatLog('💤 Rest is now available!');
        }
    }
    
    // Reset combat state so auto-combat can continue
    gameState.combat.playerAction = null;
    gameState.combat.enemyAction = null;
    updateEnemyActionPreview('?');
    
    // Don't spawn new enemy here - let auto-combat or manual action handle it
    // This prevents double-spawning and allows auto-combat to continue smoothly
    
    updateUI();
    updateFleeRestButtons();
    
    // Check if merchant inventory should refresh
    checkMerchantInventoryRefresh();
    
    // Auto-save after defeating enemy
    saveGame();
}

function playerDeath() {
    addCombatLog('💀 You have been defeated! Respawning...');
    
    // Handle arena loss
    if (gameState.arena.inArena) {
        gameState.arena.defeatsInRound++;
        completeArena(false);
        return;
    }
    
    // Respawn with full HP
    gameState.player.hp = gameState.player.maxHp;
    
    // Lose 30% XP (reduced from 50%)
    const lostXP = Math.floor(gameState.player.xp * 0.3);
    gameState.player.xp = Math.max(0, gameState.player.xp - lostXP);
    
    if (lostXP > 0) {
        addCombatLog(`⭐ You lost ${lostXP} XP.`);
    }
    
    // 15% chance to lose a random equipped item (reduced from 25%)
    const equipmentLossChance = 0.15;
    if (Math.random() < equipmentLossChance) {
        const equippedSlots = Object.keys(gameState.equipment).filter(slot => gameState.equipment[slot]);
        if (equippedSlots.length > 0) {
            const randomSlot = equippedSlots[Math.floor(Math.random() * equippedSlots.length)];
            const lostItemId = gameState.equipment[randomSlot];
            const lostItem = gameState.itemDatabase[lostItemId];
            
            // Remove the item
            gameState.equipment[randomSlot] = null;
            
            addCombatLog(`❌ You lost your ${lostItem.name}!`);
        }
    }
    
    // Reset combat state so auto-combat can continue
    gameState.combat.playerAction = null;
    gameState.combat.enemyAction = null;
    updateEnemyActionPreview('?');
    
    // Spawn new enemy
    spawnEnemy();
    updateUI();
    updateActiveAbilities();
}

// Flee System
function showFleeConfirmation() {
    // Can't flee while stunned
    if (gameState.combat.playerStunned) {
        addCombatLog('😵 You are stunned and cannot flee!');
        return;
    }
    
    // Can't flee if no enemy
    if (!gameState.currentEnemy || gameState.currentEnemy.hp <= 0) {
        addCombatLog('❌ No enemy to flee from!');
        return;
    }
    
    // Calculate penalty
    const goldPenalty = Math.floor(gameState.player.gold * 0.3);
    const hpPenalty = Math.floor(gameState.player.maxHp * 0.15);
    
    // Update modal display
    const penaltyDisplay = document.getElementById('flee-penalty-display');
    if (gameState.player.gold >= 20) {
        penaltyDisplay.innerHTML = `
            <span class="penalty-icon">💰</span>
            <span class="penalty-text">30% of your gold (${goldPenalty} gold)</span>
        `;
    } else {
        penaltyDisplay.innerHTML = `
            <span class="penalty-icon">❤️</span>
            <span class="penalty-text">15% of max HP (${hpPenalty} HP damage)</span>
        `;
    }
    
    // Show modal
    document.getElementById('flee-confirm-modal').classList.remove('hidden');
}

function confirmFlee() {
    // Close modal
    document.getElementById('flee-confirm-modal').classList.add('hidden');
    
    // Pause auto-combat if active
    if (gameState.autoCombatEnabled) {
        toggleAutoCombat();
    }
    
    // In arena, fleeing counts as a defeat
    if (gameState.arena.inArena) {
        addCombatLog('🏃 You fled from battle! Tournament ended.');
        gameState.arena.defeatsInRound++;
        completeArena(false);
        return;
    }
    
    // Fleeing penalty: lose 30% of current gold OR take 15% max HP damage
    const goldPenalty = Math.floor(gameState.player.gold * 0.3);
    const hpPenalty = Math.floor(gameState.player.maxHp * 0.15);
    const enemyName = gameState.currentEnemy.name;
    
    if (gameState.player.gold >= 20) {
        // Lose gold if you have enough
        gameState.player.gold = Math.max(0, gameState.player.gold - goldPenalty);
        addCombatLog(`🏃 You fled from ${enemyName}! Lost ${goldPenalty} gold.`);
    } else {
        // Take damage if you're poor
        gameState.player.hp = Math.max(1, gameState.player.hp - hpPenalty);
        addCombatLog(`🏃 You fled from ${enemyName}! Took ${hpPenalty} damage.`);
    }
    
    // Reset combat state
    gameState.combat.playerAction = null;
    gameState.combat.enemyAction = null;
    gameState.combat.playerStunned = false;
    gameState.combat.enemyStunned = false;
    updateEnemyActionPreview('?');
    
    // Clear enemy completely so rest can work
    gameState.currentEnemy = null;
    
    // Update UI to show no enemy
    updateUI();
    updateFleeRestButtons();
    
    // Auto-save after fleeing
    saveGame();
}

function cancelFlee() {
    document.getElementById('flee-confirm-modal').classList.add('hidden');
}

// Rest System
function showRestConfirmation() {
    // Can't rest during combat
    if (gameState.currentEnemy && gameState.currentEnemy.hp > 0) {
        addCombatLog('❌ Cannot rest during combat! Defeat the enemy first.');
        return;
    }
    
    // Can't rest in arena
    if (gameState.arena.inArena) {
        addCombatLog('❌ Cannot rest in the arena!');
        return;
    }
    
    // Can't rest while on cooldown
    if (gameState.restCooldown > 0) {
        addCombatLog(`❌ Rest on cooldown! Wait ${gameState.restCooldown} more victories.`);
        return;
    }
    
    // Calculate rest cost and healing
    // Level 1 = 0 gold, then +5 gold per level
    const restCost = Math.max(0, (gameState.player.level - 1) * 5);
    const healAmount = Math.floor(gameState.player.maxHp * 0.5);
    const actualHealing = Math.min(healAmount, gameState.player.maxHp - gameState.player.hp);
    
    // Check if player can afford rest
    if (gameState.player.gold < restCost) {
        addCombatLog(`❌ Not enough gold to rest! Need ${restCost} gold.`);
        return;
    }
    
    // Update modal display
    document.getElementById('rest-cost-display').textContent = `${restCost} gold`;
    document.getElementById('rest-heal-display').textContent = `+${actualHealing} HP (50% max)`;
    
    // Show modal
    document.getElementById('rest-confirm-modal').classList.remove('hidden');
}

function confirmRest() {
    // Close modal
    document.getElementById('rest-confirm-modal').classList.add('hidden');
    
    // Pause auto-combat if active
    if (gameState.autoCombatEnabled) {
        toggleAutoCombat();
    }
    
    // Calculate rest cost and healing
    // Level 1 = 0 gold, then +5 gold per level
    const restCost = Math.max(0, (gameState.player.level - 1) * 5);
    const healAmount = Math.floor(gameState.player.maxHp * 0.5);
    
    // Deduct cost
    gameState.player.gold -= restCost;
    
    // Heal player
    const oldHp = gameState.player.hp;
    gameState.player.hp = Math.min(gameState.player.maxHp, gameState.player.hp + healAmount);
    const actualHealing = gameState.player.hp - oldHp;
    
    // Set rest cooldown (can rest again after 3 victories)
    gameState.restCooldown = 3;
    
    const costText = restCost === 0 ? 'free' : `${restCost} gold`;
    addCombatLog(`😴 You rest and recover! +${actualHealing} HP for ${costText}.`);
    addCombatLog(`💤 Rest available again after ${gameState.restCooldown} victories.`);
    
    updateUI();
    updateFleeRestButtons();
    
    // Auto-save after resting
    saveGame();
}

function cancelRest() {
    document.getElementById('rest-confirm-modal').classList.add('hidden');
}

function updateFleeRestButtons() {
    const fleeBtn = document.getElementById('flee-btn');
    const restBtn = document.getElementById('rest-btn');
    
    // Flee button logic
    if (!gameState.currentEnemy || gameState.currentEnemy.hp <= 0) {
        fleeBtn.disabled = true;
        fleeBtn.style.opacity = '0.5';
    } else {
        fleeBtn.disabled = gameState.combat.playerStunned;
        fleeBtn.style.opacity = gameState.combat.playerStunned ? '0.5' : '1';
    }
    
    // Rest button logic - only show when out of combat
    if (!gameState.currentEnemy || gameState.currentEnemy.hp <= 0) {
        restBtn.classList.remove('hidden');
        
        // Level 1 = 0 gold, then +5 gold per level
        const restCost = Math.max(0, (gameState.player.level - 1) * 5);
        const canAfford = gameState.player.gold >= restCost;
        const onCooldown = gameState.restCooldown > 0;
        const needsHealing = gameState.player.hp < gameState.player.maxHp;
        const inArena = gameState.arena.inArena;
        
        if (inArena) {
            restBtn.disabled = true;
            restBtn.textContent = '😴 Rest (Not in Arena)';
            restBtn.style.opacity = '0.5';
        } else if (onCooldown) {
            restBtn.disabled = true;
            restBtn.textContent = `😴 Rest (Cooldown: ${gameState.restCooldown})`;
            restBtn.style.opacity = '0.5';
        } else if (!needsHealing) {
            restBtn.disabled = true;
            restBtn.textContent = '😴 Rest (Full HP)';
            restBtn.style.opacity = '0.5';
        } else if (!canAfford) {
            restBtn.disabled = true;
            restBtn.textContent = `😴 Rest (${restCost} gold)`;
            restBtn.style.opacity = '0.5';
        } else {
            restBtn.disabled = false;
            const costText = restCost === 0 ? 'Free' : `${restCost} gold`;
            restBtn.textContent = `😴 Rest (${costText})`;
            restBtn.style.opacity = '1';
        }
    } else {
        restBtn.classList.add('hidden');
    }
}

// Level Up System
function checkLevelUp() {
    if (gameState.player.xp >= gameState.player.xpToNextLevel) {
        gameState.player.level++;
        gameState.player.xp -= gameState.player.xpToNextLevel;
        gameState.player.xpToNextLevel = Math.floor(gameState.player.xpToNextLevel * 1.35); // Slower scaling
        
        // Grant stat points (3 per level)
        const pointsGained = 3;
        gameState.player.statPoints += pointsGained;
        
        // Pause auto-combat if enabled
        const wasAutoCombatEnabled = gameState.autoCombatEnabled;
        if (wasAutoCombatEnabled) {
            toggleAutoCombat();
        }
        
        addCombatLog(`🎊 LEVEL UP! You are now level ${gameState.player.level}!`);
        addCombatLog(`📊 You gained ${pointsGained} stat points!`);
        
        // Show level up modal
        showLevelUpModal(wasAutoCombatEnabled);
    }
    updateUI();
}

// Item System
function addItemToInventory(itemId, enchantment = null) {
    const item = gameState.itemDatabase[itemId];
    if (!item) return;
    
    if (item.isStackable) {
        const existing = gameState.inventory.find(i => i.id === itemId && !i.enchantment);
        if (existing) {
            existing.quantity++;
        } else {
            gameState.inventory.push({ 
                id: itemId, 
                quantity: 1,
                enchantment: null,
                instanceId: Date.now() + Math.random()
            });
        }
    } else {
        // Non-stackable items (equipment) can have enchantments
        gameState.inventory.push({ 
            id: itemId, 
            quantity: 1,
            enchantment: enchantment,
            instanceId: Date.now() + Math.random()
        });
    }
    
    updateInventoryUI();
}

function addMaterial(materialId, amount = 1) {
    const existing = gameState.materials.find(m => m.id === materialId);
    if (existing) {
        existing.quantity += amount;
    } else {
        gameState.materials.push({ id: materialId, quantity: amount });
    }
    updateMaterialsUI();
}

function dropRandomItem() {
    const equipmentItems = Object.values(gameState.itemDatabase).filter(item => 
        item.tags && item.tags.includes('equipment') && 
        item.requiredLevel <= gameState.player.level + 5
    );
    
    if (equipmentItems.length > 0) {
        const randomItem = equipmentItems[Math.floor(Math.random() * equipmentItems.length)];
        addItemToInventory(randomItem.id);
        addCombatLog(`✨ Found: ${randomItem.name}!`);
    }
    
    // Random materials
    const materials = ['Stone', 'Ore', 'Wood'];
    const randomMaterial = materials[Math.floor(Math.random() * materials.length)];
    const amount = Math.floor(1 + Math.random() * 5);
    addMaterial(randomMaterial, amount);
}

// Equipment System
function equipItem(itemId) {
    const item = gameState.itemDatabase[itemId];
    if (!item) return;
    
    // Check level requirement
    if (item.requiredLevel > gameState.player.level) {
        addCombatLog(`❌ Level ${item.requiredLevel} required to equip ${item.name}`);
        return;
    }
    
    const slot = item.equipSlots[0];
    if (!slot) return;
    
    // Unequip current item in slot
    if (gameState.equipment[slot]) {
        addItemToInventory(gameState.equipment[slot]);
    }
    
    // Equip new item
    gameState.equipment[slot] = itemId;
    
    // Remove from inventory
    const invItemIndex = gameState.inventory.findIndex(i => i.id === itemId);
    if (invItemIndex !== -1) {
        const invItem = gameState.inventory[invItemIndex];
        invItem.quantity--;
        if (invItem.quantity <= 0) {
            gameState.inventory.splice(invItemIndex, 1);
        }
    }
    
    addCombatLog(`✅ Equipped: ${item.name}`);
    updateUI();
    updateActiveAbilities();
    closeModal();
    
    // Auto-save after equipping
    saveGame();
}

function unequipItem(slot) {
    if (!gameState.equipment[slot]) return;
    
    const itemId = gameState.equipment[slot];
    gameState.equipment[slot] = null;
    addItemToInventory(itemId);
    
    updateUI();
    updateActiveAbilities();
}

function unequipCurrentItem(itemId) {
    const item = gameState.itemDatabase[itemId];
    if (!item) return;
    
    // Find which slot this item is equipped in
    const slot = item.equipSlots[0];
    if (!slot) return;
    
    // Check if item is actually equipped in this slot
    if (gameState.equipment[slot] !== itemId) return;
    
    // Unequip the item
    gameState.equipment[slot] = null;
    addItemToInventory(itemId);
    
    addCombatLog(`✅ Unequipped: ${item.name}`);
    updateUI();
    updateActiveAbilities();
    closeModal();
    
    // Auto-save after unequipping
    saveGame();
}

// Ability System
function triggerAbilities(trigger) {
    gameState.activeAbilities.forEach(abilityId => {
        const ability = abilityDefinitions[abilityId];
        if (ability && ability.trigger === trigger) {
            ability.effect(gameState);
            flashAbility(abilityId);
        }
    });
}

function useSpecialAttack() {
    if (gameState.player.rage < gameState.player.maxRage) return;
    
    // Trigger OnRageFull abilities
    triggerAbilities('OnRageFull');
    
    // Reset rage
    gameState.player.rage = 0;
    updatePlayerUI();
    updateAbilitiesUI();
}

function flashAbility(abilityId) {
    const abilityEl = document.querySelector(`[data-ability-id="${abilityId}"]`);
    if (abilityEl) {
        abilityEl.classList.add('triggered');
        setTimeout(() => abilityEl.classList.remove('triggered'), 500);
    }
}

// Calculate Player Stats
function calculatePlayerStats() {
    const hpPercent = gameState.player.hp / gameState.player.maxHp;
    const isLowHp = hpPercent < 0.3;
    const isFullHp = hpPercent === 1;
    
    let stats = {
        attack: gameState.player.baseAttack,
        defense: gameState.player.baseDefense,
        speed: gameState.player.baseSpeed,
        dodge: gameState.player.baseDodge,
        crit: gameState.player.baseCrit
    };
    
    // Add equipment bonuses
    Object.values(gameState.equipment).forEach(itemId => {
        if (!itemId) return;
        const item = gameState.itemDatabase[itemId];
        if (!item || !item.statModifiers) return;
        
        item.statModifiers.forEach(mod => {
            const statLower = mod.stat.toLowerCase();
            if (statLower === 'attack') stats.attack += mod.value;
            if (statLower === 'defense') stats.defense += mod.value;
            if (statLower === 'speed') stats.speed += mod.value;
            if (statLower === 'dodge') stats.dodge += mod.value;
            if (statLower === 'crit') stats.crit += mod.value;
        });
    });
    
    // Apply passive ability effects
    if (gameState.activeAbilities.includes('LowHpCritBoost') && isLowHp) {
        stats.crit += 0.2;
    }
    if (gameState.activeAbilities.includes('LowHpDodgeBoost') && isLowHp) {
        stats.dodge += 0.2;
    }
    if (gameState.activeAbilities.includes('HighHpAttackBoost') && isFullHp) {
        stats.attack = Math.floor(stats.attack * 1.3);
    }
    
    return stats;
}

function getWeaponDamage() {
    const weaponId = gameState.equipment.Weapon;
    if (!weaponId) return 0;
    
    const weapon = gameState.itemDatabase[weaponId];
    if (!weapon || !weapon.damage) return 0;
    
    let totalDamage = 0;
    if (weapon.damage.physical) totalDamage += weapon.damage.physical;
    if (weapon.damage.fire) totalDamage += weapon.damage.fire;
    if (weapon.damage.lightning) totalDamage += weapon.damage.lightning;
    if (weapon.damage.shadow) totalDamage += weapon.damage.shadow;
    
    return totalDamage;
}

// Upgrade System
function upgradeItem(itemId) {
    const item = gameState.itemDatabase[itemId];
    if (!item || !item.upgrades || item.upgrades.length === 0) {
        addCombatLog('❌ This item cannot be upgraded.');
        return;
    }
    
    const upgrade = item.upgrades[0];
    
    // Check if player has materials
    for (let req of upgrade.requires) {
        const material = gameState.materials.find(m => m.id === req.id);
        if (!material || material.quantity < req.amount) {
            addCombatLog(`❌ Need ${req.amount} ${req.id} to upgrade.`);
            return;
        }
    }
    
    // Consume materials
    upgrade.requires.forEach(req => {
        const material = gameState.materials.find(m => m.id === req.id);
        material.quantity -= req.amount;
        if (material.quantity <= 0) {
            gameState.materials = gameState.materials.filter(m => m.id !== req.id);
        }
    });
    
    // Remove old item from inventory
    const invItem = gameState.inventory.find(i => i.id === itemId);
    if (invItem) {
        invItem.quantity--;
        if (invItem.quantity <= 0) {
            gameState.inventory = gameState.inventory.filter(i => i.id !== itemId);
        }
    }
    
    // Add upgraded item
    addItemToInventory(upgrade.yields);
    addCombatLog(`✨ Upgraded to ${gameState.itemDatabase[upgrade.yields].name}!`);
    
    updateUI();
    closeModal();
    
    // Auto-save after upgrading
    saveGame();
}

// Merchant System
function generateMerchantInventory() {
    const inventory = [];
    
    // Safety check - make sure item database is loaded
    if (!gameState.itemDatabase || Object.keys(gameState.itemDatabase).length === 0) {
        console.log('Item database not loaded yet, skipping merchant inventory generation');
        return inventory;
    }
    
    const numItems = 4 + Math.floor(Math.random() * 3); // 4-6 items
    
    // Get all equipment items appropriate for player level
    const availableItems = Object.values(gameState.itemDatabase).filter(item => 
        item.tags && 
        item.tags.includes('equipment') && 
        item.requiredLevel <= gameState.player.level + 3 &&
        item.requiredLevel >= Math.max(1, gameState.player.level - 2)
    );
    
    if (availableItems.length === 0) {
        return inventory;
    }
    
    for (let i = 0; i < numItems; i++) {
        const item = availableItems[Math.floor(Math.random() * availableItems.length)];
        
        // Determine deal type
        const roll = Math.random();
        let priceMultiplier = 1;
        let dealType = 'normal';
        
        if (roll < 0.15) {
            // Amazing deal! (15% chance)
            priceMultiplier = 0.5;
            dealType = 'amazing';
        } else if (roll < 0.35) {
            // Good deal (20% chance)
            priceMultiplier = 0.75;
            dealType = 'good';
        } else if (roll < 0.7) {
            // Normal price (35% chance)
            priceMultiplier = 1.0;
            dealType = 'normal';
        } else if (roll < 0.9) {
            // Expensive (20% chance)
            priceMultiplier = 1.5;
            dealType = 'expensive';
        } else {
            // Rare/Luxury (10% chance)
            priceMultiplier = 2.5;
            dealType = 'luxury';
        }
        
        // Calculate price based on item rarity
        let basePrice = 50;
        if (item.rarity === 'uncommon') basePrice = 100;
        else if (item.rarity === 'rare') basePrice = 250;
        else if (item.rarity === 'epic') basePrice = 600;
        else if (item.rarity === 'legendary') basePrice = 1500;
        
        // Add level scaling
        basePrice += item.requiredLevel * 20;
        
        let finalPrice = Math.floor(basePrice * priceMultiplier);
        
        // 20% chance for equipment items to have enchantments
        let enchantment = null;
        if (!item.isStackable && item.tags.includes('equipment') && Math.random() < 0.2) {
            const enchantmentKeys = Object.keys(gameState.enchantments);
            const randomEnchantment = enchantmentKeys[Math.floor(Math.random() * enchantmentKeys.length)];
            enchantment = gameState.enchantments[randomEnchantment];
            // Increase price for enchanted items
            finalPrice = Math.floor(finalPrice * 1.5);
        }
        
        inventory.push({
            itemId: item.id,
            price: finalPrice,
            dealType: dealType,
            originalPrice: basePrice,
            enchantment: enchantment
        });
    }
    
    return inventory;
}

function showMerchant() {
    // Safety check - make sure item database is loaded
    if (!gameState.itemDatabase || Object.keys(gameState.itemDatabase).length === 0) {
        console.log('Item database not loaded yet, cannot show merchant');
        return;
    }
    
    // Pause auto-combat
    if (gameState.autoCombatEnabled) {
        toggleAutoCombat();
    }
    
    // Check if inventory needs refreshing
    const shouldRefresh = gameState.merchant.inventory.length === 0 || 
                         Date.now() >= gameState.merchant.nextInventoryUpdate;
    
    if (shouldRefresh) {
        // Generate new inventory
        gameState.merchant.inventory = generateMerchantInventory();
        gameState.merchant.lastInventoryUpdate = Date.now();
        gameState.merchant.nextInventoryUpdate = Date.now() + (gameState.merchant.inventoryRefreshInterval * 60000); // Convert to milliseconds
        
        addCombatLog('🛒 Merchant has restocked with new items!');
    }
    
    // Populate merchant modal
    const merchantGrid = document.getElementById('merchant-inventory-grid');
    if (!merchantGrid) {
        console.error('Merchant inventory grid not found!');
        return;
    }
    merchantGrid.innerHTML = '';
    
    gameState.merchant.inventory.forEach((offer, index) => {
        const item = gameState.itemDatabase[offer.itemId];
        if (!item) return;
        
        const itemCard = document.createElement('div');
        itemCard.className = `merchant-item rarity-${item.rarity}`;
        
        // Deal badge
        let dealBadge = '';
        if (offer.dealType === 'amazing') {
            dealBadge = '<div class="deal-badge amazing">🔥 50% OFF!</div>';
        } else if (offer.dealType === 'good') {
            dealBadge = '<div class="deal-badge good">✨ 25% OFF</div>';
        } else if (offer.dealType === 'expensive') {
            dealBadge = '<div class="deal-badge expensive">💰 Pricey</div>';
        } else if (offer.dealType === 'luxury') {
            dealBadge = '<div class="deal-badge luxury">👑 Rare Find</div>';
        }
        
        // Price display
        let priceDisplay = `${offer.price} gold`;
        if (offer.dealType === 'amazing' || offer.dealType === 'good') {
            priceDisplay = `<span class="original-price">${offer.originalPrice}</span> <span class="sale-price">${offer.price} gold</span>`;
        }
        
        // Add enchantment display
        let enchantmentDisplay = '';
        if (offer.enchantment) {
            enchantmentDisplay = `<div class="merchant-item-enchantment">${offer.enchantment.icon} ${offer.enchantment.name}</div>`;
        }
        
        itemCard.innerHTML = `
            ${dealBadge}
            <div class="merchant-item-icon">${getItemIcon(item)}</div>
            <div class="merchant-item-name">${item.name}</div>
            ${enchantmentDisplay}
            <div class="merchant-item-rarity">${item.rarity}</div>
            <div class="merchant-item-level">Level ${item.requiredLevel}</div>
            <div class="merchant-item-price">${priceDisplay}</div>
            <button class="btn btn-primary merchant-buy-btn" data-index="${index}">
                ${gameState.player.gold >= offer.price ? 'Buy' : 'Too Expensive'}
            </button>
        `;
        
        // Add click handler for buy button
        const buyBtn = itemCard.querySelector('.merchant-buy-btn');
        buyBtn.disabled = gameState.player.gold < offer.price;
        buyBtn.addEventListener('click', () => buyFromMerchant(index));
        
        // Add click handler to view item details
        itemCard.addEventListener('click', (e) => {
            if (!e.target.classList.contains('merchant-buy-btn')) {
                showItemModal(offer.itemId);
            }
        });
        
        merchantGrid.appendChild(itemCard);
    });
    
    // Update merchant panel with refresh info
    const merchantSubtitle = document.querySelector('.merchant-subtitle');
    if (merchantSubtitle) {
        const timeUntilRefresh = Math.ceil((gameState.merchant.nextInventoryUpdate - Date.now()) / 60000);
        if (timeUntilRefresh > 0) {
            merchantSubtitle.textContent = `"Rare goods and special deals! New stock in ${timeUntilRefresh} battles."`;
        } else {
            merchantSubtitle.textContent = `"Rare goods and special deals! Stock rotates regularly."`;
        }
    }
}

function buyFromMerchant(index) {
    const offer = gameState.merchant.inventory[index];
    if (!offer) return;
    
    // Safety check - make sure item database is loaded
    if (!gameState.itemDatabase || Object.keys(gameState.itemDatabase).length === 0) {
        console.log('Item database not loaded yet, cannot buy from merchant');
        return;
    }
    
    const item = gameState.itemDatabase[offer.itemId];
    if (!item) return;
    
    // Check if player can afford
    if (gameState.player.gold < offer.price) {
        addCombatLog('❌ Not enough gold!');
        return;
    }
    
    // Purchase item
    gameState.player.gold -= offer.price;
    addItemToInventory(offer.itemId, offer.enchantment);
    
    // Visual feedback
    let dealText = '';
    if (offer.dealType === 'amazing') dealText = ' (Amazing deal!)';
    else if (offer.dealType === 'good') dealText = ' (Good deal!)';
    
    addCombatLog(`🛒 Bought ${item.name} for ${offer.price} gold${dealText}`);
    
    // Remove from merchant inventory
    gameState.merchant.inventory.splice(index, 1);
    
    // Refresh merchant display
    if (gameState.merchant.inventory.length === 0) {
        addCombatLog('🛒 Merchant sold out! Come back later.');
        closeMerchant();
    } else {
        showMerchant();
    }
    
    updateUI();
    saveGame();
}

function closeMerchant() {
    // Merchant is now always visible, no need to close it
    saveGame();
}

function checkMerchantInventoryRefresh() {
    // Don't refresh in arena
    if (gameState.arena.inArena) return;
    
    // Check if it's time to refresh merchant inventory
    if (Date.now() >= gameState.merchant.nextInventoryUpdate) {
        // Refresh merchant inventory
        gameState.merchant.inventory = generateMerchantInventory();
        gameState.merchant.lastInventoryUpdate = Date.now();
        gameState.merchant.nextInventoryUpdate = Date.now() + (gameState.merchant.inventoryRefreshInterval * 60000);
        
        addCombatLog('🛒 Merchant has restocked with fresh items!');
    }
}

// Sell Item
function sellItem(itemId) {
    const item = gameState.itemDatabase[itemId];
    if (!item) return;
    
    const invItem = gameState.inventory.find(i => i.id === itemId);
    if (!invItem) return;
    
    gameState.player.gold += item.sellPrice || 1;
    
    invItem.quantity--;
    if (invItem.quantity <= 0) {
        gameState.inventory = gameState.inventory.filter(i => i.id !== itemId);
    }
    
    addCombatLog(`💰 Sold ${item.name} for ${item.sellPrice || 1} gold.`);
    updateUI();
    closeModal();
    
    // Auto-save after selling
    saveGame();
}

// UI Updates
function updateUI() {
    updatePlayerUI();
    updateEnemyUI();
    updateInventoryUI();
    updateMaterialsUI();
    updateEquipmentUI();
    updateFleeRestButtons();
}

function updatePlayerUI() {
    const stats = calculatePlayerStats();
    
    document.getElementById('player-level').textContent = gameState.player.level;
    document.getElementById('gold-amount').textContent = gameState.player.gold;
    document.getElementById('gem-amount').textContent = gameState.player.gems;
    
    // HP Bar
    const hpPercent = (gameState.player.hp / gameState.player.maxHp) * 100;
    document.getElementById('hp-bar').style.width = hpPercent + '%';
    document.getElementById('hp-text').textContent = `${gameState.player.hp}/${gameState.player.maxHp}`;
    
    // XP Bar
    const xpPercent = (gameState.player.xp / gameState.player.xpToNextLevel) * 100;
    document.getElementById('xp-bar').style.width = xpPercent + '%';
    document.getElementById('xp-text').textContent = `${gameState.player.xp}/${gameState.player.xpToNextLevel}`;
    
    // Rage Bar
    const ragePercent = (gameState.player.rage / gameState.player.maxRage) * 100;
    document.getElementById('rage-bar').style.width = ragePercent + '%';
    document.getElementById('rage-text').textContent = `${gameState.player.rage}/${gameState.player.maxRage}`;
    
    // Stats
    document.getElementById('stat-attack').textContent = Math.floor(stats.attack);
    document.getElementById('stat-defense').textContent = Math.floor(stats.defense);
    document.getElementById('stat-speed').textContent = Math.floor(stats.speed);
    document.getElementById('stat-dodge').textContent = Math.floor(stats.dodge * 100) + '%';
    document.getElementById('stat-crit').textContent = Math.floor(stats.crit * 100) + '%';
    
    // Special button
    const specialBtn = document.getElementById('special-btn');
    if (gameState.player.rage >= gameState.player.maxRage) {
        specialBtn.disabled = false;
    } else {
        specialBtn.disabled = true;
    }
    
    // Arena button
    updateArenaButton();
}

function updateArenaButton() {
    const arenaBtn = document.getElementById('arena-btn');
    const minLevel = arenaTiers[0].requiredLevel; // Bronze Arena level requirement
    
    if (gameState.player.level < minLevel) {
        arenaBtn.disabled = true;
        arenaBtn.textContent = `🔒 Arena (Level ${minLevel})`;
        arenaBtn.style.opacity = '0.6';
        arenaBtn.style.cursor = 'not-allowed';
    } else {
        arenaBtn.disabled = false;
        arenaBtn.textContent = '🏆 Enter Arena';
        arenaBtn.style.opacity = '1';
        arenaBtn.style.cursor = 'pointer';
    }
}

function updateEnemyUI() {
    if (!gameState.currentEnemy) {
        // Show "No Enemy" state when enemy is null (e.g., after fleeing)
        document.getElementById('enemy-avatar').textContent = '💤';
        document.getElementById('enemy-name').textContent = 'No Enemy';
        document.getElementById('enemy-hp-bar').style.width = '0%';
        document.getElementById('enemy-hp-text').textContent = '0/0';
        return;
    }
    
    document.getElementById('enemy-avatar').textContent = gameState.currentEnemy.emoji;
    document.getElementById('enemy-name').textContent = gameState.currentEnemy.name;
    
    const hpPercent = (gameState.currentEnemy.hp / gameState.currentEnemy.maxHp) * 100;
    document.getElementById('enemy-hp-bar').style.width = hpPercent + '%';
    document.getElementById('enemy-hp-text').textContent = `${gameState.currentEnemy.hp}/${gameState.currentEnemy.maxHp}`;
}

function updateInventoryUI() {
    const grid = document.getElementById('equipment-grid');
    grid.innerHTML = '';
    
    // Update player level indicator
    const levelIndicator = document.getElementById('inventory-player-level');
    if (levelIndicator) {
        levelIndicator.textContent = `Level ${gameState.player.level}`;
    }
    
    // Safety check - make sure item database is loaded
    if (!gameState.itemDatabase || Object.keys(gameState.itemDatabase).length === 0) {
        console.log('Item database not loaded yet, skipping inventory UI update');
        return;
    }
    
    gameState.inventory.forEach(invItem => {
        const item = gameState.itemDatabase[invItem.id];
        if (!item) return;
        
        const itemEl = document.createElement('div');
        let itemClasses = `inventory-item rarity-${item.rarity}`;
        
        // Add visual feedback for unequippable items
        if (item.equipSlots && item.equipSlots.length > 0 && item.requiredLevel > gameState.player.level) {
            itemClasses += ' unequippable';
        }
        
        itemEl.className = itemClasses;
        
        // Add enchantment display
        let enchantmentDisplay = '';
        if (invItem.enchantment) {
            enchantmentDisplay = `<div class="item-enchantment">${invItem.enchantment.icon} ${invItem.enchantment.name}</div>`;
        }
        
        // Add level requirement display for unequippable items
        let levelRequirementDisplay = '';
        if (item.equipSlots && item.equipSlots.length > 0 && item.requiredLevel > gameState.player.level) {
            levelRequirementDisplay = `<div class="level-requirement">Level ${item.requiredLevel} Required</div>`;
        }
        
        itemEl.innerHTML = `
            <div class="item-icon">${getItemIcon(item)}</div>
            <div class="item-name">${item.name}</div>
            ${enchantmentDisplay}
            ${levelRequirementDisplay}
            ${invItem.quantity > 1 ? `<div class="item-quantity">x${invItem.quantity}</div>` : ''}
        `;
        itemEl.addEventListener('click', () => showItemModal(invItem.id));
        grid.appendChild(itemEl);
    });
}

function updateMaterialsUI() {
    const grid = document.getElementById('materials-grid');
    grid.innerHTML = '';
    
    gameState.materials.forEach(material => {
        const item = gameState.itemDatabase[material.id];
        if (!item) return;
        
        const itemEl = document.createElement('div');
        itemEl.className = 'inventory-item';
        itemEl.innerHTML = `
            <div class="item-icon">${getItemIcon(item)}</div>
            <div class="item-name">${item.name}</div>
            <div class="item-quantity">x${material.quantity}</div>
        `;
        grid.appendChild(itemEl);
    });
}

function updateEquipmentUI() {
    console.log('Updating equipment UI...');
    console.log('Equipment state:', gameState.equipment);
    
    // Safety check - make sure item database is loaded
    if (!gameState.itemDatabase || Object.keys(gameState.itemDatabase).length === 0) {
        console.log('Item database not loaded yet, skipping equipment UI update');
        return;
    }
    
    const equipmentSlots = Object.keys(gameState.equipment);
    console.log('Equipment slots to process:', equipmentSlots);
    
    equipmentSlots.forEach(slot => {
        const itemId = gameState.equipment[slot];
        const slotEl = document.getElementById(`equipped-${slot}`);
        
        console.log(`Processing slot ${slot}: ${itemId}`);
        console.log(`Slot element found:`, !!slotEl);
        
        if (!slotEl) {
            console.error(`Could not find element with ID: equipped-${slot}`);
            return;
        }
        
        if (itemId) {
            const item = gameState.itemDatabase[itemId];
            console.log(`Item ${itemId} found:`, item);
            if (item && item.name) {
                slotEl.innerHTML = `<div class="item-equipped">${item.name}</div>`;
                console.log(`Set ${slot} to ${item.name}`);
            } else {
                console.warn(`Item ${itemId} not found in database or missing name property`);
                slotEl.innerHTML = '<div class="empty-slot">Unknown Item</div>';
            }
        } else {
            slotEl.innerHTML = '<div class="empty-slot">Empty</div>';
            console.log(`Slot ${slot} is empty`);
        }
    });
}

function updateAbilitiesUI() {
    const abilitiesList = document.getElementById('abilities-list');
    abilitiesList.innerHTML = '';
    
    if (gameState.activeAbilities.length === 0) {
        abilitiesList.innerHTML = '<div class="ability-placeholder">Equip items with abilities to see them here</div>';
        return;
    }
    
    gameState.activeAbilities.forEach(abilityId => {
        const ability = abilityDefinitions[abilityId];
        if (!ability) return;
        
        const abilityEl = document.createElement('div');
        abilityEl.className = 'ability-item';
        abilityEl.dataset.abilityId = abilityId;
        
        const triggerText = ability.trigger === 'Passive' ? 'Passive' : 
                           ability.trigger === 'OnCrit' ? 'On Crit' :
                           ability.trigger === 'OnRageFull' ? 'Rage Full' :
                           ability.trigger === 'OnEnemyDeath' ? 'On Kill' : ability.trigger;
        
        abilityEl.innerHTML = `
            <div class="ability-header">
                <span class="ability-name">${ability.name}</span>
                <span class="ability-trigger">${triggerText}</span>
            </div>
            <div class="ability-description">${ability.description}</div>
        `;
        
        abilitiesList.appendChild(abilityEl);
    });
}

function updateActiveAbilities() {
    gameState.activeAbilities = [];
    
    // Safety check - make sure item database is loaded
    if (!gameState.itemDatabase || Object.keys(gameState.itemDatabase).length === 0) {
        console.log('Item database not loaded yet, skipping ability update');
        return;
    }
    
    // Collect abilities from equipped items
    Object.values(gameState.equipment).forEach(itemId => {
        if (!itemId) return;
        const item = gameState.itemDatabase[itemId];
        if (!item || !item.abilities) return;
        
        item.abilities.forEach(ability => {
            // Map item ability IDs to our ability definitions
            const abilityId = ability.id;
            if (abilityDefinitions[abilityId] && !gameState.activeAbilities.includes(abilityId)) {
                gameState.activeAbilities.push(abilityId);
            }
        });
    });
    
    // Add some abilities based on item characteristics for demo
    // In a real implementation, you'd parse the item abilities properly
    const equipmentCount = Object.values(gameState.equipment).filter(id => id).length;
    if (equipmentCount >= 2 && !gameState.activeAbilities.includes('RageOnEnemyDeath')) {
        gameState.activeAbilities.push('RageOnEnemyDeath');
    }
    if (equipmentCount >= 3 && !gameState.activeAbilities.includes('HealOnCrit')) {
        gameState.activeAbilities.push('HealOnCrit');
    }
    if (gameState.player.level >= 10 && !gameState.activeAbilities.includes('LowHpCritBoost')) {
        gameState.activeAbilities.push('LowHpCritBoost');
    }
    
    updateAbilitiesUI();
}

function getItemIcon(item) {
    if (item.equipSlots && item.equipSlots[0]) {
        const slot = item.equipSlots[0];
        if (slot === 'Weapon') return '⚔️';
        if (slot === 'Head') return '🪖';
        if (slot === 'Chest') return '👔';
        if (slot === 'Legs') return '👖';
        if (slot === 'Amulet') return '📿';
        if (slot === 'Ring') return '💍';
    }
    if (item.tags && item.tags.includes('currency')) return '💰';
    return '📦';
}

function addCombatLog(message) {
    const log = document.getElementById('combat-log');
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = message;
    log.appendChild(entry);
    log.scrollTop = log.scrollHeight;
    
    // Keep only last 20 messages
    while (log.children.length > 20) {
        log.removeChild(log.firstChild);
    }
}

// Modal
let currentModalItem = null;

function showItemModal(itemId) {
    currentModalItem = itemId;
    const item = gameState.itemDatabase[itemId];
    if (!item) return;
    
    document.getElementById('modal-item-name').textContent = item.name;
    document.getElementById('modal-item-description').textContent = item.description || '';
    
    const rarityEl = document.getElementById('modal-item-rarity');
    rarityEl.textContent = item.rarity;
    rarityEl.className = `item-rarity ${item.rarity}`;
    
    // Stats
    const statsEl = document.getElementById('modal-item-stats');
    statsEl.innerHTML = '';
    
    if (item.damage) {
        Object.entries(item.damage).forEach(([type, value]) => {
            statsEl.innerHTML += `<div class="stat-line stat-positive">⚔️ ${type}: +${value}</div>`;
        });
    }
    
    if (item.statModifiers) {
        item.statModifiers.forEach(mod => {
            const sign = mod.value >= 0 ? '+' : '';
            const className = mod.value >= 0 ? 'stat-positive' : 'stat-negative';
            statsEl.innerHTML += `<div class="stat-line ${className}">${mod.stat}: ${sign}${mod.value}</div>`;
        });
    }
    
    // Requirements
    const reqEl = document.getElementById('modal-item-requirements');
    reqEl.innerHTML = '';
    if (item.requiredLevel > 1) {
        const canEquip = item.requiredLevel <= gameState.player.level;
        const className = canEquip ? 'requirement-line' : 'requirement-line requirement-failed';
        const icon = canEquip ? '✅' : '❌';
        reqEl.innerHTML += `<div class="${className}">${icon} Required Level: ${item.requiredLevel} (Current: ${gameState.player.level})</div>`;
    }
    
    // Upgrade info
    if (item.upgrades && item.upgrades.length > 0) {
        const upgrade = item.upgrades[0];
        reqEl.innerHTML += '<div class="requirement-line"><strong>Upgrade requires:</strong></div>';
        upgrade.requires.forEach(req => {
            const material = gameState.materials.find(m => m.id === req.id);
            const has = material ? material.quantity : 0;
            const color = has >= req.amount ? 'stat-positive' : 'stat-negative';
            reqEl.innerHTML += `<div class="requirement-line ${color}">${req.id}: ${has}/${req.amount}</div>`;
        });
    }
    
    // Show/hide buttons
    const equipBtn = document.getElementById('equip-btn');
    const unequipBtn = document.getElementById('unequip-btn');
    const upgradeBtn = document.getElementById('upgrade-btn');
    
    // Check if item is currently equipped
    const isEquipped = Object.values(gameState.equipment).includes(itemId);
    
    // Check level requirement
    const canEquip = item.requiredLevel <= gameState.player.level;
    
    if (item.equipSlots && item.equipSlots.length > 0) {
        if (isEquipped) {
            equipBtn.style.display = 'none';
            unequipBtn.style.display = 'block';
        } else {
            equipBtn.style.display = 'block';
            unequipBtn.style.display = 'none';
            
            // Style the equip button based on level requirement
            if (canEquip) {
                equipBtn.className = 'btn btn-primary';
                equipBtn.disabled = false;
                equipBtn.textContent = 'Equip';
            } else {
                equipBtn.className = 'btn btn-primary disabled';
                equipBtn.disabled = true;
                equipBtn.textContent = `Level ${item.requiredLevel} Required`;
            }
        }
    } else {
        equipBtn.style.display = 'none';
        unequipBtn.style.display = 'none';
    }
    
    if (item.upgrades && item.upgrades.length > 0) {
        upgradeBtn.style.display = 'block';
    } else {
        upgradeBtn.style.display = 'none';
    }
    
    document.getElementById('item-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('item-modal').classList.add('hidden');
    currentModalItem = null;
}

// Level Up Modal
let wasAutoCombatEnabledBeforeLevelUp = false;

function showLevelUpModal(wasAutoCombat) {
    wasAutoCombatEnabledBeforeLevelUp = wasAutoCombat;
    
    // Reset pending allocations
    gameState.pendingStatAllocation = {
        attack: 0,
        defense: 0,
        maxhp: 0,
        crit: 0,
        dodge: 0,
        speed: 0
    };
    
    // Update modal content
    document.getElementById('levelup-level').textContent = gameState.player.level;
    document.getElementById('available-points').textContent = gameState.player.statPoints;
    
    // Update current stat values
    document.getElementById('alloc-attack').textContent = gameState.player.baseAttack;
    document.getElementById('alloc-defense').textContent = gameState.player.baseDefense;
    document.getElementById('alloc-maxhp').textContent = gameState.player.maxHp;
    document.getElementById('alloc-crit').textContent = Math.floor(gameState.player.baseCrit * 100);
    document.getElementById('alloc-dodge').textContent = Math.floor(gameState.player.baseDodge * 100);
    document.getElementById('alloc-speed').textContent = gameState.player.baseSpeed;
    
    // Reset allocated amounts display
    document.getElementById('allocated-attack').textContent = '0';
    document.getElementById('allocated-defense').textContent = '0';
    document.getElementById('allocated-maxhp').textContent = '0';
    document.getElementById('allocated-crit').textContent = '0';
    document.getElementById('allocated-dodge').textContent = '0';
    document.getElementById('allocated-speed').textContent = '0';
    
    // Show modal
    document.getElementById('levelup-modal').classList.remove('hidden');
}

function allocateStat(stat, amount) {
    const currentAllocation = gameState.pendingStatAllocation[stat];
    const newAllocation = currentAllocation + amount;
    
    // Calculate total points being used
    let totalAllocated = 0;
    Object.keys(gameState.pendingStatAllocation).forEach(key => {
        if (key === stat) {
            totalAllocated += newAllocation;
        } else {
            totalAllocated += gameState.pendingStatAllocation[key];
        }
    });
    
    // Check if we have enough points
    if (totalAllocated > gameState.player.statPoints) {
        return; // Can't allocate more than available
    }
    
    // Check if trying to deallocate below 0
    if (newAllocation < 0) {
        return;
    }
    
    // Update allocation
    gameState.pendingStatAllocation[stat] = newAllocation;
    
    // Update UI
    updateStatAllocationUI();
}

function updateStatAllocationUI() {
    // Update allocated amounts
    document.getElementById('allocated-attack').textContent = gameState.pendingStatAllocation.attack;
    document.getElementById('allocated-defense').textContent = gameState.pendingStatAllocation.defense;
    document.getElementById('allocated-maxhp').textContent = gameState.pendingStatAllocation.maxhp;
    document.getElementById('allocated-crit').textContent = gameState.pendingStatAllocation.crit;
    document.getElementById('allocated-dodge').textContent = gameState.pendingStatAllocation.dodge;
    document.getElementById('allocated-speed').textContent = gameState.pendingStatAllocation.speed;
    
    // Calculate remaining points
    let totalAllocated = 0;
    Object.values(gameState.pendingStatAllocation).forEach(val => totalAllocated += val);
    const remaining = gameState.player.statPoints - totalAllocated;
    
    document.getElementById('available-points').textContent = remaining;
}

function confirmLevelUp() {
    // Apply stat allocations
    gameState.player.baseAttack += gameState.pendingStatAllocation.attack * 2; // 2 attack per point
    gameState.player.baseDefense += gameState.pendingStatAllocation.defense * 1; // 1 defense per point
    gameState.player.maxHp += gameState.pendingStatAllocation.maxhp * 10; // 10 HP per point
    gameState.player.baseCrit += gameState.pendingStatAllocation.crit * 0.02; // 2% crit per point
    gameState.player.baseDodge += gameState.pendingStatAllocation.dodge * 0.02; // 2% dodge per point
    gameState.player.baseSpeed += gameState.pendingStatAllocation.speed * 1; // 1 speed per point
    
    // Reset stat points
    gameState.player.statPoints = 0;
    
    // Heal to full
    gameState.player.hp = gameState.player.maxHp;
    
    // Close modal
    document.getElementById('levelup-modal').classList.add('hidden');
    
    // Resume auto-combat if it was enabled
    if (wasAutoCombatEnabledBeforeLevelUp && !gameState.autoCombatEnabled) {
        startAutoCombat();
    }
    
    addCombatLog('✨ Stats upgraded! Ready for battle!');
    updateUI();
    
    // Auto-save after stat allocation
    saveGame();
}

function closeLevelUpModal() {
    document.getElementById('levelup-modal').classList.add('hidden');
}

// Arena System
function showArenaModal() {
    const grid = document.getElementById('arena-tiers-grid');
    grid.innerHTML = '';
    
    arenaTiers.forEach((tier, index) => {
        const levelLocked = gameState.player.level < tier.requiredLevel;
        const progressionLocked = tier.tier > gameState.arena.currentTier + 1;
        const isLocked = levelLocked || progressionLocked;
        const isCurrent = tier.tier === gameState.arena.currentTier;
        
        const card = document.createElement('div');
        card.className = `arena-tier-card ${isLocked ? 'locked' : ''} ${isCurrent ? 'current' : ''}`;
        
        if (!isLocked) {
            card.addEventListener('click', () => enterArena(tier.tier));
        }
        
        let lockMessage = '';
        if (levelLocked) {
            lockMessage = `<p style="color: var(--danger-color); margin-top: 10px; text-align: center;">🔒 Requires Level ${tier.requiredLevel}</p>`;
        } else if (progressionLocked) {
            lockMessage = '<p style="color: var(--danger-color); margin-top: 10px; text-align: center;">🔒 Complete previous tiers first</p>';
        }
        
        card.innerHTML = `
            <div class="arena-tier-header">
                <div class="arena-tier-emoji">${tier.emoji}</div>
                <div class="arena-tier-info">
                    <h3>${tier.name}</h3>
                    <p>${tier.rounds} rounds • Difficulty ${tier.difficultyMultiplier}x • Level ${tier.requiredLevel}+</p>
                </div>
            </div>
            <div class="arena-tier-rewards">
                <div class="reward-item">💰 <span class="reward-value">+${tier.rewards.gold}</span></div>
                <div class="reward-item">⭐ <span class="reward-value">+${tier.rewards.xp} XP</span></div>
                <div class="reward-item">🎁 <span class="reward-value">${Math.floor(tier.rewards.itemChance * 100)}% Items</span></div>
            </div>
            ${lockMessage}
            ${isCurrent && !isLocked ? '<p style="color: var(--warning-color); margin-top: 10px; text-align: center;">Current Tier</p>' : ''}
        `;
        
        grid.appendChild(card);
    });
    
    document.getElementById('arena-modal').classList.remove('hidden');
}

function enterArena(tier) {
    // Pause auto-combat if active
    if (gameState.autoCombatEnabled) {
        toggleAutoCombat();
    }
    
    // Initialize arena
    gameState.arena = {
        inArena: true,
        currentTier: tier,
        currentRound: 0,
        totalRounds: arenaTiers.find(t => t.tier === tier).rounds,
        victoriesInRound: 0,
        defeatsInRound: 0
    };
    
    // Heal player
    gameState.player.hp = gameState.player.maxHp;
    
    // Close arena selection modal
    document.getElementById('arena-modal').classList.add('hidden');
    
    // Show arena status
    document.getElementById('arena-status').style.display = 'block';
    document.getElementById('arena-btn').style.display = 'none';
    
    // Update UI
    updateArenaUI();
    
    // Spawn first arena enemy
    spawnEnemy();
    
    addCombatLog(`🏆 Entered ${arenaTiers.find(t => t.tier === tier).name}!`);
    addCombatLog(`⚔️ Prepare for ${gameState.arena.totalRounds} rounds of combat!`);
}

function completeArena(victory) {
    const tierData = arenaTiers.find(t => t.tier === gameState.arena.currentTier);
    
    // Reset combat state
    gameState.combat.playerAction = null;
    gameState.combat.enemyAction = null;
    updateEnemyActionPreview('?');
    
    // Pause auto-combat
    if (gameState.autoCombatEnabled) {
        toggleAutoCombat();
    }
    
    // Calculate rewards
    const rewards = {
        gold: 0,
        xp: 0,
        items: []
    };
    
    if (victory) {
        rewards.gold = tierData.rewards.gold;
        rewards.xp = tierData.rewards.xp;
        
        // Award items based on chance
        const itemRolls = Math.floor(tierData.rewards.itemChance * 3) + 1;
        for (let i = 0; i < itemRolls; i++) {
            if (Math.random() < tierData.rewards.itemChance) {
                const equipmentItems = Object.values(gameState.itemDatabase).filter(item => 
                    item.tags && item.tags.includes('equipment') && 
                    item.requiredLevel <= gameState.player.level + 10
                );
                if (equipmentItems.length > 0) {
                    const randomItem = equipmentItems[Math.floor(Math.random() * equipmentItems.length)];
                    rewards.items.push(randomItem);
                    addItemToInventory(randomItem.id);
                }
            }
        }
        
        gameState.player.gold += rewards.gold;
        gameState.player.xp += rewards.xp;
    }
    
    // Show spoils modal
    showSpoilsModal(victory, rewards, tierData);
    
    // Reset arena state
    gameState.arena.inArena = false;
    
    // Hide arena status, show arena button
    document.getElementById('arena-status').style.display = 'none';
    document.getElementById('arena-btn').style.display = 'block';
    
    // Heal player
    gameState.player.hp = gameState.player.maxHp;
    
    updateUI();
}

function showSpoilsModal(victory, rewards, tierData) {
    const modal = document.getElementById('spoils-modal');
    
    if (victory) {
        document.getElementById('spoils-title').textContent = '🎉 VICTORY!';
        document.getElementById('spoils-subtitle').textContent = `You conquered the ${tierData.name}!`;
    } else {
        document.getElementById('spoils-title').textContent = '💀 DEFEATED';
        document.getElementById('spoils-subtitle').textContent = `You were defeated in the ${tierData.name}`;
    }
    
    // Show rewards
    const rewardsEl = document.getElementById('spoils-rewards');
    rewardsEl.innerHTML = '';
    
    if (victory) {
        rewardsEl.innerHTML = `
            <div class="reward-line">
                <span><span class="reward-icon">💰</span> Gold</span>
                <span class="reward-amount">+${rewards.gold}</span>
            </div>
            <div class="reward-line">
                <span><span class="reward-icon">⭐</span> Experience</span>
                <span class="reward-amount">+${rewards.xp}</span>
            </div>
            ${rewards.items.length > 0 ? `
                <div class="reward-line">
                    <span><span class="reward-icon">🎁</span> Items</span>
                    <span class="reward-amount">${rewards.items.map(i => i.name).join(', ')}</span>
                </div>
            ` : ''}
        `;
        
        // Show progression buttons
        document.getElementById('advance-tier-btn').style.display = gameState.arena.currentTier < arenaTiers.length ? 'block' : 'none';
        document.getElementById('retry-tier-btn').style.display = 'block';
    } else {
        rewardsEl.innerHTML = `
            <p style="text-align: center; color: var(--text-muted);">Better luck next time!</p>
            <p style="text-align: center; color: var(--text-secondary);">Victories: ${gameState.arena.victoriesInRound} | Defeats: ${gameState.arena.defeatsInRound}</p>
        `;
        
        // Show downgrade or retry buttons
        document.getElementById('advance-tier-btn').style.display = 'none';
        document.getElementById('retry-tier-btn').style.display = 'block';
    }
    
    modal.classList.remove('hidden');
}

function advanceToNextTier() {
    if (gameState.arena.currentTier < arenaTiers.length) {
        gameState.arena.currentTier++;
    }
    closeSpoilsModal();
    showArenaModal();
}

function retryCurrentTier() {
    closeSpoilsModal();
    enterArena(gameState.arena.currentTier);
}

function leaveArena() {
    closeSpoilsModal();
    spawnEnemy(); // Return to normal combat
}

function closeSpoilsModal() {
    document.getElementById('spoils-modal').classList.add('hidden');
}

function updateArenaUI() {
    if (!gameState.arena.inArena) return;
    
    const tierData = arenaTiers.find(t => t.tier === gameState.arena.currentTier);
    
    document.getElementById('arena-name').textContent = tierData.name + ' ' + tierData.emoji;
    document.getElementById('current-round').textContent = gameState.arena.currentRound;
    document.getElementById('total-rounds').textContent = tierData.rounds;
    document.getElementById('arena-wins').textContent = gameState.arena.victoriesInRound;
    document.getElementById('arena-losses').textContent = gameState.arena.defeatsInRound;
}

// Event Listeners
function setupEventListeners() {
    try {
        console.log('Setting up event listeners...');
        
        // Combat action buttons
        const normalBtn = document.getElementById('normal-attack-btn');
        console.log('Normal attack button:', normalBtn);
        if (normalBtn) {
            normalBtn.addEventListener('click', () => choosePlayerAction('normal'));
            console.log('Normal attack button listener added');
        }
        
        document.getElementById('heavy-attack-btn').addEventListener('click', () => choosePlayerAction('heavy'));
        document.getElementById('quick-attack-btn').addEventListener('click', () => choosePlayerAction('quick'));
        document.getElementById('block-btn').addEventListener('click', () => choosePlayerAction('block'));
    
    // Special attack button
    document.getElementById('special-btn').addEventListener('click', useSpecialAttack);
    
    // Auto-combat toggle button
    const autoCombatBtn = document.getElementById('auto-combat-btn');
    if (autoCombatBtn) {
        autoCombatBtn.addEventListener('click', toggleAutoCombat);
    }
    
    // Inventory tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const tab = btn.dataset.tab;
            document.getElementById('inventory-equipment').classList.add('hidden');
            document.getElementById('inventory-materials').classList.add('hidden');
            document.getElementById(`inventory-${tab}`).classList.remove('hidden');
        });
    });
    
    // Modal
    document.querySelector('.modal-close').addEventListener('click', closeModal);
    document.getElementById('item-modal').addEventListener('click', (e) => {
        if (e.target.id === 'item-modal') closeModal();
    });
    
    // Modal buttons
    document.getElementById('equip-btn').addEventListener('click', () => {
        if (currentModalItem) equipItem(currentModalItem);
    });
    
    document.getElementById('unequip-btn').addEventListener('click', () => {
        if (currentModalItem) unequipCurrentItem(currentModalItem);
    });
    
    document.getElementById('upgrade-btn').addEventListener('click', () => {
        if (currentModalItem) upgradeItem(currentModalItem);
    });
    
    document.getElementById('sell-btn').addEventListener('click', () => {
        if (currentModalItem) sellItem(currentModalItem);
    });
    
    // Equipment slots
    document.querySelectorAll('.equipment-slot').forEach(slot => {
        slot.addEventListener('click', () => {
            const slotName = slot.dataset.slot;
            const itemId = gameState.equipment[slotName];
            if (itemId) {
                showItemModal(itemId);
            }
        });
        
        // Right-click to unequip
        slot.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const slotName = slot.dataset.slot;
            const itemId = gameState.equipment[slotName];
            if (itemId) {
                unequipItem(slotName);
            }
        });
    });
    
    // Level up stat allocation buttons
    document.querySelectorAll('.btn-alloc').forEach(btn => {
        btn.addEventListener('click', () => {
            const stat = btn.dataset.stat;
            const action = btn.dataset.action;
            const amount = action === 'increase' ? 1 : -1;
            allocateStat(stat, amount);
        });
    });
    
    // Confirm level up button
    document.getElementById('confirm-levelup-btn').addEventListener('click', confirmLevelUp);
    
    // Arena buttons
    document.getElementById('arena-btn').addEventListener('click', () => {
        const minLevel = arenaTiers[0].requiredLevel;
        if (gameState.player.level >= minLevel) {
            showArenaModal();
        }
    });
    document.getElementById('arena-modal-close').addEventListener('click', () => {
        document.getElementById('arena-modal').classList.add('hidden');
    });
    
    // Spoils of war buttons
    document.getElementById('advance-tier-btn').addEventListener('click', advanceToNextTier);
    document.getElementById('retry-tier-btn').addEventListener('click', retryCurrentTier);
    document.getElementById('leave-arena-btn').addEventListener('click', leaveArena);
    
    // Auto-combat config modal buttons
    document.getElementById('confirm-autocombat-btn').addEventListener('click', confirmAutoCombatConfig);
    document.getElementById('cancel-autocombat-btn').addEventListener('click', cancelAutoCombatConfig);
    document.getElementById('autocombat-modal-close').addEventListener('click', cancelAutoCombatConfig);
    
    // Flee and rest buttons
    document.getElementById('flee-btn').addEventListener('click', showFleeConfirmation);
    document.getElementById('rest-btn').addEventListener('click', showRestConfirmation);
    
    // Flee confirmation modal
    document.getElementById('confirm-flee-btn').addEventListener('click', confirmFlee);
    document.getElementById('cancel-flee-btn').addEventListener('click', cancelFlee);
    document.getElementById('flee-modal-close').addEventListener('click', cancelFlee);
    
    // Rest confirmation modal
    document.getElementById('confirm-rest-btn').addEventListener('click', confirmRest);
    document.getElementById('cancel-rest-btn').addEventListener('click', cancelRest);
    document.getElementById('rest-modal-close').addEventListener('click', cancelRest);
    
    // Save/Load buttons
    document.getElementById('manual-save-btn').addEventListener('click', () => {
        if (saveGame()) {
            addCombatLog('💾 Game saved successfully!');
        }
    });
    
    document.getElementById('export-save-btn').addEventListener('click', exportSave);
    
    document.getElementById('delete-save-btn').addEventListener('click', () => {
        if (confirm('⚠️ Are you sure you want to delete your save? This cannot be undone!')) {
            deleteSave();
        }
    });
    
    // Merchant panel is now handled by the panel system
    
    // Shop button - now just shows the merchant inventory
    document.getElementById('shop-btn').addEventListener('click', () => {
        // Scroll to merchant panel
        const merchantPanel = document.querySelector('.merchant-panel');
        if (merchantPanel) {
            merchantPanel.scrollIntoView({ behavior: 'smooth' });
        }
    });
    
    // Setup customizable cards
    setupCustomizableCards();
    
    // Debug buttons removed - merchant is now working properly
    
        console.log('Event listeners setup complete');
    } catch (error) {
        console.error('Error setting up event listeners:', error);
        addCombatLog('❌ Error setting up game controls! Please refresh the page.');
    }
}

// Auto-combat
function toggleAutoCombat() {
    if (gameState.autoCombatEnabled) {
        // Disable auto-combat
        gameState.autoCombatEnabled = false;
        if (gameState.autoAttackInterval) {
            clearInterval(gameState.autoAttackInterval);
            gameState.autoAttackInterval = null;
        }
        addCombatLog('⏸️ Auto-Combat disabled');
        updateAutoCombatButton();
    } else {
        // Show config modal before enabling
        showAutoCombatConfig();
    }
}

function showAutoCombatConfig() {
    // Load current config into modal
    document.querySelector(`input[name="normal-freq"][value="${gameState.autoCombatConfig.normal}"]`).checked = true;
    document.querySelector(`input[name="heavy-freq"][value="${gameState.autoCombatConfig.heavy}"]`).checked = true;
    document.querySelector(`input[name="quick-freq"][value="${gameState.autoCombatConfig.quick}"]`).checked = true;
    document.querySelector(`input[name="block-freq"][value="${gameState.autoCombatConfig.block}"]`).checked = true;
    
    // Show modal
    document.getElementById('autocombat-config-modal').classList.remove('hidden');
}

function confirmAutoCombatConfig() {
    // Save config
    gameState.autoCombatConfig.normal = document.querySelector('input[name="normal-freq"]:checked').value;
    gameState.autoCombatConfig.heavy = document.querySelector('input[name="heavy-freq"]:checked').value;
    gameState.autoCombatConfig.quick = document.querySelector('input[name="quick-freq"]:checked').value;
    gameState.autoCombatConfig.block = document.querySelector('input[name="block-freq"]:checked').value;
    
    // Close modal
    document.getElementById('autocombat-config-modal').classList.add('hidden');
    
    // Start auto-combat
    startAutoCombat();
}

function cancelAutoCombatConfig() {
    document.getElementById('autocombat-config-modal').classList.add('hidden');
}

function startAutoCombat() {
    gameState.autoCombatEnabled = true;
    
    gameState.autoAttackInterval = setInterval(() => {
        // Only act if no action is currently being processed
        // Note: choosePlayerAction() handles stunned state and spawning new enemies
        if (!gameState.combat.playerAction && !gameState.combat.enemyAction) {
            const action = selectAutoCombatAction();
            choosePlayerAction(action);
        }
    }, 2000);
    
    addCombatLog('⚡ Auto-Combat enabled with custom strategy!');
    updateAutoCombatButton();
}

function selectAutoCombatAction() {
    // Strategic logic: If enemy is stunned, use high-damage attacks!
    if (gameState.combat.enemyStunned) {
        const availableHighDamageActions = [];
        
        // Heavy attack deals 1.5x damage
        if (gameState.autoCombatConfig.heavy !== 'never') {
            availableHighDamageActions.push('heavy');
        }
        
        // Quick strike deals 2x damage (and won't be blocked by stunned enemy)
        if (gameState.autoCombatConfig.quick !== 'never') {
            availableHighDamageActions.push('quick');
        }
        
        // If we have high-damage attacks available, use one
        if (availableHighDamageActions.length > 0) {
            return availableHighDamageActions[Math.floor(Math.random() * availableHighDamageActions.length)];
        }
        // Otherwise fall through to normal weighted selection
    }
    
    // Build weighted action pool based on config
    const actionPool = [];
    
    const frequencyWeights = {
        'never': 0,
        'rarely': 1,
        'occasionally': 3,
        'frequently': 5
    };
    
    // Add actions to pool based on frequency
    const actions = [
        { name: 'normal', config: gameState.autoCombatConfig.normal },
        { name: 'heavy', config: gameState.autoCombatConfig.heavy },
        { name: 'quick', config: gameState.autoCombatConfig.quick },
        { name: 'block', config: gameState.autoCombatConfig.block }
    ];
    
    actions.forEach(action => {
        const weight = frequencyWeights[action.config];
        for (let i = 0; i < weight; i++) {
            actionPool.push(action.name);
        }
    });
    
    // If all actions are set to "never", default to normal attack
    if (actionPool.length === 0) {
        return 'normal';
    }
    
    // Select random action from weighted pool
    return actionPool[Math.floor(Math.random() * actionPool.length)];
}

function updateAutoCombatButton() {
    const btn = document.getElementById('auto-combat-btn');
    if (btn) {
        if (gameState.autoCombatEnabled) {
            btn.textContent = '⏸️ Auto: ON';
            btn.classList.add('active');
        } else {
            btn.textContent = '▶️ Auto: OFF';
            btn.classList.remove('active');
        }
    }
}

// Customizable Cards System
function setupCustomizableCards() {
    // Make all customizable cards draggable and resizable
    document.querySelectorAll('.customizable-card').forEach(card => {
        makeCardDraggable(card);
        makeCardResizable(card);
        setupCardControls(card);
    });
    
    // Load saved card layout
    loadCardLayout();
}

function makeCardDraggable(card) {
    const header = card.querySelector('.card-header');
    let isDragging = false;
    let currentX, currentY;
    let initialX, initialY;
    let xOffset = 0, yOffset = 0;

    header.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    function dragStart(e) {
        if (e.target.classList.contains('card-btn')) return; // Don't drag when clicking buttons
        
        initialX = e.clientX - xOffset;
        initialY = e.clientY - yOffset;
        
        if (e.target === header || header.contains(e.target)) {
            isDragging = true;
            card.classList.add('dragging');
            e.preventDefault();
        }
    }

    function drag(e) {
        if (isDragging) {
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;

            xOffset = currentX;
            yOffset = currentY;

            // Move the card
            card.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        }
    }

    function dragEnd() {
        if (isDragging) {
            initialX = currentX;
            initialY = currentY;
            isDragging = false;
            card.classList.remove('dragging');
            saveCardLayout();
        }
    }
}

function makeCardResizable(card) {
    const resizeHandle = card.querySelector('.resize-handle');
    let isResizing = false;
    let startX, startY, startWidth, startHeight;

    resizeHandle.addEventListener('mousedown', resizeStart);
    document.addEventListener('mousemove', resize);
    document.addEventListener('mouseup', resizeEnd);

    function resizeStart(e) {
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        startWidth = parseInt(window.getComputedStyle(card).width, 10);
        startHeight = parseInt(window.getComputedStyle(card).height, 10);
        e.preventDefault();
    }

    function resize(e) {
        if (isResizing) {
            const newWidth = startWidth + e.clientX - startX;
            const newHeight = startHeight + e.clientY - startY;
            
            card.style.width = Math.max(200, newWidth) + 'px';
            card.style.height = Math.max(150, newHeight) + 'px';
        }
    }

    function resizeEnd() {
        isResizing = false;
        saveCardLayout();
    }
}

function setupCardControls(card) {
    const minimizeBtn = card.querySelector('.minimize-btn');
    const closeBtn = card.querySelector('.close-btn');

    if (minimizeBtn) {
        minimizeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            card.classList.toggle('minimized');
            saveCardLayout();
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            card.classList.add('hidden');
            saveCardLayout();
        });
    }
}

function saveCardLayout() {
    const layout = {};
    document.querySelectorAll('.customizable-card').forEach(card => {
        const cardId = card.getAttribute('data-card-id');
        const rect = card.getBoundingClientRect();
        
        layout[cardId] = {
            x: rect.left,
            y: rect.top,
            width: card.style.width || rect.width,
            height: card.style.height || rect.height,
            minimized: card.classList.contains('minimized'),
            hidden: card.classList.contains('hidden'),
            transform: card.style.transform || 'none'
        };
    });
    
    localStorage.setItem('cardLayout', JSON.stringify(layout));
}

function loadCardLayout() {
    const layout = JSON.parse(localStorage.getItem('cardLayout') || '{}');
    
    Object.entries(layout).forEach(([cardId, config]) => {
        const card = document.querySelector(`[data-card-id="${cardId}"]`);
        if (card && config) {
            // Apply saved position and size
            if (config.transform && config.transform !== 'none') {
                card.style.transform = config.transform;
            }
            
            if (config.width) card.style.width = config.width;
            if (config.height) card.style.height = config.height;
            
            // Apply saved state
            if (config.minimized) card.classList.add('minimized');
            if (config.hidden) card.classList.add('hidden');
        }
    });
}

// Start the game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    initGame();
}

