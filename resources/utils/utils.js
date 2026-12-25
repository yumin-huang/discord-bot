const client = require('../../main')
const config = require('../../config.json')
const {query} = require('../database')

class Role {
  static async _getMember(userID, guildID) {
    const guild =
      client.guilds.cache.get(guildID) || (await client.guilds.fetch(guildID))
    const member =
      guild.members.cache.get(userID) || (await guild.members.fetch(userID))
    return member
  }

  static async has(userID, guildID, roleID) {
    const member = await Role._getMember(userID, guildID)
    return member.roles.cache.has(roleID)
  }

  static async add(userID, guildID, roleID) {
    const member = await Role._getMember(userID, guildID)
    return await member.roles.add(roleID)
  }

  static async remove(userID, guildID, roleID) {
    const member = await Role._getMember(userID, guildID)
    return await member.roles.remove(roleID)
  }
}

const MAX_TIER = 8
const MAX_LEVEL = 100
const STEPS_PER_TIER = MAX_LEVEL - 1    // 1 等升到 100 等（溢位）要升 99 次

class Level {
    // 從 level 升到下一等需要的經驗值
    static required = (level) => {
        const next = level + 1
        if (next <= 5 ) return 128
        if (next <= 10) return 256
        if (next <= 15) return 512
        if (next <= 20) return 1024
        if (next <= 60) return 2048
        if (next <= 85) return 4096
        if (next <= 99) return 8192
        return 16384
    }

    // 把累積的經驗值換成等級，滿 100 等就溢位
    static normalize = ({ tier, level, experience }) => {
        while (true) {
            if (tier >= MAX_TIER && level >= MAX_LEVEL) return { tier: MAX_TIER, level: MAX_LEVEL, experience: 0 }
            if (tier < MAX_TIER && level >= MAX_LEVEL) {
                tier += 1
                level = 1
                continue
            }

            const need = Level.required(level)
            if (experience < need) return { tier, level, experience }
            experience -= need
            level += 1
        }
    }

    // 從溢位 0、1 等、0 經驗值算起，到目前狀態總共需要的經驗值
    static absolute = ({ tier, level, experience }) => {
        let perTier = 0
        for (let i = 1; i < MAX_LEVEL; i++) perTier += Level.required(i)
        let sum = tier * perTier + experience
        for (let i = 1; i < level; i++) sum += Level.required(i)
        return sum
    }

    // 換成新狀態，總經驗值跟著增減
    static moveTo = (data, next) => ({
        ...next,
        total_experience: Math.max(0, data.total_experience + Level.absolute(next) - Level.absolute(data))
    })

    static addExperience = (data, amount) => ({
        ...Level.normalize({ ...data, experience: data.experience + amount }),
        total_experience: data.total_experience + amount
    })

    static removeExperience = (data, amount) => ({
        ...Level.normalize({ tier: 0, level: 1, experience: Math.max(0, Level.absolute(data) - amount) }),
        total_experience: Math.max(0, data.total_experience - amount)
    })

    // 增加或減少等級，會跨過溢位；保留目前等級內的經驗值
    static shiftLevel = (data, amount) => {
        const steps = data.tier * STEPS_PER_TIER + data.level - 1 + amount
        if (steps < 0) return { tier: 0, level: 1, experience: 0, total_experience: 0 }

        const tier = Math.min(MAX_TIER, Math.floor(steps / STEPS_PER_TIER))
        const level = Math.min(MAX_LEVEL, steps - tier * STEPS_PER_TIER + 1)
        const experience = level >= MAX_LEVEL ? 0 : Math.min(data.experience, Level.required(level) - 1)
        return Level.moveTo(data, { tier, level, experience })
    }

    static setExperience = (data, amount) => ({
        ...Level.normalize({ tier: 0, level: 1, experience: amount }),
        total_experience: amount
    })

    // 溢位不變，只改等級
    static setLevel = (data, amount) => {
        const next = Level.normalize({ tier: data.tier, level: amount, experience: 0 })
        return { ...next, total_experience: Level.absolute(next) }
    }

    static get = async (userID) => (await query('select tier, level, experience, total_experience, rev from users where user_id = ?', [userID]))[0]

    // 所有會改到等級的功能都走這裡：算出新狀態、寫入資料庫、更新溢位身分組
    static update = async (user, calculate, notification = false) => {
        let before = await Level.get(user.id)
        if (!before) {
            await query('insert ignore into users (user_id, user_name, tier, level, experience, total_experience, rev) values (?, ?, 0, 1, 0, 0, 0)', [user.id, user.username])
            before = await Level.get(user.id)
        }

        const after = calculate(before)
        const res = await query(
            `update users set user_name = ?, tier = ?, level = ?, experience = ?, total_experience = ?, rev = rev + 1
            where user_id = ? and rev = ?`,
            [user.username, after.tier, after.level, after.experience, after.total_experience, user.id, before.rev]
        )

        // 同時有其他地方改了這筆資料，用新的資料重算
        if (res.affectedRows === 0) return await Level.update(user, calculate, notification)

        if (after.tier !== before.tier) await Level.syncRole(user.id, after.tier).catch(error => console.log(error))

        if (notification && after.tier > before.tier) {
            const systemChannel = client.channels.cache.get(config.channel.system)
            systemChannel?.send(`恭喜 <@${user.id}>，你已升級至溢位${after.tier}!`)
        }

        return { before, after }
    }

    // 只留下目前溢位的身分組
    static syncRole = async (userID, tier) => {
        for (let i = 1; i <= MAX_TIER; i++) {
            const roleID = config.role.rank[`tier_${i}`]
            if (!roleID) continue
            const has = await Role.has(userID, config.guildID, roleID)
            if (has && i !== tier) await Role.remove(userID, config.guildID, roleID)
            if (!has && i === tier) await Role.add(userID, config.guildID, roleID)
        }
    }

    static add = async (user, expAdd, notification) => Level.update(user, data => Level.addExperience(data, expAdd), notification)
}

// 指令回覆用的欄位：有變動就顯示「舊 → 新」
const levelFields = (before, after) => {
    const levelText = ({ tier, level }) => `${tier ? `溢位${tier} ` : ''}Lv.${level}`
    const change = (a, b) => a === b ? b : `${a} → ${b}`
    return [
        { name: '等級',     value: change(levelText(before), levelText(after)), inline: true },
        { name: '經驗值',   value: change(before.experience.toLocaleString(), after.experience.toLocaleString()), inline: true },
        { name: '總經驗值', value: change(before.total_experience.toLocaleString(), after.total_experience.toLocaleString()), inline: false }
    ]
}

module.exports = {Role, Level, levelFields}
