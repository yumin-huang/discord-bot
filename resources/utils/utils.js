const client = require('../../main')
const config = require('../../config.json')
const {query} = require('../database')

class Role {
    static has = async (userID, guildID, role) => {
        const guild = await client.guilds.fetch(guildID)
        const member = await guild.members.fetch(userID)
        return member.roles.cache.has(role)
    }

    static add = async (userID, guildID, role) => {
        const guild = await client.guilds.fetch(guildID)
        const member = await guild.members.fetch(userID)
        member.roles.add(role)
    }

    static remove = async (userID, guildID, role) => {
        const guild = await client.guilds.fetch(guildID)
        const member = await guild.members.fetch(userID)
        member.roles.remove(role)
    }
}

class Level {
    static required = (level) => {
        return Math.round(100 * level  * 1.327 + level**2)
    }
}


module.exports = {Role, Level}