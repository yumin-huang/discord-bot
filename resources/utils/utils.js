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

class Level {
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

    static add = async (user, expAdd, notification) => {

        let userData = (await query('select tier, level, experience, total_experience, rev from users where user_id = ?', [user.id]))[0]

        if (!userData) {
            await query('insert into users (user_id, user_name, tier, level, experience, total_experience, rev) values (?, ?, 0, 1, 0, 0, 0)', [user.id, user.username])
            userData = {tier: 0, level: 1, experience: 0, total_experience: 0, rev: 0}
        }

        const intialTier = userData.tier

        let tier = userData.tier
        let level = userData.level
        let experience = userData.experience + expAdd
        let total_experience = userData.total_experience + expAdd

        const MAX_TIER = 8
        const MAX_LEVEL = 100

        while (true) {
            if (tier >= MAX_TIER && level >= MAX_LEVEL) {
                tier = MAX_TIER
                level = MAX_LEVEL
                experience = 0
                break
            }
            
            const need = Level.required(level)
            if (experience >= need) {
                experience -= need
                level += 1
                
                if (tier < MAX_TIER && level >= MAX_LEVEL) {
                    level = 1
                    tier += 1
                }

                if (tier > MAX_TIER) {
                    tier = MAX_TIER
                    level = MAX_LEVEL
                    experience = 0
                    break
                }
            } else break

        }

        if (tier > intialTier) {
            for (let i=intialTier;i<tier;i++) {
                if (i == 0) continue
                if (await Role.has(user.id, config.guildID, config.role.rank[`tier_${i}`])) await Role.remove(user.id, config.guildID, config.role.rank[`tier_${i}`])
            }
            await Role.add(user.id, config.guildID, config.role.rank[`tier_${tier}`])
        }
        
        const res = await query(
            `update users set user_name = ?, tier = ?, level = ?, experience = ?, total_experience = ?, rev = rev + 1
            where user_id = ? and rev = ?`,
            [user.username, tier, level, experience, total_experience, user.id, userData.rev]
        )

        if (res.affectedRows === 0) {
            return await Level.add(user, expAdd, notification)
        }

        if (notification && tier > intialTier) {
            const systemChannel = client.channels.cache.get(config.channel.system)
            systemChannel.send(`恭喜 <@${user.id}>，你已升級至溢位${tier}!`)
        }
    }
}


module.exports = {Role, Level}