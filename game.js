/**
 * 🏰 地下文字城 v1.0.0
 * 纯文字 Roguelike
 */

// ==================== 数据表 ====================
const MONSTERS = [
    { name: '史莱姆', hp: 20, attack: 5, exp: 10, gold: 5 },
    { name: '哥布林', hp: 30, attack: 8, exp: 15, gold: 10 },
    { name: '骷髅兵', hp: 40, attack: 12, exp: 20, gold: 15 },
    { name: '兽人', hp: 60, attack: 15, exp: 30, gold: 25 },
    { name: '食人魔', hp: 100, attack: 20, exp: 50, gold: 40 },
    { name: '黑龙', hp: 200, attack: 30, exp: 100, gold: 100, boss: true }
];

const ITEMS = {
    weapons: [
        { name: '木剑', attack: 5, rarity: 'common' },
        { name: '铁剑', attack: 10, rarity: 'common' },
        { name: '钢剑', attack: 18, rarity: 'uncommon' },
        { name: '银剑', attack: 25, rarity: 'rare' },
        { name: '龙剑', attack: 40, rarity: 'epic' },
        { name: '神剑', attack: 60, rarity: 'legendary' }
    ],
    armors: [
        { name: '布衣', defense: 3, rarity: 'common' },
        { name: '皮甲', defense: 8, rarity: 'common' },
        { name: '铁甲', defense: 15, rarity: 'uncommon' },
        { name: '钢甲', defense: 25, rarity: 'rare' },
        { name: '龙甲', defense: 40, rarity: 'epic' },
        { name: '神甲', defense: 60, rarity: 'legendary' }
    ],
    potions: [
        { name: '小血瓶', heal: 30, cost: 20 },
        { name: '中血瓶', heal: 60, cost: 40 },
        { name: '大血瓶', heal: 100, cost: 70 }
    ]
};

const EVENTS = [
    { text: '你发现了一个宝箱！', effect: 'gold', value: [20, 50] },
    { text: '你找到了一个喷泉，喝了水后...', effect: 'heal', value: [20, 40] },
    { text: '一个神秘商人出现了！', effect: 'shop' },
    { text: '你踩到了陷阱！', effect: 'damage', value: [10, 20] },
    { text: '你发现了一具尸体，搜刮到...', effect: 'item' },
    { text: '一阵神秘的力量涌过你的身体...', effect: 'maxhp', value: [10, 20] }
];

// ==================== 游戏类 ====================
class Game {
    constructor() {
        this.player = null;
        this.floor = 1;
        this.log = [];
        this.inCombat = false;
        this.currentMonster = null;
    }
    
    start() {
        this.player = {
            hp: 100,
            maxHp: 100,
            gold: 0,
            attack: 10,
            defense: 0,
            weapon: null,
            armor: null,
            potions: 1
        };
        
        this.floor = 1;
        this.log = [];
        this.inCombat = false;
        this.currentMonster = null;
        
        document.getElementById('startScreen').style.display = 'none';
        document.getElementById('deathScreen').style.display = 'none';
        
        this.addLog('=== 新的冒险开始 ===', 'event');
        this.addLog('你站在地下城的入口。');
        this.addLog('前方是未知的危险...');
        
        this.updateUI();
    }
    
    addLog(text, type = '') {
        this.log.unshift({ text, type });
        if (this.log.length > 50) this.log.pop();
        this.renderLog();
    }
    
    renderLog() {
        const logEl = document.getElementById('log');
        logEl.innerHTML = this.log.map(entry => 
            `<div class="log-entry log-${entry.type}">${entry.text}</div>`
        ).join('');
    }
    
    updateUI() {
        document.getElementById('hp').textContent = `${this.player.hp}/${this.player.maxHp}`;
        document.getElementById('gold').textContent = this.player.gold;
        document.getElementById('floor').textContent = this.floor;
        
        const weaponName = this.player.weapon ? 
            `<span class="equip-name rarity-${this.player.weapon.rarity}">${this.player.weapon.name} (+${this.player.weapon.attack})</span>` : '无';
        const armorName = this.player.armor ? 
            `<span class="equip-name rarity-${this.player.armor.rarity}">${this.player.armor.name} (+${this.player.armor.defense})</span>` : '无';
        
        document.querySelector('#equipment .equip-item:first-child').innerHTML = `⚔️ 武器：${weaponName}`;
        document.querySelector('#equipment .equip-item:last-child').innerHTML = `🛡️ 护甲：${armorName}`;
        
        // 按钮状态
        const buttons = document.querySelectorAll('#actions .btn');
        buttons.forEach(btn => {
            btn.disabled = this.inCombat;
        });
    }
    
    // 探索
    explore() {
        if (this.inCombat) return;
        
        const roll = Math.random();
        
        if (roll < 0.5) {
            // 遭遇怪物
            this.combat();
        } else if (roll < 0.8) {
            // 随机事件
            this.randomEvent();
        } else {
            // 发现物品
            this.findItem();
        }
    }
    
    // 战斗
    combat() {
        const monsterTemplate = MONSTERS[Math.min(
            Math.floor(this.floor / 3) + Math.floor(Math.random() * 3),
            MONSTERS.length - 1
        )];
        
        this.currentMonster = { ...monsterTemplate };
        this.inCombat = true;
        
        this.addLog(`⚔️ 遭遇了 ${this.currentMonster.name}！`, 'combat');
        this.addLog(`敌人 HP: ${this.currentMonster.hp} | 攻击：${this.currentMonster.attack}`);
        
        this.updateUI();
        
        // 自动战斗
        setTimeout(() => this.combatRound(), 500);
    }
    
    combatRound() {
        if (!this.inCombat) return;
        
        const monster = this.currentMonster;
        const player = this.player;
        
        // 玩家攻击
        const playerDmg = Math.max(1, player.attack - Math.floor(monster.attack / 3));
        monster.hp -= playerDmg;
        this.addLog(`你攻击 ${monster.name}，造成 ${playerDmg} 点伤害`, 'combat');
        
        if (monster.hp <= 0) {
            this.winCombat();
            return;
        }
        
        // 怪物攻击
        const monsterDmg = Math.max(1, monster.attack - player.defense);
        player.hp -= monsterDmg;
        this.addLog(`${monster.name} 攻击你，造成 ${monsterDmg} 点伤害`, 'combat');
        
        this.updateUI();
        
        if (player.hp <= 0) {
            this.death();
            return;
        }
        
        // 继续战斗
        setTimeout(() => this.combatRound(), 800);
    }
    
    winCombat() {
        const monster = this.currentMonster;
        this.inCombat = false;
        this.currentMonster = null;
        
        this.player.gold += monster.gold;
        this.addLog(`✨ 击败了 ${monster.name}！`, 'loot');
        this.addLog(`获得 ${monster.gold} 金币`, 'loot');
        
        // 几率掉落装备
        if (Math.random() < 0.3) {
            this.dropItem();
        }
        
        this.updateUI();
    }
    
    dropItem() {
        const dropType = Math.random() < 0.5 ? 'weapons' : 'armors';
        const itemPool = ITEMS[dropType];
        const rarityRoll = Math.random();
        
        let rarityIndex;
        if (rarityRoll < 0.4) rarityIndex = 0; // common
        else if (rarityRoll < 0.6) rarityIndex = 1; // common
        else if (rarityRoll < 0.75) rarityIndex = 2; // uncommon
        else if (rarityRoll < 0.9) rarityIndex = 3; // rare
        else if (rarityRoll < 0.97) rarityIndex = 4; // epic
        else rarityIndex = 5; // legendary
        
        const item = { ...itemPool[rarityIndex] };
        
        if (dropType === 'weapons') {
            this.player.weapon = item;
            this.player.attack = 10 + item.attack;
        } else {
            this.player.armor = item;
            this.player.defense = item.defense;
        }
        
        this.addLog(`🎁 获得 ${item.rarity === 'legendary' ? '传说' : item.rarity === 'epic' ? '史诗' : item.rarity === 'rare' ? '稀有' : ''}${item.name}！`, 'loot');
    }
    
    // 随机事件
    randomEvent() {
        const event = EVENTS[Math.floor(Math.random() * EVENTS.length)];
        this.addLog(event.text, 'event');
        
        switch(event.effect) {
            case 'gold':
                const gold = Math.floor(Math.random() * (event.value[1] - event.value[0]) + event.value[0]);
                this.player.gold += gold;
                this.addLog(`获得 ${gold} 金币`, 'loot');
                break;
            case 'heal':
                const heal = Math.floor(Math.random() * (event.value[1] - event.value[0]) + event.value[0]);
                this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
                this.addLog(`恢复了 ${heal} 点生命`, 'heal');
                break;
            case 'damage':
                const dmg = Math.floor(Math.random() * (event.value[1] - event.value[0]) + event.value[0]);
                this.player.hp -= dmg;
                this.addLog(`受到 ${dmg} 点伤害`, 'combat');
                if (this.player.hp <= 0) this.death();
                break;
            case 'maxhp':
                const hpUp = Math.floor(Math.random() * (event.value[1] - event.value[0]) + event.value[0]);
                this.player.maxHp += hpUp;
                this.player.hp += hpUp;
                this.addLog(`最大生命 +${hpUp}`, 'heal');
                break;
            case 'shop':
                this.addLog('商人：要来点什么吗？（使用休息按钮）', 'event');
                break;
            case 'item':
                this.player.potions++;
                this.addLog('获得 血瓶 x1', 'loot');
                break;
        }
        
        this.updateUI();
    }
    
    // 发现物品
    findItem() {
        const roll = Math.random();
        if (roll < 0.5) {
            const gold = Math.floor(Math.random() * 30) + 10;
            this.player.gold += gold;
            this.addLog(`💰 发现 ${gold} 金币`, 'loot');
        } else {
            this.player.potions++;
            this.addLog('🧪 发现 血瓶 x1', 'loot');
        }
        this.updateUI();
    }
    
    // 休息
    rest() {
        if (this.inCombat) return;
        
        // 检查是否有血瓶
        if (this.player.potions > 0 && this.player.hp < this.player.maxHp) {
            this.player.potions--;
            const heal = Math.min(50, this.player.maxHp - this.player.hp);
            this.player.hp += heal;
            this.addLog(`🧪 使用血瓶，恢复 ${heal} 点生命`, 'heal');
            this.updateUI();
            return;
        }
        
        // 普通休息
        const heal = Math.floor(this.player.maxHp * 0.1);
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
        this.addLog(`💤 休息片刻，恢复 ${heal} 点生命`, 'heal');
        
        // 几率遭遇偷袭
        if (Math.random() < 0.2) {
            this.addLog('⚠️ 休息时遭到偷袭！', 'combat');
            setTimeout(() => this.combat(), 500);
        }
        
        this.updateUI();
    }
    
    // 商店
    shop() {
        if (this.inCombat) return;
        
        this.addLog('=== 商店 ===', 'event');
        
        // 卖血瓶
        if (this.player.potions > 0) {
            const sellPrice = 10;
            this.player.potions--;
            this.player.gold += sellPrice;
            this.addLog(`卖出 血瓶，获得 ${sellPrice} 金币`, 'loot');
        }
        
        // 买血瓶
        const potionCost = 25;
        if (this.player.gold >= potionCost) {
            this.player.gold -= potionCost;
            this.player.potions++;
            this.addLog(`购买 血瓶，花费 ${potionCost} 金币`, 'event');
        }
        
        this.updateUI();
    }
    
    // 下一层
    descend() {
        if (this.inCombat) return;
        
        this.floor++;
        this.addLog(`⬇️ 到达第 ${this.floor} 层`, 'event');
        this.addLog('气氛变得更加危险...', 'event');
        
        // 每 5 层 BOSS
        if (this.floor % 5 === 0) {
            this.addLog('⚠️ 感受到强大的气息...', 'combat');
        }
        
        this.updateUI();
    }
    
    // 死亡
    death() {
        this.addLog('💀 你死了...', 'death');
        this.addLog(`最终到达：第 ${this.floor} 层`, 'death');
        this.addLog(`击杀怪物：未知`, 'death');
        
        document.getElementById('deathStats').innerHTML = 
            `到达层数：${this.floor}<br>金币：${this.player.gold}`;
        
        setTimeout(() => {
            document.getElementById('deathScreen').style.display = 'flex';
        }, 1000);
    }
}

// ==================== 游戏初始化 ====================
const game = new Game();
console.log('🏰 地下文字城 v1.0.0 已加载');
