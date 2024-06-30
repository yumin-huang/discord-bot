const {Events, Client, EmbedBuilder, Message, PermissionFlagsBits, PermissionsBitField} = require('discord.js')
const config = require('../../../config.json')
const client = require('../../../main')
const userVoice = new Map()
/**
* @param {Client} client
*/

const timeoutCheck = async (guild, userID, timestamp) => {
    let member = await guild.members.fetch(userID);

    if (member.user.bot||member.user.system) return
    if (member.permissions.has(PermissionsBitField.Flags.Administrator)) return
    if (!userVoice.has(userID)) {
        userVoice.set(userID, { timestamps: [], lastWarning: null })
    }

    const userData = userVoice.get(userID)
    userData.timestamps.push(timestamp)

    let timestamps = userData.timestamps.filter(time => timestamp - time <= 6 * 1000)
    userData.timestamps = timestamps

    if (timestamps.length >= 4 && (userData.lastWarning === null || timestamp - userData.lastWarning > 30 * 1000)) {
        userData.lastWarning = timestamp
        const channel = client.channels.cache.get(config.channel.system)
        channel.send(`⚠️ <@${userID}> 請勿抽插語音頻道`)
    }
}


module.exports = {
    name: Events.VoiceStateUpdate,
    execute: async (oldState, newState) => {

        // 加入語音頻道
        if (oldState.channelId===null&&newState.channelId!==null) {
            const vcUser = newState.member.user
            const vcChannel = newState.channel
            const channel = client.channels.cache.get(config.channel.record)
            let timestamp = new Date()

            channel.send({embeds: [
                new EmbedBuilder()
                .setColor(0x00DC00)
                .setAuthor({ name: vcUser.username, iconURL: vcUser.avatarURL()})
                .setDescription(`${vcUser} **加入了語音頻道** ${vcChannel}(${newState.channelId})`)
                .setTimestamp()
            ]})

            timeoutCheck(newState.guild, vcUser.id, timestamp)
        }

        // 離開語音頻道
        if (oldState.channelId!==null&&newState.channelId===null) {
            const vcUser = oldState.member.user
            const vcChannel = oldState.channel
            const channel = client.channels.cache.get(config.channel.record)
            let timestamp = new Date()

            channel.send({embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setAuthor({ name: vcUser.username, iconURL: vcUser.avatarURL()})
                .setDescription(`${vcUser} **離開了語音頻道** ${vcChannel}(${oldState.channelId})`)
                .setTimestamp()
            ]})

            timeoutCheck(oldState.guild, vcUser.id, timestamp)
        }

        // 切換語音頻道
        if (oldState.channelId!==null&&newState.channelId!==null&&newState.channelId!==oldState.channelId&&(oldState.member.user.id===newState.member.user.id)) {
            const vcUser = oldState.member.user
            const channel = client.channels.cache.get(config.channel.record)
            let timestamp = new Date()

            channel.send({embeds: [
                new EmbedBuilder()
                .setColor(0xDC0000)
                .setAuthor({ name: vcUser.username, iconURL: vcUser.avatarURL()})
                .setDescription(`${vcUser} 從 ${oldState.channel}(${oldState.channelId}) 切換至 ${newState.channel}${newState.channelId}`)
                .setTimestamp()
            ]})

            timeoutCheck(oldState.guild, vcUser.id, timestamp)
        }
    }
}