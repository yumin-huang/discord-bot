const {Events, Client, EmbedBuilder} = require('discord.js')
const {query} = require('../../database')
const config = require('../../../config.json')
const client = require('../../../main')
const {Role, Level} = require('../../utils/utils')

/**
* @param {Client} client
*/

module.exports = {
    name: Events.VoiceStateUpdate,
    execute: async (oldState, newState) => {
        if (newState.member.user.bot || oldState.member.user.bot || oldState.member.user.system || oldState.member.user.system) return

        if (newState.channelId===config.channel.afk) newState.channelId = null
        if (oldState.channelId===config.channel.afk) oldState.channelId = null

        if (oldState.channelId===null&&newState.channelId!==null) {
            const vcUser = newState.member.user
            const joinTime = new Date()
            await query(`insert into users (user_id, user_name, vc_status, vc_join_time) VALUES (?, ?, 'join', ?) on duplicate key update user_name = values(user_name), vc_status = values(vc_status), vc_join_time = values(vc_join_time)`, [vcUser.id, vcUser.username, joinTime])
        }

        if (oldState.channelId!==null&&newState.channelId===null) {
            const vcUser = oldState.member.user
            const leaveTime = new Date().getTime()
            const userData = (await query('select * from users where user_id = ?', [vcUser.id]))[0]

            if (!userData||!userData.hasOwnProperty('vc_join_time')||userData.vc_status!=='join') return

            let staySeconds = Math.round((leaveTime-userData.vc_join_time) / 1000)
            if (staySeconds<60) return

            let stayMinutes = Math.round(staySeconds/60)
            let multiplier = (await Role.has(vcUser.id, oldState.guild.id, config.role.booster)) ? 1.5 : 1
            let expToGive = stayMinutes * 10 * multiplier
            
            let intialLevel = userData.level
            userData.experience += expToGive
            userData.total_experience += expToGive
            while (userData.experience>=Level.required(userData.level)) {
                userData.experience-=Level.required(userData.level)
                userData.level += 1
            }

            await query(`update users set user_name = ?, level = ?, experience = ?, total_experience = ?, vc_status = 'leave' where user_id = ?`, [vcUser.username, userData.level, userData.experience, userData.total_experience, vcUser.id])
            await query('insert into user_statistics (user_id, voice_time) values (?, ?) on duplicate key update voice_time = voice_time + values(voice_time)', [vcUser.id, stayMinutes])
            
            if (userData.level>intialLevel) {
                const systemChannel = client.channels.cache.get(config.channel.system)
                systemChannel.send(`恭喜 <@${vcUser.id}>，你已升級至${userData.level}等!`)
            }
        }
    }
}